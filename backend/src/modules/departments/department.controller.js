import Department from "./department.model.js";

// Get all active departments of logged-in college
export const getAllDepartments = async (req, res) => {
  try {
    const departments = await Department.find({
      collegeId: req.user.collegeId,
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