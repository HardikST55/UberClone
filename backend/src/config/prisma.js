// File: src/config/prisma.js | Version: v1.1 | Phase: 2
// Description: Instantiates and exports a single Prisma Client instance using the Prisma 7 Postgres Adapter.

const { PrismaClient } = require('@prisma/client');
const { Pool } = require('pg');
const { PrismaPg } = require('@prisma/adapter-pg');

// Initialize the standard Postgres connection pool using your Neon URL
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

// Wrap the pool in Prisma's adapter
const adapter = new PrismaPg(pool);

// Pass the adapter into the PrismaClient constructor
const prisma = new PrismaClient({ adapter });

module.exports = prisma;