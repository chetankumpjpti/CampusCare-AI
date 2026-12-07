
import express from "express";

import {
  registerUser,
  loginUser,
  getCurrentUser,
  logoutUser,
  verifyEmailOtp,
  resendVerificationOtp,
} from "./auth.controller.js";

import {
  generateCsrfToken,
  doubleCsrfProtection,
} from "../../middlewares/csrf.middleware.js";

import { authenticateUser } from "../../middlewares/auth.middleware.js";

const router = express.Router();

// Public Routes
router.post("/register", registerUser);
router.post("/login", loginUser);

// Protected Routes
router.get("/me", authenticateUser, getCurrentUser);

// Verify Email OTP
router.post(
  "/verify-email",
  authenticateUser,
  doubleCsrfProtection,
  verifyEmailOtp
);

// Resend Verification OTP
router.post(
  "/resend-verification-otp",
  authenticateUser,
  doubleCsrfProtection,
  resendVerificationOtp
);

// Generate CSRF Token
router.get(
  "/csrf-token",
  authenticateUser,
  (req, res) => {
    const csrfToken = generateCsrfToken(req, res);

    return res.status(200).json({
      success: true,
      csrfToken,
    });
  }
);

// Protected Logout
router.post(
  "/logout",
  authenticateUser,
  doubleCsrfProtection,
  logoutUser
);

export default router;
