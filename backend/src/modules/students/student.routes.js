import express from "express";

import { authenticateUser } from "../../middlewares/auth.middleware.js";
import { authorizeRoles } from "../../middlewares/role.middleware.js";
import { doubleCsrfProtection } from "../../middlewares/csrf.middleware.js";

import {
  createStudent,
  getAllStudents,
  getStudentById,
  updateStudent,
  deleteStudent,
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

router.delete("/:id", doubleCsrfProtection, deleteStudent);

// Create student with CSRF protection
router.post("/", doubleCsrfProtection, createStudent);

export default router;