
import express from "express";

import { createDepartmentFaculty } from "./user.controller.js";

import { authenticateUser } from "../../middlewares/auth.middleware.js";
import { authorizeRoles } from "../../middlewares/role.middleware.js";
import { requireCollegeTenant } from "../../middlewares/tenant.middleware.js";
import { doubleCsrfProtection } from "../../middlewares/csrf.middleware.js";

const router = express.Router();

// HOD - Create Faculty in Own Department
router.post(
  "/faculty",
  authenticateUser,
  authorizeRoles("hod"),
  requireCollegeTenant,
  doubleCsrfProtection,
  createDepartmentFaculty
);

export default router;
