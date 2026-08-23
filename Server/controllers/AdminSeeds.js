import User from "../models/Users.js";
import bcrypt from "bcrypt";

const createAdmin = async () => {
  try {
    const admin = await User.findOne({
      email: "admin@gmail.com",
    });

    if (admin) {
      console.log("Admin already exists");
      return;
    }

    const hashedPassword = await bcrypt.hash("admin@123", 10);

    await User.create({
      name: "Admin",
      email: "admin@gmail.com",
      password: hashedPassword,
      role: "admin",
    });

    console.log("Admin Created Successfully");
  } catch (error) {
    console.log(error);
  }
};

export default createAdmin;