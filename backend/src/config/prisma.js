// File: src/config/prisma.js | Version: v1.0 | Phase: 2
// Description: Instantiates and exports a single Prisma Client instance.

const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

module.exports = prisma;