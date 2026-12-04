
import express from "express";

import {
  createComplaint,
  getMyComplaints,
  getComplaintById,
  getAllComplaints,
  updateComplaintStatus,
  updateComplaintPriority,
  getAdminComplaintById,
  getComplaintStats,
} from "./complaint.controller.js";

import { authenticateUser } from "../../middlewares/auth.middleware.js";
import { authorizeRoles } from "../../middlewares/role.middleware.js";
import { requireCollegeTenant } from "../../middlewares/tenant.middleware.js";
import { doubleCsrfProtection } from "../../middlewares/csrf.middleware.js";

const router = express.Router();

// Student creates a complaint
router.post(
  "/",
  authenticateUser,
  authorizeRoles("student"),
  requireCollegeTenant,
  doubleCsrfProtection,
  createComplaint
);

// Student gets their own complaints
router.get(
  "/my",
  authenticateUser,
  authorizeRoles("student"),
  requireCollegeTenant,
  getMyComplaints
);

// College Admin - Get All Complaints
router.get(
  "/admin",
  authenticateUser,
  authorizeRoles("college_admin"),
  requireCollegeTenant,
  getAllComplaints
);

// College Admin - Update Complaint Status
router.patch(
  "/admin/:id/status",
  authenticateUser,
  authorizeRoles("college_admin"),
  requireCollegeTenant,
  doubleCsrfProtection,
  updateComplaintStatus
);

// College Admin - Update Complaint Priority
router.patch(
  "/admin/:id/priority",
  authenticateUser,
  authorizeRoles("college_admin"),
  requireCollegeTenant,
  doubleCsrfProtection,
  updateComplaintPriority
);

// College Admin - Complaint Statistics
router.get(
  "/admin/stats",
  authenticateUser,
  authorizeRoles("college_admin"),
  requireCollegeTenant,
  getComplaintStats
);

// College Admin - Get Complaint Details
router.get(
  "/admin/:id",
  authenticateUser,
  authorizeRoles("college_admin"),
  requireCollegeTenant,
  getAdminComplaintById
);

// Student gets a particular complaint
router.get(
  "/:id",
  authenticateUser,
  authorizeRoles("student"),
  requireCollegeTenant,
  getComplaintById
);

export default router;
