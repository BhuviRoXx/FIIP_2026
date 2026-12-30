import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

function getSettingsSecret() {
  const secretHex = process.env.SETTINGS_SECRET;

  if (!secretHex || !/^[0-9a-fA-F]{64}$/.test(secretHex)) {
    throw new Error(
      "Missing or invalid SETTINGS_SECRET (expected 64 hex characters).",
    );
  }

  return Buffer.from(secretHex, "hex");
}

export function encryptApiKey(plainText: string) {
  const key = getSettingsSecret();
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([
    cipher.update(plainText, "utf8"),
    cipher.final(),
  ]);
  const authTag = cipher.getAuthTag();

  return [
    iv.toString("base64"),
    authTag.toString("base64"),
    encrypted.toString("base64"),
  ].join(":");
}

export function decryptApiKey(stored: string) {
  const key = getSettingsSecret();
  const parts = stored.split(":");

  if (parts.length !== 3) {
    throw new Error("Stored API key is malformed.");
  }

  const [ivPart, tagPart, dataPart] = parts;
  const iv = Buffer.from(ivPart, "base64");
  const authTag = Buffer.from(tagPart, "base64");
  const encrypted = Buffer.from(dataPart, "base64");

  const decipher = createDecipheriv("aes-256-gcm", key, iv);
  decipher.setAuthTag(authTag);
  const decrypted = Buffer.concat([
    decipher.update(encrypted),
    decipher.final(),
  ]);

  return decrypted.toString("utf8");
}

export function isHttpsAddress(address: string) {
  try {
    const parsed = new URL(address);
    return parsed.protocol === "https:";
  } catch {
    return false;
  }
}
