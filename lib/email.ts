import nodemailer from "nodemailer";

type TicketEmail = {
  id: number;
  title: string;
  priority: string;
  description: string;
};

type ReplyEmailTicket = {
  id: number;
  title: string;
};

function getMailSettings() {
  const user = process.env.GMAIL_USER;
  const appPassword = process.env.GMAIL_APP_PASSWORD;
  const notifyEmail = process.env.NOTIFY_EMAIL;

  if (!user || !appPassword || !notifyEmail) {
    throw new Error("Missing one or more Gmail notification settings.");
  }

  return { user, appPassword, notifyEmail };
}

function createTransporter(user: string, appPassword: string) {
  return nodemailer.createTransport({
    service: "gmail",
    auth: {
      user,
      pass: appPassword,
    },
  });
}

export async function sendNewTicketEmail(ticket: TicketEmail) {
  const { user, appPassword, notifyEmail } = getMailSettings();
  const transporter = createTransporter(user, appPassword);

  await transporter.sendMail({
    from: user,
    to: notifyEmail,
    subject: `Ticket ${ticket.id} raised`,
    text: [
      `Title: ${ticket.title}`,
      `Priority: ${ticket.priority}`,
      "",
      "Description:",
      ticket.description,
    ].join("\n"),
  });
}

export async function sendReplyEmail(
  ticket: ReplyEmailTicket,
  replyBody: string,
) {
  const { user, appPassword, notifyEmail } = getMailSettings();
  const transporter = createTransporter(user, appPassword);

  await transporter.sendMail({
    from: user,
    to: notifyEmail,
    subject: `New reply on Ticket ${ticket.id}`,
    text: [
      `Ticket ${ticket.id}: ${ticket.title}`,
      "",
      "Reply:",
      replyBody,
    ].join("\n"),
  });
}
