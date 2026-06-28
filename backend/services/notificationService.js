import nodemailer from 'nodemailer';
import Notification from '../models/Notification.js';
import User from '../models/User.js';

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.ethereal.email',
  port: process.env.SMTP_PORT || 587,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});

export const createNotification = async (userId, type, title, message, data = null) => {
  try {
    const notification = new Notification({
      userId,
      type,
      title,
      message,
      data
    });
    
    await notification.save();
    return notification;
  } catch (error) {
    console.error('Error creating notification:', error);
  }
};

export const sendEmail = async (to, subject, html) => {
  if (!process.env.SMTP_USER) {
    console.log(`Mock Email sent to ${to}: ${subject}`);
    return;
  }
  
  try {
    const info = await transporter.sendMail({
      from: '"CodeMentor AI" <noreply@codementor.ai>',
      to,
      subject,
      html
    });
    console.log('Email sent: %s', info.messageId);
  } catch (error) {
    console.error('Error sending email:', error);
  }
};

export const sendDailyReminder = async (user) => {
  const subject = "🔥 Don't break your CodeMentor streak!";
  const html = `
    <h2>Hi ${user.name || 'Developer'},</h2>
    <p>Your daily challenge is waiting for you. Complete it now to keep your streak alive and earn more points!</p>
    <a href="${(process.env.CLIENT_URL || '').trim()}/challenges/daily" style="background-color: #4CAF50; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Take Challenge Now</a>
  `;
  
  await createNotification(user._id, 'reminder', 'Daily Challenge Reminder', 'Your daily challenge is waiting!');
  await sendEmail(user.email, subject, html);
};
