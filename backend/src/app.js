import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";

import authRoutes from "./modules/auth/auth.routes.js";
import complaintRoutes from "./modules/complaints/complaint.routes.js";
import studentRoutes from "./modules/students/student.routes.js";
import departmentRoutes from "./modules/departments/department.routes.js";
import noticeRoutes from "./modules/notices/notice.routes.js";
import notificationRoutes from "./modules/notifications/notification.routes.js";
import aiRoutes from "./modules/ai/ai.routes.js";
import collegeRoutes from "./modules/colleges/college.routes.js";
import adminRoutes from "./modules/admins/admin.routes.js";

const app = express();

app.use(helmet());

app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:3000",
  credentials: true,
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Authentication Routes
app.use("/api/auth", authRoutes);

// Complaint Routes
app.use("/api/complaints", complaintRoutes);

// Student Management Routes
app.use("/api/students", studentRoutes);

app.use("/api/departments", departmentRoutes);

app.use("/api/notices", noticeRoutes);

app.use("/api/notifications", notificationRoutes);

// College Management Routes
app.use("/api/colleges", collegeRoutes);

// Admin Management Routes
app.use("/api/admins", adminRoutes);

// AI Routes
app.use("/api/ai", aiRoutes);

app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "CampusCare AI API is running",
  });
});

export default app;