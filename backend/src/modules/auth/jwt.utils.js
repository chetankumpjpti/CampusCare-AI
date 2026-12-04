
import jwt from "jsonwebtoken";

// Generate JWT Token
export const generateToken = (user) => {
  return jwt.sign(
    {
      userId: user._id,
      role: user.role,
      collegeId: user.collegeId,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || "1d",
    }
  );
};

// Verify JWT Token
export const verifyToken = (token) => {
  return jwt.verify(token, process.env.JWT_SECRET);
};
