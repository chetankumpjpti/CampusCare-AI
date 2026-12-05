import { verifyToken } from "../modules/auth/jwt.utils.js";
import User from "../modules/users/user.model.js";

export const authenticateUser = async (req, res, next) => {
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

    // Fetch latest user information from database
    const user = await User.findById(decoded.userId)
      .select("name email role collegeId departmentId status isDeleted");

    // Check whether account exists and is active
    if (!user || user.status !== "active" || user.isDeleted) {
      return res.status(401).json({
        success: false,
        message: "User not found or account inactive.",
      });
    }

    // Attach latest database information
    req.user = {
      userId: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      collegeId: user.collegeId,
      departmentId: user.departmentId,
    };

    next();

  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token. Please login again.",
    });
  }
};