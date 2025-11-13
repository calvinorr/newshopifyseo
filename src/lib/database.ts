// Conditional Prisma import - only load if DATABASE_URL is configured
let prisma: any = null;

if (typeof window === 'undefined' && process.env.DATABASE_URL) {
  try {
    const { PrismaClient } = require('@prisma/client');

    if (process.env.NODE_ENV === 'production') {
      prisma = new PrismaClient()
    } else {
      // @ts-ignore
      if (!global.__prisma) {
        // @ts-ignore
        global.__prisma = new PrismaClient({
          log: ['query', 'error'],
        })
      }
      // @ts-ignore
      prisma = global.__prisma
    }
  } catch (error) {
    console.warn('Prisma client not available - database features disabled');
    prisma = null;
  }
}

export { prisma }