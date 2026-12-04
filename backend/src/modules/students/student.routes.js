import express from "express";

import { authenticateUser } from "../../middlewares/auth.middleware.js";
import { authorizeRoles } from "../../middlewares/role.middleware.js";

import { getAllStudents } from "./student.controller.js";

const router = express.Router();

// Get all students of logged-in college
router.get(
  "/",
  authenticateUser,
  authorizeRoles("college_admin"),
  getAllStudents
);

export default router;