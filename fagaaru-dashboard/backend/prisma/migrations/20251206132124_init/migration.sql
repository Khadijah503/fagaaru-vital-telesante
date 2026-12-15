-- CreateTable
CREATE TABLE "EpidemicAlert" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "disease" TEXT NOT NULL,
    "region" TEXT NOT NULL,
    "caseCount" INTEGER NOT NULL,
    "severity" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'active',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "HealthMetric" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "date" DATETIME NOT NULL,
    "region" TEXT NOT NULL,
    "avgTemperature" REAL NOT NULL,
    "avgHeartRate" REAL NOT NULL,
    "avgSpo2" REAL NOT NULL,
    "feverCount" INTEGER NOT NULL,
    "activeDevices" INTEGER NOT NULL,
    "consultations" INTEGER NOT NULL
);

-- CreateTable
CREATE TABLE "PreventionContent" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "disease" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "symptoms" TEXT NOT NULL,
    "transmissionModes" TEXT NOT NULL,
    "preventionTips" TEXT NOT NULL,
    "imageUrl" TEXT,
    "targetRegions" TEXT,
    "priority" TEXT NOT NULL DEFAULT 'normal',
    "published" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
