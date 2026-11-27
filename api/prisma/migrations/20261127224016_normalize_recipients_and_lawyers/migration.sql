-- CreateEnum
CREATE TYPE "Pole" AS ENUM ('ACTIVE', 'PASSIVE');

-- DropIndex
DROP INDEX "communications_availability_date_idx";

-- AlterTable
ALTER TABLE "cases" ALTER COLUMN "number" SET DATA TYPE CHAR(20);

-- AlterTable
ALTER TABLE "communications" DROP COLUMN "lawyer",
DROP COLUMN "recipients";

-- CreateTable
CREATE TABLE "recipients" (
    "id" TEXT NOT NULL,
    "communication_id" BIGINT NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "pole" "Pole" NOT NULL,

    CONSTRAINT "recipients_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "lawyers" (
    "id" TEXT NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "oab_number" VARCHAR(20) NOT NULL,
    "oab_state" CHAR(2) NOT NULL,

    CONSTRAINT "lawyers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "communication_lawyers" (
    "communication_id" BIGINT NOT NULL,
    "lawyer_id" TEXT NOT NULL,

    CONSTRAINT "communication_lawyers_pkey" PRIMARY KEY ("communication_id","lawyer_id")
);

-- CreateIndex
CREATE INDEX "recipients_communication_id_idx" ON "recipients"("communication_id");

-- CreateIndex
CREATE UNIQUE INDEX "lawyers_oab_number_oab_state_key" ON "lawyers"("oab_number", "oab_state");

-- CreateIndex
CREATE INDEX "communication_lawyers_lawyer_id_idx" ON "communication_lawyers"("lawyer_id");

-- CreateIndex
CREATE INDEX "communications_availability_date_id_idx" ON "communications"("availability_date" DESC, "id" DESC);

-- AddForeignKey
ALTER TABLE "recipients" ADD CONSTRAINT "recipients_communication_id_fkey" FOREIGN KEY ("communication_id") REFERENCES "communications"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "communication_lawyers" ADD CONSTRAINT "communication_lawyers_communication_id_fkey" FOREIGN KEY ("communication_id") REFERENCES "communications"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "communication_lawyers" ADD CONSTRAINT "communication_lawyers_lawyer_id_fkey" FOREIGN KEY ("lawyer_id") REFERENCES "lawyers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
