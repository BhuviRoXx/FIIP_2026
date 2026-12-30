"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { aiProviderOptions } from "@/lib/ai-providers";
import type { AiProviderView } from "@/lib/ai-providers";

export default function SettingsPage() {
  const [providers, setProviders] = useState<AiProviderView[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [name, setName] = useState<string>(aiProviderOptions[0].name);
  const [address, setAddress] = useState<string>(
    aiProviderOptions[0].address,
  );
  const [model, setModel] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [models, setModels] = useState<string[]>([]);
  const [checking, setChecking] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [busyName, setBusyName] = useState("");
  const [actionMessage, setActionMessage] = useState("");
  const [actionError, setActionError] = useState("");

  async function refreshProviders() {
    const response = await fetch("/api/settings/providers", {
      cache: "no-store",
    });
    const data = await response.json().catch(() => null);

    if (!response.ok) {
      throw new Error(data?.error || "Could not load providers.");
    }

    setProviders(Array.isArray(data?.providers) ? data.providers : []);
  }

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const response = await fetch("/api/settings/providers", {
          cache: "no-store",
        });
        const data = await response.json().catch(() => null);

        if (!response.ok) {
          throw new Error(data?.error || "Could not load providers.");
        }

        if (!cancelled) {
          setProviders(Array.isArray(data?.providers) ? data.providers : []);
        }
      } catch (loadErrorValue) {
        console.error("Failed to load providers:", loadErrorValue);
        if (!cancelled) {
          setLoadError("Could not load providers. Please refresh and try again.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    load();

    return () => {
      cancelled = true;
    };
  }, []);

  function handleProviderChange(value: string) {
    setName(value);
    const option = aiProviderOptions.find((item) => item.name === value);
    setAddress(option?.address ?? "");
    setModels([]);
    setMessage("");
    setError("");
  }

  async function handleCheck() {
    setChecking(true);
    setMessage("");
    setError("");
    setModels([]);

    try {
      const response = await fetch("/api/settings/providers/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ address, apiKey }),
        cache: "no-store",
      });
      const data = await response.json().catch(() => null);

      if (!response.ok) {
        setError(
          typeof data?.error === "string"
            ? data.error
            : "Could not check key.",
        );
        return;
      }

      const found: string[] = Array.isArray(data?.models) ? data.models : [];
      setModels(found);
      setMessage(
        found.length > 0
          ? `Key accepted. ${found.length} ${found.length === 1 ? "model" : "models"} found.`
          : "Key accepted, but no models were returned.",
      );
    } catch (checkError) {
      console.error("Failed to check key:", checkError);
      setError("Could not check key. Please try again.");
    } finally {
      setChecking(false);
    }
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");

    try {
      const response = await fetch("/api/settings/providers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, address, model, apiKey }),
        cache: "no-store",
      });
      const data = await response.json().catch(() => null);

      if (!response.ok) {
        setError(
          typeof data?.error === "string"
            ? data.error
            : "Could not save provider.",
        );
        return;
      }

      setApiKey("");
      setModels([]);
      await refreshProviders();
      setMessage("Provider saved.");
    } catch (saveError) {
      console.error("Failed to save provider:", saveError);
      setError("Could not save provider. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  async function setActive(providerName: string | null) {
    setBusyName(providerName ?? "__off__");
    setActionMessage("");
    setActionError("");

    try {
      const response = await fetch("/api/settings/providers/active", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: providerName }),
        cache: "no-store",
      });
      const data = await response.json().catch(() => null);

      if (!response.ok) {
        setActionError(
          typeof data?.error === "string"
            ? data.error
            : "Could not update active provider.",
        );
        return;
      }

      setProviders(Array.isArray(data?.providers) ? data.providers : []);
      setActionMessage(
        providerName === null
          ? "AI is turned off."
          : `${providerName} is now active.`,
      );
    } catch (activeError) {
      console.error("Failed to update active provider:", activeError);
      setActionError("Could not update active provider. Please try again.");
    } finally {
      setBusyName("");
    }
  }

  async function removeProvider(providerName: string) {
    setBusyName(providerName);
    setActionMessage("");
    setActionError("");

    try {
      const response = await fetch(
        `/api/settings/providers/${encodeURIComponent(providerName)}`,
        { method: "DELETE", cache: "no-store" },
      );
      const data = await response.json().catch(() => null);

      if (!response.ok) {
        setActionError(
          typeof data?.error === "string"
            ? data.error
            : "Could not remove provider.",
        );
        return;
      }

      setProviders(Array.isArray(data?.providers) ? data.providers : []);
      setActionMessage(`${providerName} removed.`);
    } catch (removeError) {
      console.error("Failed to remove provider:", removeError);
      setActionError("Could not remove provider. Please try again.");
    } finally {
      setBusyName("");
    }
  }

  const anyActive = providers.some((provider) => provider.active);

  return (
    <div className="min-h-screen bg-neutral-50">
      <header className="w-full bg-blue-600">
        <div className="mx-auto max-w-3xl px-6 py-4">
          <span className="text-lg font-bold text-white">Support Desk</span>
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl px-6 py-8">
        <Link
          href="/"
          className="text-sm font-medium text-blue-600 hover:underline"
        >
          Back to list
        </Link>

        <h1 className="mt-3 text-2xl font-bold text-neutral-900">
          AI settings
        </h1>
        <p className="mt-2 text-sm text-neutral-600">
          Choose an AI provider, check the key, and save it. The key is
          encrypted on the server and only its last 4 characters are shown.
        </p>

        <div className="mt-6 rounded-lg border border-neutral-200 bg-white p-6">
          <h2 className="text-lg font-bold text-neutral-900">
            Add or update a provider
          </h2>

          <form onSubmit={handleSave} autoComplete="off" className="mt-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="provider-name"
                  className="block text-sm font-medium text-neutral-700"
                >
                  Provider
                </label>
                <select
                  id="provider-name"
                  value={name}
                  onChange={(event) => handleProviderChange(event.target.value)}
                  className="mt-2 w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-900 focus:border-blue-600 focus:outline-none"
                >
                  {aiProviderOptions.map((option) => (
                    <option key={option.name} value={option.name}>
                      {option.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="provider-address"
                  className="block text-sm font-medium text-neutral-700"
                >
                  Address
                </label>
                <input
                  id="provider-address"
                  type="url"
                  value={address}
                  onChange={(event) => setAddress(event.target.value)}
                  placeholder="https://..."
                  className="mt-2 w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="provider-model"
                  className="block text-sm font-medium text-neutral-700"
                >
                  Model
                </label>
                <input
                  id="provider-model"
                  name="ai-model-name"
                  type="text"
                  value={model}
                  onChange={(event) => setModel(event.target.value)}
                  autoComplete="off"
                  data-lpignore="true"
                  data-form-type="other"
                  placeholder="Model name"
                  className="mt-2 w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="provider-key"
                  className="block text-sm font-medium text-neutral-700"
                >
                  API key
                </label>
                <input
                  id="provider-key"
                  name="ai-provider-api-key"
                  type="password"
                  value={apiKey}
                  onChange={(event) => setApiKey(event.target.value)}
                  autoComplete="new-password"
                  data-lpignore="true"
                  data-form-type="other"
                  placeholder="Paste API key"
                  className="mt-2 w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-blue-600 focus:outline-none"
                />
              </div>
            </div>

            {models.length > 0 && (
              <div className="mt-4">
                <label
                  htmlFor="provider-model-choice"
                  className="block text-sm font-medium text-neutral-700"
                >
                  Models from provider
                </label>
                <select
                  id="provider-model-choice"
                  value={models.includes(model) ? model : ""}
                  onChange={(event) => setModel(event.target.value)}
                  className="mt-2 w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-900 focus:border-blue-600 focus:outline-none"
                >
                  <option value="">Choose a model</option>
                  {models.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {message && (
              <p className="mt-4 text-sm text-green-700" role="status">
                {message}
              </p>
            )}
            {error && (
              <p className="mt-4 text-sm text-red-600" role="alert">
                {error}
              </p>
            )}

            <div className="mt-4 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={handleCheck}
                disabled={checking || saving}
                className="rounded-lg border border-blue-600 bg-white px-4 py-2 text-sm font-medium text-blue-600 hover:bg-blue-50 disabled:opacity-60"
              >
                {checking ? "Checking..." : "Check key"}
              </button>
              <button
                type="submit"
                disabled={saving || checking}
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
              >
                {saving ? "Saving..." : "Save"}
              </button>
            </div>
          </form>
        </div>

        <div className="mt-4 rounded-lg border border-neutral-200 bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-neutral-900">
              Saved providers
            </h2>
            <button
              type="button"
              onClick={() => setActive(null)}
              disabled={!anyActive || busyName !== ""}
              className="rounded-lg border border-neutral-200 bg-white px-4 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-50 disabled:opacity-60"
            >
              {busyName === "__off__" ? "Turning off..." : "Turn AI off"}
            </button>
          </div>

          {actionMessage && (
            <p className="mt-3 text-sm text-green-700" role="status">
              {actionMessage}
            </p>
          )}
          {actionError && (
            <p className="mt-3 text-sm text-red-600" role="alert">
              {actionError}
            </p>
          )}

          {loading ? (
            <p className="mt-4 text-sm text-neutral-600">Loading providers...</p>
          ) : loadError ? (
            <p className="mt-4 text-sm text-red-600">{loadError}</p>
          ) : providers.length === 0 ? (
            <p className="mt-4 text-sm text-neutral-600">
              No providers saved yet.
            </p>
          ) : (
            <ul className="mt-4 space-y-3">
              {providers.map((provider) => (
                <li
                  key={provider.name}
                  className="rounded-lg border border-neutral-200 bg-neutral-50 p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-medium text-neutral-900">
                        {provider.name}{" "}
                        {provider.active && (
                          <span className="ml-1 rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-700">
                            Active
                          </span>
                        )}
                      </p>
                      <p className="mt-1 text-sm text-neutral-600">
                        Model: {provider.model}
                      </p>
                      <p className="mt-1 text-sm text-neutral-600">
                        Key last 4: {provider.hint}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => setActive(provider.name)}
                        disabled={
                          provider.active || busyName !== ""
                        }
                        className="rounded-lg bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
                      >
                        {busyName === provider.name
                          ? "Working..."
                          : "Use this"}
                      </button>
                      <button
                        type="button"
                        onClick={() => removeProvider(provider.name)}
                        disabled={busyName !== ""}
                        className="rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-sm font-medium text-red-600 hover:bg-neutral-50 disabled:opacity-60"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </main>
    </div>
  );
}
