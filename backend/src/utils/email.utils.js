
import nodemailer from "nodemailer";

const emailUser = process.env.EMAIL_USER;
const emailPassword = process.env.EMAIL_APP_PASSWORD;

console.log("SMTP Configuration:", {
  emailUserLoaded: Boolean(emailUser),
  emailPasswordLoaded: Boolean(emailPassword),
  passwordLength: emailPassword?.length || 0,
});

const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 465,
  secure: true,
  auth: {
    user: emailUser,
    pass: emailPassword,
  },
});

export const sendVerificationEmail = async (email, name, otp) => {
  try {
    return await transporter.sendMail({
      from: `"CampusCare AI" <${emailUser}>`,
      to: email,
      subject: "Verify Your CampusCare AI Email",
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px;">
          <h2>Welcome to CampusCare AI, ${name}!</h2>
          <p>Your email verification OTP is:</p>
          <h1 style="letter-spacing: 8px;">${otp}</h1>
          <p>This OTP is valid for 10 minutes.</p>
          <p>If you did not request this, please ignore this email.</p>
        </div>
      `,
    });
  } catch (error) {
    console.error("Email Sending Error:", error.message);
    throw error;
  }
};
