const { PrismaClient } = require("../generated/prisma/client/index.js");
const { PrismaMariaDb } = require("@prisma/adapter-mariadb");
const { dbConfig } = require("../configs/db");

const adapter = new PrismaMariaDb(dbConfig);
const prisma = new PrismaClient({ adapter: adapter });

module.exports = { prisma };
