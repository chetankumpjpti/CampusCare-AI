import express from "express";

import { authenticateUser } from "../../middlewares/auth.middleware.js";
import { authorizeRoles } from "../../middlewares/role.middleware.js";
import { doubleCsrfProtection } from "../../middlewares/csrf.middleware.js";

import {
  getAllStudents,
  getStudentById,
  updateStudent,
} from "./student.controller.js";

const router = express.Router();

router.use(authenticateUser);
router.use(authorizeRoles("college_admin"));

// Get all students
router.get("/", getAllStudents);

// Get single student
router.get("/:id", getStudentById);

// Update student with CSRF protection
router.patch("/:id", doubleCsrfProtection, updateStudent);

export default router;