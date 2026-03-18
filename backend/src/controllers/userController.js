// File: src/controllers/userController.js | Version: v1.0 | Phase: 6
// Description: Handles user profile fetching and updates.

const prisma = require("../config/prisma");

const serializeBigInt = (data) => JSON.parse(JSON.stringify(data, (key, value) => (typeof value === "bigint" ? value.toString() : value)));

exports.getProfile = async (req, res) => {
  try {
    const userId = BigInt(req.user.userId || req.user.id);
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { first_name: true, middle_name: true, last_name: true, email: true, phone: true }
    });
    if (!user) return res.status(404).json({ message: "User not found" });
    res.status(200).json(serializeBigInt(user));
  } catch (error) { res.status(500).json({ message: "Server error fetching profile." }); }
};

exports.updateProfile = async (req, res) => {
  try {
    const userId = BigInt(req.user.userId || req.user.id);
    const { first_name, middle_name, last_name, email, phone } = req.body;
    
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: { first_name, middle_name, last_name, email, phone },
      select: { first_name: true, middle_name: true, last_name: true, email: true, phone: true }
    });
    res.status(200).json(serializeBigInt(updatedUser));
  } catch (error) { res.status(500).json({ message: "Server error updating profile." }); }
};