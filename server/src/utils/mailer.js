import nodemailer from "nodemailer";

const createTransporter = () => {
  // Remove spaces from email password if present
  const emailPass = process.env.EMAIL_PASS?.replace(/\s+/g, '') || process.env.EMAIL_PASS;
  const emailUser = process.env.EMAIL_USER;
  
  if (!emailUser || emailUser === "yourgmail@gmail.com" || !emailPass || emailPass === "your_gmail_app_password") {
    throw new Error("EMAIL_USER and EMAIL_PASS must be set in environment variables. Please configure them in your .env file.");
  }

  return nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL_USER.trim(),
      pass: emailPass
    }
  });
};

export const sendOtpEmail = async ({ to, otp }) => {
  try {
    const transporter = createTransporter();
    const info = await transporter.sendMail({
      from: `"EventHub" <${process.env.EMAIL_USER}>`,
      to: to.trim(),
      subject: "Your EventHub OTP Verification Code",
      text: `Your OTP code is ${otp}. It will expire in 10 minutes.\n\nIf you didn't request this code, please ignore this email.`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background: #0a0e27; color: #e2e8f0;">
          <h2 style="color: #EA763F;">EventHub - Email Verification</h2>
          <p>Your OTP verification code is:</p>
          <div style="background: #141b2d; padding: 20px; border-radius: 8px; text-align: center; margin: 20px 0;">
            <h1 style="color: #EA763F; font-size: 32px; margin: 0; letter-spacing: 5px;">${otp}</h1>
          </div>
          <p>This code will expire in 10 minutes.</p>
          <p style="color: #94a3b8; font-size: 12px; margin-top: 30px;">If you didn't request this code, please ignore this email.</p>
        </div>
      `
    });
    console.log("Email sent successfully to:", to);
    return info;
  } catch (error) {
    console.error("Error sending email:", error);
    throw error;
  }
};