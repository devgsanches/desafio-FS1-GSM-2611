-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "email" VARCHAR(255) NOT NULL,
    "password" VARCHAR(255) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "courts" (
    "id" TEXT NOT NULL,
    "acronym" VARCHAR(10) NOT NULL,
    "name" VARCHAR(255) NOT NULL,

    CONSTRAINT "courts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cases" (
    "id" TEXT NOT NULL,
    "number" VARCHAR(20) NOT NULL,
    "formatted_number" VARCHAR(30) NOT NULL,
    "class" VARCHAR(255) NOT NULL,
    "court_id" TEXT NOT NULL,

    CONSTRAINT "cases_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "communications" (
    "id" BIGINT NOT NULL,
    "case_id" TEXT NOT NULL,
    "judicial_body" VARCHAR(255) NOT NULL,
    "availability_date" DATE NOT NULL,
    "type" VARCHAR(50) NOT NULL,
    "text" TEXT NOT NULL,
    "became_final" BOOLEAN NOT NULL DEFAULT false,
    "recipients" JSONB NOT NULL,
    "lawyer" JSONB,

    CONSTRAINT "communications_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "courts_acronym_key" ON "courts"("acronym");

-- CreateIndex
CREATE UNIQUE INDEX "cases_number_key" ON "cases"("number");

-- CreateIndex
CREATE INDEX "cases_court_id_idx" ON "cases"("court_id");

-- CreateIndex
CREATE INDEX "communications_availability_date_idx" ON "communications"("availability_date" DESC);

-- CreateIndex
CREATE INDEX "communications_case_id_idx" ON "communications"("case_id");

-- AddForeignKey
ALTER TABLE "cases" ADD CONSTRAINT "cases_court_id_fkey" FOREIGN KEY ("court_id") REFERENCES "courts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "communications" ADD CONSTRAINT "communications_case_id_fkey" FOREIGN KEY ("case_id") REFERENCES "cases"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
