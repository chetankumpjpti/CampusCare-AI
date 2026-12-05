
import mongoose from "mongoose";

import User from "../users/user.model.js";
import College from "../colleges/college.model.js";
import Department from "../departments/department.model.js";
import { comparePassword } from "./password.utils.js";
import { generateToken } from "./jwt.utils.js";

import { hashPassword } from "./password.utils.js";

export const registerUser = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      collegeId,
      departmentId,
    } = req.body;

    // 1. Required field validation
    if (!name || !email || !password || !collegeId) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required fields",
      });
    }

    // 2. Password validation
    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters",
      });
    }

    // 3. Validate College ID
    if (!mongoose.isValidObjectId(collegeId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid college ID",
      });
    }

    // 4. Check whether college exists and is active
    const college = await College.findOne({
      _id: collegeId,
      status: "active",
    });

    if (!college) {
      return res.status(404).json({
        success: false,
        message: "College not found or inactive",
      });
    }

    // 5. Check duplicate email
    const normalizedEmail = email.trim().toLowerCase();
    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email is already registered",
      });
    }

    // 6. Validate department if provided
    if (departmentId) {
      if (!mongoose.isValidObjectId(departmentId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid department ID",
        });
      }

      const department = await Department.findOne({
        _id: departmentId,
        collegeId,
        status: "active",
      });

      if (!department) {
        return res.status(400).json({
          success: false,
          message: "Invalid department for this college",
        });
      }
    }

    // 7. Hash password
    const passwordHash = await hashPassword(password);

    // 8. Create student account
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      passwordHash,
      role: "student",
      collegeId,
      departmentId: departmentId || null,
    });

    // 9. Send safe response
    return res.status(201).json({
      success: true,
      message: "Student registered successfully",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        collegeId: user.collegeId,
        departmentId: user.departmentId,
      },
    });
  } catch (error) {
    console.error("Registration Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// Login Controller
export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1. Validate fields
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    // 2. Find user with password hash
    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    }).select("+passwordHash");


    if (!user || user.isDeleted) {
  return res.status(401).json({
    success: false,
    message: "Invalid email or password",
  });
}

    // 3. Check account status
    if (user.status !== "active") {
      return res.status(403).json({
        success: false,
        message: "Your account is not active",
      });
    }

    // 4. Compare password
    const isPasswordValid = await comparePassword(
      password,
      user.passwordHash
    );

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // 5. Generate JWT
    const token = generateToken(user);

    // 6. Send JWT in HTTP-only cookie
    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 24 * 60 * 60 * 1000,
    });

    // 7. Send safe user response
    return res.status(200).json({
      success: true,
      message: "Login successful",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        collegeId: user.collegeId,
        departmentId: user.departmentId,
      },
    });
  } catch (error) {
    console.error("Login Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// Get Current Logged-in User
export const getCurrentUser = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);

    if (!user || user.status !== "active" || user.isDeleted) {
      return res.status(401).json({
        success: false,
        message: "User not found or account inactive",
      });
    }

    return res.status(200).json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        collegeId: user.collegeId,
        departmentId: user.departmentId,
      },
    });
  } catch (error) {
    console.error("Get Current User Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// Logout User
export const logoutUser = (req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  });

  return res.status(200).json({
    success: true,
    message: "Logout successful",
  });
};