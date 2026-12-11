
import dotenv from "dotenv";
dotenv.config();

import connectDB from "../config/db.js";
import User from "../modules/users/user.model.js";
import { hashPassword } from "../modules/auth/password.utils.js";

const createAdmin = async () => {
  try {
    await connectDB();

    const email = "admin@test.com";
    const password = "Admin@123";

    // Check existing admin
    const existingAdmin = await User.findOne({ email });

    if (existingAdmin) {
      console.log("Admin account already exists!");
      process.exit(0);
    }

    // Find an existing active college
    const College = (await import("../modules/colleges/college.model.js")).default;

    const college = await College.findOne({
      status: "active",
    });

    if (!college) {
      console.log("No active college found!");
      process.exit(1);
    }

    // Hash password
    const passwordHash = await hashPassword(password);

    // Create College Admin
    await User.create({
      name: "Campus Admin",
      email,
      passwordHash,
      role: "college_admin",
      collegeId: college._id,
      status: "active",
    });

    console.log("College Admin created successfully!");
    console.log("Email:", email);
    console.log("Password:", password);

    process.exit(0);

  } catch (error) {
    console.error("Admin Seeder Error:", error.message);
    process.exit(1);
  }
};

createAdmin();
