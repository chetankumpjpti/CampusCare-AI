import mongoose from "mongoose";

const complaintSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      required: true,
      trim: true,
    },

    category: {
      type: String,
      enum: [
        "classroom",
        "hostel",
        "library",
        "washroom",
        "electricity",
        "water",
        "other",
      ],
      required: true,
    },

    priority: {
      type: String,
      enum: ["low", "medium", "high", "urgent"],
      default: "medium",
    },

    status: {
      type: String,
      enum: [
        "pending",
        "in_progress",
        "resolved",
        "rejected",
      ],
      default: "pending",
    },

    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    collegeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "College",
      required: true,
      index: true,
    },

    departmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Department",
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Efficient tenant-wise complaint queries
complaintSchema.index({
  collegeId: 1,
  status: 1,
  createdAt: -1,
});

const Complaint = mongoose.model(
  "Complaint",
  complaintSchema
);

export default Complaint;