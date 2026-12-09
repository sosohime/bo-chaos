ALTER TABLE "GroupRankBoard"
  ADD COLUMN "moderationHiddenAt" TIMESTAMPTZ(3),
  ADD CONSTRAINT "GroupRankBoard_moderation_hidden_check"
    CHECK ("moderationHiddenAt" IS NULL OR ("deletedAt" IS NOT NULL AND "deletedAt" = "moderationHiddenAt"));

ALTER TABLE "GroupRankReport"
  ADD COLUMN "reviewDecision" TEXT,
  ADD COLUMN "reviewedAt" TIMESTAMPTZ(3),
  ADD CONSTRAINT "GroupRankReport_review_check"
    CHECK (("reviewDecision" IS NULL AND "reviewedAt" IS NULL) OR
      ("reviewDecision" IS NOT NULL AND "reviewDecision" IN ('kept', 'hidden') AND "reviewedAt" IS NOT NULL));

CREATE INDEX "GroupRankReport_reviewDecision_createdAt_id_idx"
  ON "GroupRankReport" ("reviewDecision", "createdAt", "id");
