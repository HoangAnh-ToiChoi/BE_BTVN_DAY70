const { PrismaClient } = require("../generated/prisma/client/index.js");
const { PrismaMariaDb } = require("@prisma/adapter-mariadb");
const { dbConfig } = require("../configs/db");

const prisma = new PrismaClient({ adapter: new PrismaMariaDb(dbConfig) });

module.exports = { prisma };
