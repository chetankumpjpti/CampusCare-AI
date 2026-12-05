import mongoose from "mongoose";
import User from "../users/user.model.js";
import Department from "../departments/department.model.js";
import { hashPassword } from "../auth/password.utils.js";

// Get All Students
export const getAllStudents = async (req, res) => {
  try {
    const {
      search = "",
      department = "",
      status = "",
      page = 1,
      limit = 10,
    } = req.query;

    const currentPage = Math.max(1, parseInt(page) || 1);
    const pageLimit = Math.min(100, Math.max(1, parseInt(limit) || 10));

    const filter = {
  collegeId: req.user.collegeId,
  role: "student",
  isDeleted: false,
};

    if (search.trim()) {
      filter.$or = [
        { name: { $regex: search.trim(), $options: "i" } },
        { email: { $regex: search.trim(), $options: "i" } },
      ];
    }

    if (department) {
      filter.departmentId = department;
    }

    if (["active", "inactive", "suspended"].includes(status)) {
      filter.status = status;
    }

    const totalStudents = await User.countDocuments(filter);

    const students = await User.find(filter)
      .select("name email departmentId status isEmailVerified createdAt")
      .populate("departmentId", "name code")
      .sort({ createdAt: -1 })
      .skip((currentPage - 1) * pageLimit)
      .limit(pageLimit)
      .lean();

    return res.status(200).json({
      success: true,
      students,
      pagination: {
        totalStudents,
        totalPages: Math.ceil(totalStudents / pageLimit),
        currentPage,
        limit: pageLimit,
        hasNextPage: currentPage * pageLimit < totalStudents,
        hasPreviousPage: currentPage > 1,
      },
    });
  } catch (error) {
    console.error("Get Students Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch students.",
    });
  }
};

// Get Student Details
export const getStudentById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid student ID.",
      });
    }

    const student = await User.findOne({
  _id: id,
  collegeId: req.user.collegeId,
  role: "student",
  isDeleted: false,
})
      .select("name email departmentId status isEmailVerified createdAt")
      .populate("departmentId", "name code");

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found.",
      });
    }

    return res.status(200).json({
      success: true,
      student,
    });
  } catch (error) {
    console.error("Get Student Details Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch student details.",
    });
  }
};

// Update Student
export const updateStudent = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, departmentId, status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid student ID.",
      });
    }

    const student = await User.findOne({
      _id: id,
      collegeId: req.user.collegeId,
      role: "student",
      isDeleted: false,
    });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found.",
      });
    }

    // Validate name
    if (name !== undefined) {
      if (typeof name !== "string" || !name.trim()) {
        return res.status(400).json({
          success: false,
          message: "Student name is required.",
        });
      }

      student.name = name.trim();
    }

    // Validate email
    if (email !== undefined) {
      if (
        typeof email !== "string" ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
      ) {
        return res.status(400).json({
          success: false,
          message: "Please provide a valid email address.",
        });
      }

      const normalizedEmail = email.trim().toLowerCase();

      const existingUser = await User.findOne({
        email: normalizedEmail,
        _id: { $ne: id },
      });

      if (existingUser) {
        return res.status(409).json({
          success: false,
          message: "This email is already registered.",
        });
      }

      student.email = normalizedEmail;
    }

    // Validate department
    if (departmentId !== undefined) {
      if (departmentId === null || departmentId === "") {
        student.departmentId = null;
      } else {
        if (!mongoose.Types.ObjectId.isValid(departmentId)) {
          return res.status(400).json({
            success: false,
            message: "Invalid department ID.",
          });
        }

        const department = await Department.findOne({
          _id: departmentId,
          collegeId: req.user.collegeId,
        });

        if (!department) {
          return res.status(404).json({
            success: false,
            message: "Department not found in your college.",
          });
        }

        student.departmentId = department._id;
      }
    }

    // Validate account status
    if (status !== undefined) {
      const allowedStatuses = ["active", "inactive", "suspended"];

      if (!allowedStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid student account status.",
        });
      }

      student.status = status;
    }

    await student.save();

    const updatedStudent = await User.findById(student._id)
      .select("name email departmentId status isEmailVerified createdAt")
      .populate("departmentId", "name code");

    return res.status(200).json({
      success: true,
      message: "Student updated successfully.",
      student: updatedStudent,
    });
  } catch (error) {
    console.error("Update Student Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update student.",
    });
  }
};


// Create Student by College Admin
export const createStudent = async (req, res) => {
  try {
    const { name, email, password, departmentId } = req.body;

    if (
      typeof name !== "string" ||
      !name.trim() ||
      typeof email !== "string" ||
      !email.trim() ||
      typeof password !== "string" ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "Name, email and password are required.",
      });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid email address.",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters.",
      });
    }

    const collegeId = req.user.collegeId;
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

    let validatedDepartmentId = null;

    if (departmentId) {
      if (!mongoose.Types.ObjectId.isValid(departmentId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid department ID.",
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
          message: "Invalid or inactive department.",
        });
      }

      validatedDepartmentId = department._id;
    }

    const passwordHash = await hashPassword(password);

    const student = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      passwordHash,
      role: "student",
      collegeId,
      departmentId: validatedDepartmentId,
    });

    return res.status(201).json({
      success: true,
      message: "Student created successfully.",
      student: {
        id: student._id,
        name: student.name,
        email: student.email,
        role: student.role,
        collegeId: student.collegeId,
        departmentId: student.departmentId,
        status: student.status,
      },
    });
  } catch (error) {
    console.error("Create Student Error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Email is already registered.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to create student.",
    });
  }
};

// Soft Delete Student
export const deleteStudent = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate student ID
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid student ID.",
      });
    }

    // Find student within the logged-in admin's college
    const student = await User.findOne({
      _id: id,
      collegeId: req.user.collegeId,
      role: "student",
      isDeleted: false,
    });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found.",
      });
    }

    // Soft delete
    student.isDeleted = true;
    await student.save();

    return res.status(200).json({
      success: true,
      message: "Student deleted successfully.",
    });
  } catch (error) {
    console.error("Delete Student Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};