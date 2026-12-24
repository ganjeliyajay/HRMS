import User from "../models/Users.js";
import bcrypt from "bcrypt";

const DISALLOWED_DEFAULT_EMAILS = new Set([
  "admin@gmail.com",
  "admin@example.com"
]);

const DISALLOWED_DEFAULT_PASSWORDS = new Set([
  "123456",
  "admin@123",
  "admin123",
  "password",
  "yoursecureadminpassword123!"
]);

const isDisallowedDefaultCredential = (email, password) => {
  if (DISALLOWED_DEFAULT_EMAILS.has(email)) {
    return true;
  }
  const normalizedPassword = password.trim().toLowerCase();
  return DISALLOWED_DEFAULT_PASSWORDS.has(password) || DISALLOWED_DEFAULT_PASSWORDS.has(normalizedPassword);
};

const createAdmin = async () => {
  try {
    const isProduction = process.env.NODE_ENV === "production";
    const rawEmail = process.env.ADMIN_EMAIL;
    const rawPassword = process.env.ADMIN_PASSWORD;

    const missingVars = [];
    if (typeof rawEmail !== "string" || !rawEmail.trim()) {
      missingVars.push("ADMIN_EMAIL");
    }
    if (typeof rawPassword !== "string" || !rawPassword.trim()) {
      missingVars.push("ADMIN_PASSWORD");
    }

    if (missingVars.length > 0) {
      console.warn(
        `[AdminSeed] Warning: Missing required environment variable(s): ${missingVars.join(", ")}. Automatic admin seeding skipped.`
      );
      return;
    }

    const adminEmail = rawEmail.trim().toLowerCase();
    const adminPassword = rawPassword;

    if (isDisallowedDefaultCredential(adminEmail, adminPassword)) {
      console.error(
        "[AdminSeed] Security error: Known default/insecure admin credentials are forbidden in all environments. Automatic admin seeding skipped."
      );
      return;
    }

    const adminName =
      typeof process.env.ADMIN_NAME === "string" && process.env.ADMIN_NAME.trim()
        ? process.env.ADMIN_NAME.trim()
        : "System Admin";

    const admin = await User.findOne({ email: adminEmail });

    if (admin) {
      if (admin.role !== "admin") {
        console.error(
          `[AdminSeed] Security error: Account for "${adminEmail}" exists with non-admin role "${admin.role}". Role and password were not modified; admin seeding skipped.`
        );
        return;
      }

      if (!isProduction) {
        const isMatch = await bcrypt.compare(adminPassword, admin.password);
        if (!isMatch) {
          admin.password = await bcrypt.hash(adminPassword, 10);
          await admin.save();
          console.log(`[AdminSeed] System admin password synchronized for development (${adminEmail}).`);
        } else {
          console.log(`[AdminSeed] System admin account verified (${adminEmail}).`);
        }
      } else {
        console.log(`[AdminSeed] System admin account verified (${adminEmail}).`);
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
      console.log(`[AdminSeed] Production admin account initialized for: ${adminEmail}`);
    } else {
      console.log(`[AdminSeed] Development admin account initialized for: ${adminEmail}`);
    }
  } catch (error) {
    console.error("Failed to seed admin:", error.message);
  }
};

export default createAdmin;
