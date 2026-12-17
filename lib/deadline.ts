import type { DeadlineView, Extraction } from "./schema";

const DAY = 24 * 60 * 60 * 1000;

// 한국 시간 기준 오늘 날짜 (YYYY-MM-DD)
export function todayInKorea(now: Date): string {
  return new Date(now.getTime() + 9 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10);
}

export function viewDeadlines(
  deadlines: Extraction["deadlines"],
  now: Date,
): DeadlineView[] {
  const today = Date.parse(todayInKorea(now));

  const items = deadlines.map(({ label, date, time }) => {
    const day = /^\d{4}-\d{2}-\d{2}$/.test(date ?? "")
      ? Date.parse(date!)
      : NaN;
    if (Number.isNaN(day)) {
      return {
        label,
        display: "날짜 확인 필요",
        status: "확인 필요" as const,
        at: Infinity,
      };
    }

    const hasTime = /^([01]\d|2[0-3]):[0-5]\d$|^24:00$/.test(time ?? "");
    // 시각이 없으면 그날이 끝날 때까지 남은 것으로 본다
    const at = Date.parse(`${date}T${hasTime ? time : "24:00"}:00+09:00`);
    const daysLeft = (day - today) / DAY;
    const status =
      at <= now.getTime()
        ? ("마감됨" as const)
        : daysLeft <= 3
          ? ("마감 임박" as const)
          : ("진행 중" as const);

    return {
      label,
      display: hasTime ? `${date} ${time}` : `${date} (시각 확인 필요)`,
      status,
      at,
    };
  });

  // 아직 지나지 않은 마감 중 가장 빠른 1개
  const nearest = items
    .filter((i) => i.status !== "마감됨" && i.status !== "확인 필요")
    .sort((a, b) => a.at - b.at)[0];

  return [...items]
    .sort((a, b) => a.at - b.at)
    .map((item) => ({
      label: item.label,
      display: item.display,
      status: item.status,
      isNearest: item === nearest,
    }));
}

export function summarizeDeadline(deadlines: DeadlineView[]): string {
  const nearest = deadlines.find((d) => d.isNearest);
  if (nearest) return `${nearest.display} (${nearest.label})`;
  if (deadlines.length === 0) return "공고문에서 확인할 수 없음";
  return deadlines.every((d) => d.status === "마감됨")
    ? "마감됨"
    : "날짜 확인 필요";
}
