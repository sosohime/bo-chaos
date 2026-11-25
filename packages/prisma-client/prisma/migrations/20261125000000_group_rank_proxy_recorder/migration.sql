ALTER TABLE "GroupRankProxyEntry" ADD COLUMN "recordedById" TEXT;

ALTER TABLE "GroupRankProxyEntry" ADD CONSTRAINT "GroupRankProxyEntry_recordedById_fkey"
    FOREIGN KEY ("recordedById") REFERENCES "GroupRankUser"("id")
    ON DELETE RESTRICT ON UPDATE CASCADE;
