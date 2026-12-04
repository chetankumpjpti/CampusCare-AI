
import { verifyToken } from "../modules/auth/jwt.utils.js";

export const authenticateUser = (req, res, next) => {
  try {
    // Read JWT from HTTP-only cookie
    const token = req.cookies?.token;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Authentication required. Please login.",
      });
    }

    // Verify JWT
    const decoded = verifyToken(token);

    // Attach authenticated user information
    req.user = {
      userId: decoded.userId,
      role: decoded.role,
      collegeId: decoded.collegeId,
    };

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token. Please login again.",
    });
  }
};
