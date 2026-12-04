import User from "../users/user.model.js";

export const getAllStudents = async (req, res) => {
  try {
    const {
      search = "",
      department = "",
      status = "",
      page = 1,
      limit = 10,
    } = req.query;

    // Pagination validation
    const currentPage = Math.max(1, parseInt(page) || 1);
    const pageLimit = Math.min(100, Math.max(1, parseInt(limit) || 10));

    // College tenant security
    const filter = {
      collegeId: req.user.collegeId,
      role: "student",
    };

    // Search by name or email
    if (search.trim()) {
      filter.$or = [
        { name: { $regex: search.trim(), $options: "i" } },
        { email: { $regex: search.trim(), $options: "i" } },
      ];
    }

    // Department filter
    if (department) {
      filter.departmentId = department;
    }

    // Account status filter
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