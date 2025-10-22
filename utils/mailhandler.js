// utils/mailer.js
require('dotenv').config();
const nodemailer = require('nodemailer');

const USER = process.env.MAILTRAP_USER && process.env.MAILTRAP_USER.trim();
const PASS = process.env.MAILTRAP_PASS && process.env.MAILTRAP_PASS.trim();

if (!USER || !PASS) {
  throw new Error('MAILTRAP_USER / MAILTRAP_PASS is missing. Check your .env');
}

const transporter = nodemailer.createTransport({
  host: 'sandbox.smtp.mailtrap.io', // hoặc 'smtp.mailtrap.io'
  port: 2525,
  auth: { user: USER, pass: PASS },
});

async function sendPasswordResetEmail(to, htmlContent) {
  return transporter.sendMail({
    from: '"Support Team" <no-reply@example.com>',
    to,
    subject: 'Password Reset Request',
    html: htmlContent,
  });
}

async function sendPasswordResetSuccessEmail(to, htmlContent) {
  return transporter.sendMail({
    from: '"Support Team" <no-reply@example.com>',
    to,
    subject: 'Password Reset Successful',
    html: htmlContent,
  });
}

module.exports = { sendPasswordResetEmail, sendPasswordResetSuccessEmail };
