import type { GroupRankDefinition } from "@mono/types";

export function formatSubmittedAt(iso: string) {
  const date = new Date(new Date(iso).getTime() + 8 * 60 * 60 * 1000);
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())} ${pad(date.getUTCHours())}:${pad(date.getUTCMinutes())}`;
}

export function formatRules(definition: Pick<GroupRankDefinition, "entryMode" | "aggregate" | "direction" | "period">) {
  const single = definition.entryMode === "single";
  const periodLabel =
    definition.period === "month" ? "每月重新开始" : "长期记录";
  return [
    single ? "每人一笔" : "允许多笔",
    !single &&
      (definition.aggregate === "sum"
        ? "累计"
        : definition.aggregate === "latest"
          ? "取最新"
          : "取最高"),
    definition.direction === "asc" ? "低分在前" : "高分在前",
    periodLabel,
  ]
    .filter(Boolean)
    .join(" · ");
}
