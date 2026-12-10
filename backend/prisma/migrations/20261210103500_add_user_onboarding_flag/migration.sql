-- AlterTable
ALTER TABLE "User" ADD COLUMN "onboardingCompleted" BOOLEAN NOT NULL DEFAULT false;

-- Backfill existing users so only newly created accounts see the onboarding flow
UPDATE "User" SET "onboardingCompleted" = true;
