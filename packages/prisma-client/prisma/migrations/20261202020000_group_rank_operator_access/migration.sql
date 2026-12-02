CREATE TABLE "GroupRankOperator" (
  "appId" TEXT NOT NULL,
  "githubId" TEXT NOT NULL,
  "role" TEXT NOT NULL CHECK ("role" IN ('viewer', 'reviewer', 'admin', 'disabled')),
  PRIMARY KEY ("appId", "githubId")
);

CREATE TABLE "GroupRankOperatorSession" (
  "tokenHash" TEXT PRIMARY KEY,
  "appId" TEXT NOT NULL,
  "githubId" TEXT NOT NULL,
  "expiresAt" TIMESTAMPTZ(3) NOT NULL
);
CREATE INDEX "GroupRankOperatorSession_appId_expiresAt_idx" ON "GroupRankOperatorSession" ("appId", "expiresAt");

CREATE TABLE "GroupRankReviewAudit" (
  "id" TEXT PRIMARY KEY,
  "appId" TEXT NOT NULL,
  "actorId" TEXT NOT NULL,
  "action" TEXT NOT NULL,
  "targetId" TEXT NOT NULL,
  "details" JSONB NOT NULL,
  "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX "GroupRankReviewAudit_appId_createdAt_idx" ON "GroupRankReviewAudit" ("appId", "createdAt");
