
import express from "express";

import { authenticateUser } from "../../middlewares/auth.middleware.js";
import { authorizeRoles } from "../../middlewares/role.middleware.js";
import { doubleCsrfProtection } from "../../middlewares/csrf.middleware.js";

import {
  createNotice,
  getNotices,
  getAllNotices,
  publishNotice,
} from "./notice.controller.js";

const router = express.Router();

// All notice routes require authentication
router.use(authenticateUser);

// Published notices for college users
router.get(
  "/",
  authorizeRoles("student", "faculty", "hod", "college_admin"),
  getNotices
);

// Admin: view all notices
router.get(
  "/all",
  authorizeRoles("college_admin"),
  getAllNotices
);

// Admin: create notice
router.post(
  "/",
  authorizeRoles("college_admin"),
  doubleCsrfProtection,
  createNotice
);

// Admin: publish draft notice
router.patch(
  "/:id/publish",
  authorizeRoles("college_admin"),
  doubleCsrfProtection,
  publishNotice
);

export default router;
