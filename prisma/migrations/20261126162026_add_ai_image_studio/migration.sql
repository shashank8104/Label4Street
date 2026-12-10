-- CreateEnum
CREATE TYPE "AiImageType" AS ENUM ('MALE_MODEL', 'FRONT_VIEW', 'BACK_VIEW', 'DETAIL_CLOSEUP');

-- CreateEnum
CREATE TYPE "AiGenerationStatus" AS ENUM ('PENDING', 'PROCESSING', 'COMPLETED', 'FAILED');

-- CreateEnum
CREATE TYPE "AiApprovalStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

-- CreateTable
CREATE TABLE "AiImageGeneration" (
    "id" SERIAL NOT NULL,
    "productId" INTEGER NOT NULL,
    "imageType" "AiImageType" NOT NULL,
    "style" TEXT NOT NULL,
    "prompt" TEXT NOT NULL,
    "referenceUrls" TEXT[],
    "generatedUrl" TEXT,
    "modelUsed" TEXT NOT NULL,
    "quality" TEXT NOT NULL DEFAULT 'medium',
    "status" "AiGenerationStatus" NOT NULL DEFAULT 'PENDING',
    "approvalStatus" "AiApprovalStatus" NOT NULL DEFAULT 'PENDING',
    "warningMessage" TEXT,
    "errorMessage" TEXT,
    "estimatedCostUsd" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "regenerationCount" INTEGER NOT NULL DEFAULT 0,
    "mediaId" INTEGER,
    "createdByEmail" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AiImageGeneration_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "AiImageGeneration_productId_createdAt_idx" ON "AiImageGeneration"("productId", "createdAt");

-- AddForeignKey
ALTER TABLE "AiImageGeneration" ADD CONSTRAINT "AiImageGeneration_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;
