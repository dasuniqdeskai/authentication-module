const dotenv = require("dotenv");
const mongoose = require("mongoose");
const User = require("./models/User");

dotenv.config();

const testUser = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB connected");

    const user = new User({
      name: "Test User",
      email: "test@example.com",
      mobileNumber: "0771234567",
      nic: "200012345678",
      password: "temporary-password-hash",
    });

    await user.save();

    console.log("Test user created successfully");
    console.log(user);

    await mongoose.connection.close();

    console.log("MongoDB connection closed");
  } catch (error) {
    console.error("Test failed:", error.message);
  }
};

testUser();