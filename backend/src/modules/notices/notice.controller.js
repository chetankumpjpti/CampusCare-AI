
import mongoose from "mongoose";
import Notice from "./notice.model.js";
import User from "../users/user.model.js";
import Notification from "../notifications/notification.model.js";
import Department from "../departments/department.model.js";

// Create Notice
export const createNotice = async (req, res) => {
  try {
    const {
      title,
      content,
      category,
      targetAudience,
      departmentIds = [],
      expiresAt,
    } = req.body;

    // Validate title and content
    if (
      typeof title !== "string" ||
      !title.trim() ||
      typeof content !== "string" ||
      !content.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Title and content are required.",
      });
    }

    // Validate target audience
    const allowedAudiences = [
      "student",
      "faculty",
      "hod",
      "college_admin",
    ];

    if (
      !Array.isArray(targetAudience) ||
      targetAudience.length === 0 ||
      targetAudience.some(
        (role) => !allowedAudiences.includes(role)
      ) ||
      new Set(targetAudience).size !== targetAudience.length
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid target audience.",
      });
    }

    // Validate department IDs
    if (!Array.isArray(departmentIds)) {
      return res.status(400).json({
        success: false,
        message: "Department IDs must be an array.",
      });
    }

    if (
      departmentIds.some(
        (id) => !mongoose.Types.ObjectId.isValid(id)
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid department ID.",
      });
    }

    // Check duplicate department IDs
    const uniqueDepartmentIds = [
      ...new Set(departmentIds.map(String)),
    ];

    if (uniqueDepartmentIds.length !== departmentIds.length) {
      return res.status(400).json({
        success: false,
        message: "Duplicate department IDs are not allowed.",
      });
    }

    // Verify departments belong to the same college and are active
    if (departmentIds.length > 0) {
      const validDepartments = await Department.countDocuments({
        _id: { $in: departmentIds },
        collegeId: req.user.collegeId,
        status: "active",
      });

      if (validDepartments !== departmentIds.length) {
        return res.status(400).json({
          success: false,
          message: "One or more departments are invalid or inactive.",
        });
      }
    }

    // Validate expiry date
    let expiryDate = null;

    if (expiresAt) {
      expiryDate = new Date(expiresAt);

      if (
        Number.isNaN(expiryDate.getTime()) ||
        expiryDate <= new Date()
      ) {
        return res.status(400).json({
          success: false,
          message: "Expiry date must be a valid future date.",
        });
      }
    }

    const notice = await Notice.create({
      title: title.trim(),
      content: content.trim(),
      category,
      targetAudience,
      departmentIds,
      expiresAt: expiryDate,
      authorId: req.user.userId,
      collegeId: req.user.collegeId,
      status: "draft",
    });

    return res.status(201).json({
      success: true,
      message: "Notice created successfully.",
      notice,
    });
  } catch (error) {
    console.error("Create Notice Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create notice.",
    });
  }
};

// Get Published Notices
export const getNotices = async (req, res) => {
  try {
    const noticeFilter = {
      collegeId: req.user.collegeId,
      status: "published",
      targetAudience: req.user.role,
      $and: [
        {
          $or: [
            { expiresAt: null },
            { expiresAt: { $gt: new Date() } },
          ],
        },
      ],
    };

    // Department-specific and college-wide notices
    if (req.user.departmentId) {
      noticeFilter.$and.push({
        $or: [
          { departmentIds: { $size: 0 } },
          { departmentIds: req.user.departmentId },
        ],
      });
    } else {
      noticeFilter.departmentIds = { $size: 0 };
    }

    const notices = await Notice.find(noticeFilter)
      .populate("authorId", "name email")
      .sort({ publishedAt: -1 });

    return res.status(200).json({
      success: true,
      count: notices.length,
      notices,
    });
  } catch (error) {
    console.error("Get Notices Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch notices.",
    });
  }
};

// Get All Notices for College Admin
export const getAllNotices = async (req, res) => {
  try {
    const notices = await Notice.find({
      collegeId: req.user.collegeId,
    })
      .populate("authorId", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: notices.length,
      notices,
    });
  } catch (error) {
    console.error("Get All Notices Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch notices.",
    });
  }
};

// Publish Notice
export const publishNotice = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate notice ID
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid notice ID.",
      });
    }

    // Find draft notice belonging to the admin's college
    const notice = await Notice.findOne({
      _id: id,
      collegeId: req.user.collegeId,
      status: "draft",
    });

    if (!notice) {
      return res.status(404).json({
        success: false,
        message: "Draft notice not found.",
      });
    }

    // Validate target departments
    if (notice.departmentIds.length > 0) {
      const validDepartments = await Department.countDocuments({
        _id: { $in: notice.departmentIds },
        collegeId: req.user.collegeId,
        status: "active",
      });

      if (validDepartments !== notice.departmentIds.length) {
        return res.status(400).json({
          success: false,
          message: "One or more departments are invalid or inactive.",
        });
      }
    }

    // Find eligible recipients
    const recipientFilter = {
      collegeId: req.user.collegeId,
      role: { $in: notice.targetAudience },
      status: "active",
    };

    if (notice.departmentIds.length > 0) {
      recipientFilter.departmentId = {
        $in: notice.departmentIds,
      };
    }

    const recipients = await User.find(recipientFilter).select("_id");

    // Publish notice
    notice.status = "published";
    notice.publishedAt = new Date();

    await notice.save();

    // Create in-app notifications
    if (recipients.length > 0) {
      await Notification.insertMany(
        recipients.map((user) => ({
          recipientId: user._id,
          noticeId: notice._id,
          title: notice.title,
          message: notice.content,
          type: "notice",
          collegeId: req.user.collegeId,
        }))
      );
    }

    return res.status(200).json({
      success: true,
      message: "Notice published successfully.",
      notificationCount: recipients.length,
      notice,
    });
  } catch (error) {
    console.error("Publish Notice Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to publish notice.",
    });
  }
};
