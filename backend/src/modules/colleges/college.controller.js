
import mongoose from "mongoose";
import College from "./college.model.js";

// Create College
export const createCollege = async (req, res) => {
  try {
    const { name, code, email, phone, address } = req.body;

    if (!name?.trim() || !code?.trim()) {
      return res.status(400).json({
        success: false,
        message: "College name and code are required.",
      });
    }

    const existingCollege = await College.findOne({
      code: code.trim().toUpperCase(),
    });

    if (existingCollege) {
      return res.status(409).json({
        success: false,
        message: "College code already exists.",
      });
    }

    const college = await College.create({
      name,
      code,
      email,
      phone,
      address,
    });

    return res.status(201).json({
      success: true,
      message: "College created successfully.",
      college,
    });
  } catch (error) {
    console.error("Create college error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create college.",
    });
  }
};

// Get All Colleges
export const getAllColleges = async (req, res) => {
  try {
    const colleges = await College.find()
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: colleges.length,
      colleges,
    });
  } catch (error) {
    console.error("Get colleges error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch colleges.",
    });
  }
};

// Get College By ID
export const getCollegeById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid college ID.",
      });
    }

    const college = await College.findById(id).lean();

    if (!college) {
      return res.status(404).json({
        success: false,
        message: "College not found.",
      });
    }

    return res.status(200).json({
      success: true,
      college,
    });
  } catch (error) {
    console.error("Get college error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch college.",
    });
  }
};

// Update College
export const updateCollege = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, code, email, phone, address } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid college ID.",
      });
    }

    const updateData = {};

    if (name !== undefined) updateData.name = name;
    if (code !== undefined) updateData.code = code;
    if (email !== undefined) updateData.email = email;
    if (phone !== undefined) updateData.phone = phone;
    if (address !== undefined) updateData.address = address;

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No update data provided.",
      });
    }

    if (updateData.name !== undefined && !updateData.name.trim()) {
      return res.status(400).json({
        success: false,
        message: "College name cannot be empty.",
      });
    }

    if (updateData.code !== undefined) {
      if (!updateData.code.trim()) {
        return res.status(400).json({
          success: false,
          message: "College code cannot be empty.",
        });
      }

      updateData.code = updateData.code.trim().toUpperCase();

      const existingCollege = await College.findOne({
        code: updateData.code,
        _id: { $ne: id },
      });

      if (existingCollege) {
        return res.status(409).json({
          success: false,
          message: "College code already exists.",
        });
      }
    }

    const college = await College.findByIdAndUpdate(
      id,
      updateData,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!college) {
      return res.status(404).json({
        success: false,
        message: "College not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "College updated successfully.",
      college,
    });
  } catch (error) {
    console.error("Update college error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update college.",
    });
  }
};

// Update College Status
export const updateCollegeStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid college ID.",
      });
    }

    if (!["active", "inactive", "suspended"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid college status.",
      });
    }

    const college = await College.findByIdAndUpdate(
      id,
      { status },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!college) {
      return res.status(404).json({
        success: false,
        message: "College not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "College status updated successfully.",
      college,
    });
  } catch (error) {
    console.error("Update college status error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update college status.",
    });
  }
};



// Delete College
export const deleteCollege = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid college ID.",
      });
    }

    const college = await College.findByIdAndDelete(id);

    if (!college) {
      return res.status(404).json({
        success: false,
        message: "College not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "College deleted successfully.",
      college,
    });
  } catch (error) {
    console.error("Delete college error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete college.",
    });
  }
};
