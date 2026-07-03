const { PrismaClient } = require('@prisma/client');

// Sin configuraciones raras adentro, Prisma 7 ya sabe qué hacer
const prisma = new PrismaClient();

module.exports = prisma;