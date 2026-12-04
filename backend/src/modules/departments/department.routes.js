import express from "express";

import { authenticateUser } from "../../middlewares/auth.middleware.js";
import { authorizeRoles } from "../../middlewares/role.middleware.js";

import { getAllDepartments } from "./department.controller.js";

const router = express.Router();

router.use(authenticateUser);
router.use(authorizeRoles("college_admin"));

router.get("/", getAllDepartments);

export default router;