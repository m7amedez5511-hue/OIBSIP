import nodemailer from "nodemailer";
import { env } from "./env.js";

let transporter;

export const sendMail = async ({ to, subject, text, html, attachments = [] }) => {
  transporter ??= nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_PORT === 465,
    auth: {
      user: env.SMTP_USER,
      pass: env.SMTP_PASS,
    },
  });

  return transporter.sendMail({
    from: env.EMAIL_FROM,
    to,
    subject,
    text,
    html,
    attachments,
  });
};