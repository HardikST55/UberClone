// File: src/controllers/authController.js | Version: v1.5 | Phase: 6
// Description: Handles user registration and login logic with Driver lazy-loading and sequence resets.

const prisma = require("../config/prisma");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// @route   POST /api/auth/register
// @desc    Register a new user (Rider by default)
exports.register = async (req, res) => {
  try {
    const { first_name, middle_name, last_name, email, phone, password, role } =
      req.body;

    // 1. Check if user already exists (by email or phone)
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [{ email }, { phone }],
      },
    });

    if (existingUser) {
      return res
        .status(400)
        .json({ message: "User with this email or phone already exists." });
    }

    // 2. Hash the password
    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(password, salt);

    // 3. Create the user in the database
    const newUser = await prisma.user.create({
      data: {
        first_name,
        middle_name: middle_name || null, // Ensure it's null if left empty
        last_name,
        email,
        phone,
        password_hash,
        role: role || "RIDER", // Default to RIDER if not specified
      },
    });

    // 4. Generate JWT Token
    const payload = { userId: newUser.id.toString(), role: newUser.role };
    const token = jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    // 5. Send response (excluding password_hash)
    res.status(201).json({
      message: "User registered successfully",
      token,
      user: {
        id: newUser.id.toString(),
        first_name: newUser.first_name,
        middle_name: newUser.middle_name,
        last_name: newUser.last_name,
        email: newUser.email,
        role: newUser.role,
      },
    });
  } catch (error) {
    console.error("Registration Error:", error);
    res.status(500).json({ message: "Server error during registration." });
  }
};

// @route   POST /api/auth/login
// @desc    Authenticate user & get token
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await prisma.user.findUnique({ where: { email } });

    // 1. Precise Email Check
    if (!user) {
      return res.status(404).json({
        message: "Email not found. Please check for typos or sign up.",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);

    // 2. Precise Password Check
    if (!isMatch) {
      return res
        .status(401)
        .json({ message: "Incorrect password. Please try again." });
    }

    // --- 3. THE LAZY-LOAD INTERCEPTOR (NEW) ---
    if (user.role === "DRIVER") {
      const existingDriver = await prisma.driver.findUnique({
        where: { user_id: user.id },
      });

      // If they don't have a profile yet, intercept and build it!
      if (!existingDriver) {
        console.log(
          `[Auth] First-time login detected for Driver User #${user.id}. Resetting sequence and generating profile...`,
        );

        // Execute the Sequence Reset
        await prisma.$executeRawUnsafe(
          `SELECT setval(pg_get_serial_sequence('"Driver"', 'id'), COALESCE(MAX(id), 1)) FROM "Driver";`,
        );

        // Generate the Driver Profile
        await prisma.driver.create({
          data: {
            user_id: user.id,
            license_number: `PENDING-${user.id}`,
            approval_status: "APPROVED",
          },
        });

        console.log(`[Auth] Driver profile successfully lazy-loaded!`);
      }
    }
    // ------------------------------------------

    // 4. Generate a new JWT Token
    const payload = { userId: user.id.toString(), role: user.role };
    const token = jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    // 5. Send response
    res.status(200).json({
      message: "Login successful",
      token,
      user: {
        id: user.id.toString(),
        first_name: user.first_name,
        middle_name: user.middle_name,
        last_name: user.last_name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Login Error:", error);
    res.status(500).json({ message: "Server error during login." });
  }
};

// @desc    Update user's FCM push token
exports.updateFcmToken = async (req, res) => {
  try {
    const { fcm_token } = req.body;

    // 🚨 THE FIX: Look for 'id' OR 'userId' depending on how the JWT was signed
    const decodedId = req.user.id || req.user.userId;

    if (!decodedId) {
      console.error("Token Payload:", req.user); // Logs what is actually inside the token
      return res.status(401).json({ message: "User ID missing from token" });
    }

    const userId = BigInt(decodedId);

    await prisma.user.update({
      where: { id: userId },
      data: { fcm_token: fcm_token },
    });

    res.status(200).json({ message: "Push token updated successfully" });
  } catch (error) {
    console.error("FCM Token Update Error:", error);
    res.status(500).json({ message: "Error updating push token" });
  }
};
