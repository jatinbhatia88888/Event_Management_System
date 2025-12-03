import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { User } from "../models/User.js";
import { OtpToken } from "../models/OtpToken.js";
import { sendOtpEmail } from "../utils/mailer.js";

const generateOtp = () =>
  Math.floor(100000 + Math.random() * 900000).toString();

const generateToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: "7d"
  });

export const register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    
    // Validate required fields
    if (!name || !email || !password) {
      return res.status(400).json({ message: "Missing required fields: name, email, and password are required" });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ message: "Invalid email format" });
    }

    // Validate password length
    if (password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters long" });
    }

    // Check if user already exists
    const normalizedEmail = email.toLowerCase().trim();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      // If user exists but is not verified, allow re-registration
      if (!existing.isVerified) {
        // Delete the unverified user and their OTP tokens
        await User.deleteOne({ _id: existing._id });
        await OtpToken.deleteMany({ email: normalizedEmail });
        console.log(`Deleted unverified user: ${normalizedEmail}`);
      } else {
        return res.status(400).json({ 
          message: "This email is already registered. Please login instead.",
          canLogin: true
        });
      }
    }

    // Hash password
    const hash = await bcrypt.hash(password, 10);
    
    // Create user with validated role
    const userRole = role === "admin" ? "admin" : "user";
    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password: hash,
      role: userRole,
      isVerified: false
    });

    // Generate and save OTP
    const otp = generateOtp();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);
    
    // Delete any existing OTP for this email
    await OtpToken.deleteMany({ email: email.toLowerCase() });
    await OtpToken.create({ 
      email: email.toLowerCase(), 
      code: otp, 
      expiresAt 
    });

    // Try to send email, but don't fail registration if email fails
    try {
      await sendOtpEmail({ to: email.toLowerCase(), otp });
      res.status(201).json({ 
        message: "Registration successful! Please check your email for the OTP code.",
        email: email.toLowerCase()
      });
    } catch (emailError) {
      console.error("Email sending failed:", emailError);
      // Still return success but warn about email
      res.status(201).json({ 
        message: "Registration successful! However, email sending failed. Please contact support.",
        email: email.toLowerCase(),
        otp: otp // Include OTP in response for development/testing
      });
    }
  } catch (err) {
    console.error("Registration error:", err);
    if (err.code === 11000) {
      return res.status(400).json({ message: "Email already registered" });
    }
    res.status(500).json({ message: "Registration failed. Please try again." });
  }
};

export const resendOtp = async (req, res) => {
  try {
    const { email } = req.body;
    
    if (!email) {
      return res.status(400).json({ message: "Email is required" });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const user = await User.findOne({ email: normalizedEmail });
    
    if (!user) {
      return res.status(404).json({ message: "User not found. Please register first." });
    }

    if (user.isVerified) {
      return res.status(400).json({ message: "Email already verified. Please login instead." });
    }

    // Generate new OTP
    const otp = generateOtp();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);
    
    // Delete old OTPs and create new one
    await OtpToken.deleteMany({ email: normalizedEmail });
    await OtpToken.create({ 
      email: normalizedEmail, 
      code: otp, 
      expiresAt 
    });

    // Try to send email
    try {
      await sendOtpEmail({ to: normalizedEmail, otp });
      res.json({ 
        message: "New OTP code sent to your email!",
        email: normalizedEmail
      });
    } catch (emailError) {
      console.error("Email sending failed:", emailError);
      res.json({ 
        message: "New OTP generated. However, email sending failed.",
        email: normalizedEmail,
        otp: otp // Include OTP for development/testing
      });
    }
  } catch (err) {
    console.error("Resend OTP error:", err);
    res.status(500).json({ message: "Failed to resend OTP. Please try again." });
  }
};

export const verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;
    
    if (!email || !otp) {
      return res.status(400).json({ message: "Email and OTP are required" });
    }

    const record = await OtpToken.findOne({ 
      email: email.toLowerCase().trim(), 
      code: otp.toString().trim() 
    });
    
    if (!record) {
      return res.status(400).json({ message: "Invalid OTP code. Please check and try again." });
    }
    
    if (record.expiresAt < new Date()) {
      await OtpToken.deleteOne({ _id: record._id });
      return res.status(400).json({ message: "OTP has expired. Please request a new one." });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(404).json({ message: "User not found. Please register first." });
    }

    await User.updateOne({ email: email.toLowerCase() }, { $set: { isVerified: true } });
    await OtpToken.deleteMany({ email: email.toLowerCase() });

    res.json({ message: "Email verified successfully! You can now login." });
  } catch (err) {
    console.error("OTP verification error:", err);
    res.status(500).json({ message: "Verification failed. Please try again." });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid email or password" });
    }
    
    if (!user.isVerified) {
      return res.status(401).json({ 
        message: "Please verify your email first. Check your inbox for the OTP code." 
      });
    }

    const token = generateToken(user);
    res.json({
      token,
      user: { 
        id: user._id, 
        name: user.name, 
        email: user.email, 
        role: user.role,
        isVerified: user.isVerified
      }
    });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ message: "Login failed. Please try again." });
  }
};


