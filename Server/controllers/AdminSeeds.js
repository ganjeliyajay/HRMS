import User from "../models/Users.js";
import bcrypt from "bcrypt";

const createAdmin = async () => {
  try {
    const isProduction = process.env.NODE_ENV === "production";

    // In production, require explicit non-default environment credentials
    if (isProduction) {
      if (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD) {
        console.warn("⚠️ Production warning: ADMIN_EMAIL or ADMIN_PASSWORD not configured. Automatic admin seeding skipped.");
        return;
      }
      if (process.env.ADMIN_EMAIL.toLowerCase().trim() === "admin@gmail.com" || process.env.ADMIN_PASSWORD === "admin@123") {
        console.error("❌ CRITICAL SECURITY ERROR: Default fallback credentials (admin@gmail.com / admin@123) are forbidden in production.");
        return;
      }
    }

    const adminEmail = (process.env.ADMIN_EMAIL || "admin@gmail.com").toLowerCase().trim();
    const adminPassword = process.env.ADMIN_PASSWORD || "123456";
    const adminName = process.env.ADMIN_NAME || "System Admin";

    const admin = await User.findOne({ email: adminEmail });

    if (admin) {
      if (!isProduction) {
        const isMatch = await bcrypt.compare(adminPassword, admin.password);
        if (!isMatch) {
          admin.password = await bcrypt.hash(adminPassword, 10);
          await admin.save();
          console.log(`ℹ️ System admin password synchronized for demo.`);
        } else {
          console.log("ℹ️ System admin account verified.");
        }
      } else {
        console.log("ℹ️ System admin account verified.");
      }
      return;
    }

    const hashedPassword = await bcrypt.hash(adminPassword, 10);

    await User.create({
      name: adminName,
      email: adminEmail,
      password: hashedPassword,
      role: "admin",
    });

    if (isProduction) {
      console.log(`✅ Production Admin account initialized for: ${adminEmail}`);
    } else {
      console.log(`[DEV SEED] Admin account initialized for development: ${adminEmail}`);
    }
  } catch (error) {
    console.error("Failed to seed admin:", error.message);
  }
};

export default createAdmin;