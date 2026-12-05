
import express from "express";

import { authenticateUser } from "../../middlewares/auth.middleware.js";
import { authorizeRoles } from "../../middlewares/role.middleware.js";
import { doubleCsrfProtection } from "../../middlewares/csrf.middleware.js";

import {
  getNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
} from "./notification.controller.js";

const router = express.Router();

// Authentication required
router.use(authenticateUser);

// Get logged-in user's notifications
router.get(
  "/",
  authorizeRoles("student", "faculty", "hod", "college_admin"),
  getNotifications
);

// Mark notification as read
router.patch(
  "/:id/read",
  authorizeRoles("student", "faculty", "hod", "college_admin"),
  doubleCsrfProtection,
  markNotificationAsRead
);

// Mark all notifications as read
router.patch(
  "/mark-all-read",
  authorizeRoles("student", "faculty", "hod", "college_admin"),
  doubleCsrfProtection,
  markAllNotificationsAsRead
);

export default router;
