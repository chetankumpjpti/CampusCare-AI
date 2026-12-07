
import User from "./user.model.js";
import Department from "../departments/department.model.js";
import { hashPassword } from "../auth/password.utils.js";

// HOD - Create Faculty in Own Department
export const createDepartmentFaculty = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name?.trim() || !email?.trim() || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email and password are required.",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters.",
      });
    }

    // Find HOD's own active department
    const department = await Department.findOne({
      collegeId: req.tenantId,
      hodId: req.user.userId,
      status: "active",
    }).select("_id name code");

    if (!department) {
      return res.status(403).json({
        success: false,
        message: "No active department is assigned to this HOD.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email is already registered.",
      });
    }

    const passwordHash = await hashPassword(password);

    const faculty = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      passwordHash,
      role: "faculty",
      collegeId: req.tenantId,
      departmentId: department._id,
      status: "active",
    });

    return res.status(201).json({
      success: true,
      message: "Faculty created successfully.",
      faculty: {
        id: faculty._id,
        name: faculty.name,
        email: faculty.email,
        role: faculty.role,
        departmentId: faculty.departmentId,
        status: faculty.status,
      },
    });
  } catch (error) {
    console.error("Create department faculty error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create faculty.",
    });
  }
};
