// File: src/controllers/driverController.js | Version: v1.2 | Phase: 4
// Description: Handles driver-specific database operations like status toggling.

const prisma = require("../config/prisma");

exports.updateStatus = async (req, res) => {
  console.log("\n=== 🚦 PUT /api/drivers/status HIT ===");
  console.log("Decoded Token Payload:", req.user); // Let's see exactly what is inside!

  try {
    // Look for either 'id' or 'userId' depending on how the Phase 2 login was written
    const rawId = req.user.id || req.user.userId;

    if (!rawId) {
      console.error("❌ Token payload is missing the user ID!");
      return res.status(400).json({ message: "Invalid token payload." });
    }

    // Convert the string ID back into a Prisma BigInt
    const userId = BigInt(rawId);

    console.log(`Attempting to upsert driver profile for user_id: ${userId}`);

    const driver = await prisma.driver.upsert({
      where: { user_id: userId },
      update: { is_online: req.body.is_online },
      create: {
        user_id: userId,
        is_online: req.body.is_online,
        approval_status: "APPROVED",
        license_number: "PENDING-TEST",
      },
    });

    console.log(
      `✅ Upsert successful! Driver is now ${driver.is_online ? "ONLINE" : "OFFLINE"}.`,
    );

    res.status(200).json({
      message: "Driver status updated successfully",
      is_online: driver.is_online,
    });
  } catch (error) {
    console.error("❌ Update Status Error:", error.message);
    res.status(500).json({ message: "Server error updating status" });
  }
};
