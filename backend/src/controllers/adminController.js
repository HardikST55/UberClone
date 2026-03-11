// File: src/controllers/adminController.js | Version: v1.0 | Phase: 5
// Description: Secure data fetching for the Admin Dashboard.

const prisma = require("../config/prisma");

// Helper function to safely convert Prisma BigInts to Strings for JSON responses
const serializeBigInt = (data) => {
  return JSON.parse(
    JSON.stringify(data, (key, value) =>
      typeof value === "bigint" ? value.toString() : value,
    ),
  );
};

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
        last_name: true,
        email: true,
        phone: true,
        role: true,
        created_at: true,
      },
      orderBy: { created_at: "desc" },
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
            last_name: true,
            email: true,
            phone: true,
          },
        },
      },
      orderBy: { id: "desc" },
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
        rider: { select: { first_name: true, last_name: true } },
        driver: {
          include: { user: { select: { first_name: true, last_name: true } } },
        },
      },
      orderBy: { requested_at: "desc" },
    });

    res.status(200).json(serializeBigInt(rides));
  } catch (error) {
    res.status(500).json({ message: "Server error fetching rides." });
  }
};
