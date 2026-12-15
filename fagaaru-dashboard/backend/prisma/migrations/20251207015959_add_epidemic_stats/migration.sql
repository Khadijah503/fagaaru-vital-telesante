-- CreateTable
CREATE TABLE "EpidemicStats" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "disease" TEXT NOT NULL,
    "totalCases" INTEGER NOT NULL,
    "activeCases" INTEGER NOT NULL,
    "recovered" INTEGER NOT NULL,
    "deaths" INTEGER NOT NULL,
    "severity" TEXT NOT NULL,
    "trend" TEXT NOT NULL,
    "lastUpdated" DATETIME NOT NULL,
    "regionalDistribution" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "EpidemicStats_disease_key" ON "EpidemicStats"("disease");
