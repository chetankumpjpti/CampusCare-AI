
import mongoose from "mongoose";
import Department from "./department.model.js";

// Create Department
export const createDepartment = async (req, res) => {
  try {
    const { name, code, description } = req.body;
    const collegeId = req.tenantId;

    if (
      typeof name !== "string" ||
      !name.trim() ||
      typeof code !== "string" ||
      !code.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Department name and code are required.",
      });
    }

    if (
      description !== undefined &&
      typeof description !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid department description.",
      });
    }

    const normalizedCode = code.trim().toUpperCase();

    const existingDepartment = await Department.findOne({
      collegeId,
      code: normalizedCode,
    });

    if (existingDepartment) {
      return res.status(409).json({
        success: false,
        message: "Department code already exists in this college.",
      });
    }

    const department = await Department.create({
      name: name.trim(),
      code: normalizedCode,
      description: description?.trim() || "",
      collegeId,
    });

    return res.status(201).json({
      success: true,
      message: "Department created successfully.",
      department,
    });
  } catch (error) {
    console.error("Create department error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Department code already exists in this college.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to create department.",
    });
  }
};

// Get All Active Departments of Logged-in College
export const getAllDepartments = async (req, res) => {
  try {
    const departments = await Department.find({
      collegeId: req.tenantId,
      status: "active",
    })
      .select("name code description")
      .sort({ name: 1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: departments.length,
      departments,
    });
  } catch (error) {
    console.error("Get departments error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch departments.",
    });
  }
};

// Update Department
export const updateDepartment = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid department ID.",
      });
    }

    const { name, code, description } = req.body;

    if (
      name === undefined &&
      code === undefined &&
      description === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: "At least one field is required to update.",
      });
    }

    if (
      name !== undefined &&
      (typeof name !== "string" || !name.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "Department name must be a valid non-empty string.",
      });
    }

    if (
      code !== undefined &&
      (typeof code !== "string" || !code.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "Department code must be a valid non-empty string.",
      });
    }

    if (
      description !== undefined &&
      typeof description !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid department description.",
      });
    }

    const department = await Department.findOne({
      _id: id,
      collegeId: req.tenantId,
    });

    if (!department) {
      return res.status(404).json({
        success: false,
        message: "Department not found.",
      });
    }

    if (name !== undefined) {
      department.name = name.trim();
    }

    if (code !== undefined) {
      const normalizedCode = code.trim().toUpperCase();

      const duplicate = await Department.findOne({
        collegeId: req.tenantId,
        code: normalizedCode,
        _id: { $ne: id },
      });

      if (duplicate) {
        return res.status(409).json({
          success: false,
          message: "Department code already exists in this college.",
        });
      }

      department.code = normalizedCode;
    }

    if (description !== undefined) {
      department.description = description.trim();
    }

    await department.save();

    return res.status(200).json({
      success: true,
      message: "Department updated successfully.",
      department,
    });
  } catch (error) {
    console.error("Update department error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Department code already exists in this college.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to update department.",
    });
  }
};

// Update Department Status
export const updateDepartmentStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid department ID.",
      });
    }

    if (!["active", "inactive"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be active or inactive.",
      });
    }

    const department = await Department.findOneAndUpdate(
      {
        _id: id,
        collegeId: req.tenantId,
      },
      { $set: { status } },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!department) {
      return res.status(404).json({
        success: false,
        message: "Department not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Department status updated successfully.",
      department,
    });
  } catch (error) {
    console.error("Update department status error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update department status.",
    });
  }
};
