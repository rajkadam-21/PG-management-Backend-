import nodemailer from 'nodemailer';
import AppError from './error';

const sendEmail = async (options: {
  email: string;
  subject: string;
  message: string;
}) => {
  try {
    // Create transporter
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT),
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    // Define email options
    const mailOptions = {
      from: `PG Management System <${process.env.SMTP_USER}>`,
      to: options.email,
      subject: options.subject,
      text: options.message,
      // html: options.message, // You can also send HTML emails
    };

    // Send email
    await transporter.sendMail(mailOptions);
  } catch (error) {
    throw new AppError('Email could not be sent', 500);
  }
};

export default sendEmail;