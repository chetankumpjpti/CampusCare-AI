import mongoose from "mongoose";
import College from "./src/modules/colleges/college.model.js";

await mongoose.connect("mongodb://127.0.0.1:27017/campuscare_ai");

const colleges = await College.find({}, "name code status");

console.log("Existing Colleges:", colleges);

await mongoose.disconnect();