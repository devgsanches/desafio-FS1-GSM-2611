-- AlterTable
ALTER TABLE "communications" ADD COLUMN     "medium" CHAR(1) NOT NULL,
ADD COLUMN     "medium_name" VARCHAR(100) NOT NULL;
