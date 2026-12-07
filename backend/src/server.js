
import "dotenv/config";

import app from "./App.js";
import connectDB from "./config/db.js";

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    console.log("Starting CampusCare AI Server...");

    await connectDB();

    app.listen(PORT, () => {
      console.log(`CampusCare AI Server running on port ${PORT}`);
    });

  } catch (error) {
    console.error("Server startup failed:", error);
    process.exit(1);
  }
};

startServer();
