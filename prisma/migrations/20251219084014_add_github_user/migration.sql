-- CreateTable
CREATE TABLE "GitHubUser" (
    "id" TEXT NOT NULL,
    "githubId" INTEGER NOT NULL,
    "login" TEXT NOT NULL,
    "name" TEXT,
    "avatarUrl" TEXT,
    "email" TEXT,
    "bio" TEXT,
    "publicRepos" INTEGER NOT NULL DEFAULT 0,
    "followers" INTEGER NOT NULL DEFAULT 0,
    "following" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "GitHubUser_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "GitHubUser_githubId_key" ON "GitHubUser"("githubId");

-- CreateIndex
CREATE UNIQUE INDEX "GitHubUser_login_key" ON "GitHubUser"("login");

-- CreateIndex
CREATE INDEX "GitHubUser_createdAt_idx" ON "GitHubUser"("createdAt");
