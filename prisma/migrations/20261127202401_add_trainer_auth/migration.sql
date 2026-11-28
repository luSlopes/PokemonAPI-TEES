/*
  Warnings:

  - A unique constraint covering the columns `[username]` on the table `trainers` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `passwordHash` to the `trainers` table without a default value. This is not possible if the table is not empty.
  - Added the required column `username` to the `trainers` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "Role" AS ENUM ('TRAINER', 'GYM_LEADER');

-- AlterTable
ALTER TABLE "trainers" ADD COLUMN     "passwordHash" TEXT NOT NULL,
ADD COLUMN     "role" "Role" NOT NULL DEFAULT 'TRAINER',
ADD COLUMN     "username" TEXT NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "trainers_username_key" ON "trainers"("username");
