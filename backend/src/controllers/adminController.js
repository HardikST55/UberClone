// File: src/controllers/adminController.js | Version: v1.4 | Phase: 6
// Description: Secure data fetching and mutations (CRUD) with Middle Name support.

const prisma = require("../config/prisma");
const bcrypt = require("bcryptjs");

// Helper function to safely convert Prisma BigInts to Strings for JSON responses
const serializeBigInt = (data) => {
  return JSON.parse(
    JSON.stringify(data, (key, value) =>
      typeof value === "bigint" ? value.toString() : value,
    ),
  );
};

// --- READ OPERATIONS ---
// @route   GET /api/admin/stats
// @desc    Get top-level metrics for the dashboard overview
exports.getDashboardStats = async (req, res) => {
  try {
    if (req.user.role.toUpperCase() !== "ADMIN") {
      return res.status(403).json({ message: "Access Denied: Admins Only." });
    }

    const totalUsers = await prisma.user.count({ where: { role: "RIDER" } });
    const totalDrivers = await prisma.user.count({ where: { role: "DRIVER" } });
    const totalRides = await prisma.ride.count();

    // Calculate MVP Revenue (Sum of all completed rides)
    const completedRides = await prisma.ride.findMany({
      where: { status: "COMPLETED" },
    });
    const revenue = completedRides.reduce(
      (sum, ride) => sum + parseFloat(ride.fare_amount || 0),
      0,
    );

    res.status(200).json({
      totalUsers,
      totalDrivers,
      totalRides,
      revenue: revenue.toFixed(2),
    });
  } catch (error) {
    console.error("Admin Stats Error:", error);
    res.status(500).json({ message: "Server error fetching stats." });
  }
};

// @route   GET /api/admin/users
exports.getAllUsers = async (req, res) => {
  try {
    if (req.user.role.toUpperCase() !== "ADMIN")
      return res.status(403).json({ message: "Forbidden" });

    const users = await prisma.user.findMany({
      select: {
        id: true,
        first_name: true,
        middle_name: true,
        last_name: true,
        email: true,
        phone: true,
        role: true,
        created_at: true,
      },
      orderBy: { id: "asc" },
    });

    res.status(200).json(serializeBigInt(users));
  } catch (error) {
    res.status(500).json({ message: "Server error fetching users." });
  }
};

// @route   GET /api/admin/drivers
exports.getAllDrivers = async (req, res) => {
  try {
    if (req.user.role.toUpperCase() !== "ADMIN")
      return res.status(403).json({ message: "Forbidden" });

    const drivers = await prisma.driver.findMany({
      include: {
        user: {
          select: {
            first_name: true,
            middle_name: true,
            last_name: true,
            email: true,
            phone: true,
          },
        },
      },
      orderBy: { id: "asc" },
    });

    res.status(200).json(serializeBigInt(drivers));
  } catch (error) {
    res.status(500).json({ message: "Server error fetching drivers." });
  }
};

// @route   GET /api/admin/rides
exports.getAllRides = async (req, res) => {
  try {
    if (req.user.role.toUpperCase() !== "ADMIN")
      return res.status(403).json({ message: "Forbidden" });

    const rides = await prisma.ride.findMany({
      include: {
        rider: {
          select: { first_name: true, middle_name: true, last_name: true },
        },
        driver: {
          include: {
            user: {
              select: { first_name: true, middle_name: true, last_name: true },
            },
          },
        },
      },
      orderBy: { id: "asc" },
    });

    res.status(200).json(serializeBigInt(rides));
  } catch (error) {
    res.status(500).json({ message: "Server error fetching rides." });
  }
};

// --- WRITE OPERATIONS (NEW: CREATE) ---
exports.createUser = async (req, res) => {
  try {
    if (req.user.role.toUpperCase() !== "ADMIN")
      return res.status(403).json({ message: "Forbidden" });

    const { first_name, middle_name, last_name, email, phone, role, password } =
      req.body;

    if (!first_name || !last_name || !email || !phone || !password) {
      return res
        .status(400)
        .json({ message: "All required fields must be filled." });
    }

    // Check if user already exists
    const existingUser = await prisma.user.findFirst({
      where: { OR: [{ email }, { phone }] },
    });
    if (existingUser)
      return res
        .status(400)
        .json({ message: "Email or phone already in use." });

    // Hash password and create user
    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(password, salt);

    const newUser = await prisma.user.create({
      data: {
        first_name,
        middle_name,
        last_name,
        email,
        phone,
        role,
        password_hash,
        is_active: true,
        is_verified: true,
      },
    });

    // CRITICAL: If admin creates a Driver, scaffold their driver profile immediately!
    if (newUser.role === "DRIVER") {
      await prisma.driver.create({
        data: {
          user_id: newUser.id,
          license_number: `PENDING-${newUser.id}`,
          approval_status: "APPROVED",
        },
      });
    }

    res.status(201).json(serializeBigInt(newUser));
  } catch (error) {
    console.error("Create User Error:", error);
    res.status(500).json({ message: "Server error creating user." });
  }
};

// @route   PUT /api/admin/users/:id
// @desc    Update user details
exports.updateUser = async (req, res) => {
  try {
    if (req.user.role.toUpperCase() !== "ADMIN")
      return res.status(403).json({ message: "Forbidden" });

    const userId = BigInt(req.params.id);
    const { first_name, middle_name, last_name, email, phone, role } = req.body;

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: { first_name, middle_name, last_name, email, phone, role },
    });

    res.status(200).json(serializeBigInt(updatedUser));
  } catch (error) {
    console.error("Update User Error:", error);
    res.status(500).json({ message: "Server error updating user." });
  }
};

// @route   DELETE /api/admin/users/:id
// @desc    Delete a user completely
exports.deleteUser = async (req, res) => {
  try {
    if (req.user.role.toUpperCase() !== "ADMIN")
      return res.status(403).json({ message: "Forbidden" });

    const userId = BigInt(req.params.id);
    await prisma.user.delete({ where: { id: userId } });

    res.status(200).json({ message: "User deleted successfully" });
  } catch (error) {
    console.error("Delete User Error:", error);
    res.status(500).json({
      message:
        "Server error deleting user. They may have active foreign key relations.",
    });
  }
};

// @route   DELETE /api/admin/rides/:id
// @desc    Delete a ride record
exports.deleteRide = async (req, res) => {
  try {
    if (req.user.role.toUpperCase() !== "ADMIN")
      return res.status(403).json({ message: "Forbidden" });

    const rideId = BigInt(req.params.id);
    await prisma.ride.delete({ where: { id: rideId } });

    res.status(200).json({ message: "Ride deleted successfully" });
  } catch (error) {
    console.error("Delete Ride Error:", error);
    res.status(500).json({ message: "Server error deleting ride." });
  }
};
