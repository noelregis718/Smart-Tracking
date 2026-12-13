import { PrismaClient } from '@prisma/client';

export const prisma = new PrismaClient();

let onboardingColumnReady: Promise<void> | null = null;

/** Ensure User.onboardingCompleted exists in databases where the migration has not run yet. */
export const ensureOnboardingColumn = async (): Promise<void> => {
  if (!onboardingColumnReady) {
    onboardingColumnReady = (async () => {
      const rows = await prisma.$queryRawUnsafe<{ col_exists: number }[]>(
        `SELECT 1 AS col_exists FROM information_schema.columns WHERE table_schema = current_schema() AND table_name = 'User' AND column_name = 'onboardingCompleted' LIMIT 1;`
      );
      if (!rows || rows.length === 0) {
        await prisma.$executeRawUnsafe(
          `ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "onboardingCompleted" BOOLEAN NOT NULL DEFAULT false;`
        );
        await prisma.$executeRawUnsafe(`
          UPDATE "User" u
          SET "onboardingCompleted" = true
          WHERE u."onboardingCompleted" = false
            AND (
              EXISTS (SELECT 1 FROM "Account" a WHERE a."userId" = u."id")
              OR EXISTS (SELECT 1 FROM "Expense" e WHERE e."userId" = u."id")
              OR EXISTS (SELECT 1 FROM "Goal" g WHERE g."userId" = u."id")
              OR EXISTS (SELECT 1 FROM "Income" i WHERE i."userId" = u."id")
              OR EXISTS (SELECT 1 FROM "Budget" b WHERE b."userId" = u."id")
            );
        `);
      }
    })().catch((err) => {
      onboardingColumnReady = null;
      throw err;
    });
  }
  return onboardingColumnReady;
};

export { PrismaClient };
export default prisma;
