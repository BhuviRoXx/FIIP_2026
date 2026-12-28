import nodemailer from "nodemailer";

type TicketEmail = {
  id: number;
  title: string;
  priority: string;
  description: string;
};

export async function sendNewTicketEmail(ticket: TicketEmail) {
  const user = process.env.GMAIL_USER;
  const appPassword = process.env.GMAIL_APP_PASSWORD;
  const notifyEmail = process.env.NOTIFY_EMAIL;

  if (!user || !appPassword || !notifyEmail) {
    throw new Error(
      "Missing one or more Gmail notification settings.",
    );
  }

  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user,
      pass: appPassword,
    },
  });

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
