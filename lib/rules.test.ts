import { describe, expect, it } from "vitest";
import { summarizeDeadline, viewDeadlines } from "./deadline";
import { checkEvidence, maskContacts } from "./evidence";
import { judge } from "./judge";
import { createLimiter, PER_IP, TOTAL } from "./rate-limit";
import type { Extraction, Qualification } from "./schema";

const q = (status: Qualification["status"]): Qualification => ({
  condition: "조건",
  status,
  reason: "",
  evidence: ["근거"],
});

describe("참가 판정", () => {
  it("모두 충족하면 가능", () => {
    expect(judge([q("충족"), q("충족")], []).verdict).toBe("가능");
  });
  it("불가와 확인 필요가 겹치면 불가를 우선한다", () => {
    const items = [q("확인 필요"), q("미충족")];
    expect(judge(items, ["첨부.pdf"]).verdict).toBe("불가");
  });
  it("자격이 첨부파일에 있거나 조건을 못 찾으면 확인 필요", () => {
    expect(judge([q("충족")], ["첨부.pdf"]).verdict).toBe("확인 필요");
    expect(judge([], []).verdict).toBe("확인 필요");
  });
  it("읽지 못한 쪽이 있으면 가능이라고 하지 않고, 불가는 그대로 우선한다", () => {
    const unread = judge([q("충족")], [], [2]);
    expect(unread.verdict).toBe("확인 필요");
    expect(unread.verdictReason).toContain("2쪽");
    expect(judge([q("미충족")], [], [2]).verdict).toBe("불가");
  });
});

describe("마감일", () => {
  const now = new Date("2026-12-17T15:00:00+09:00");
  const view = (date: string | null, time: string | null) =>
    viewDeadlines([{ label: "마감", date, time }], now)[0];

  it("3일 이하는 마감 임박, 4일부터는 진행 중", () => {
    expect(view("2026-12-20", "10:00").status).toBe("마감 임박");
    expect(view("2026-12-21", "10:00").status).toBe("진행 중");
  });
  it("같은 날이라도 시각이 지났으면 마감됨", () => {
    expect(view("2026-12-17", "14:59").status).toBe("마감됨");
    expect(view("2026-12-17", "18:00").status).toBe("마감 임박");
  });
  it("한국 날짜를 기준으로 계산한다", () => {
    // 세계 표준시로는 아직 12월 16일이지만 한국은 12월 17일이다
    const early = new Date("2026-12-17T01:00:00+09:00");
    const [item] = viewDeadlines(
      [{ label: "마감", date: "2026-12-20", time: null }],
      early,
    );
    expect(item.status).toBe("마감 임박");
  });
  it("시각이나 날짜가 없으면 확인 필요를 알린다", () => {
    expect(view("2026-12-28", null).display).toContain("시각 확인 필요");
    expect(view(null, null).status).toBe("확인 필요");
  });
  it("지나지 않은 마감 중 가장 빠른 1개만 강조한다", () => {
    const items = viewDeadlines(
      [
        { label: "투찰", date: "2026-12-28", time: "10:00" },
        { label: "등록", date: "2026-12-18", time: "18:00" },
        { label: "질의", date: "2026-12-15", time: "17:00" },
      ],
      now,
    );
    expect(items.filter((i) => i.isNearest).map((i) => i.label)).toEqual([
      "등록",
    ]);
    expect(summarizeDeadline(items)).toBe("2026-12-18 18:00 (등록)");
    expect(summarizeDeadline([view("2026-12-15", null)])).toBe("마감됨");
  });
});

describe("근거 대조와 개인정보 가리기", () => {
  const notice = "본점 소재지가 경기도인\n업체여야 합니다. 제안서 1부 (필수)";

  it("공고문에 없는 근거는 확인 필요로 바꾸고 서류는 따로 알린다", () => {
    const result = checkEvidence(
      {
        qualifications: [
          { ...q("충족"), evidence: ["본점 소재지가 경기도인 업체여야 합니다."] },
          { ...q("미충족"), evidence: ["지어낸 문장입니다."] },
        ],
        documents: [
          { name: "제안서", required: "필수", timing: "입찰 시", evidence: "제안서 1부 (필수)" },
          { name: "없는 서류", required: "필수", timing: "입찰 시", evidence: "없는 서류 1부" },
        ],
      } as Extraction,
      notice,
    );
    expect(result.qualifications.map((i) => i.status)).toEqual([
      "충족",
      "확인 필요",
    ]);
    expect(result.documents.map((d) => d.name)).toEqual(["제안서"]);
    expect(result.unverifiedDocuments).toEqual(["없는 서류"]);
  });

  it("이름과 연락처만 가리고 공고번호와 금액은 남긴다", () => {
    const masked = maskContacts(
      "담당자 김가상(전화 031-000-0000, a@b.co.kr), 공고번호 20261204567, 45,000,000원",
      ["김가상"],
    );
    expect(masked).not.toMatch(/김가상|031-000-0000|a@b/);
    expect(masked).toContain("20261204567");
    expect(masked).toContain("45,000,000원");
  });
});

describe("AI 호출 횟수 제한", () => {
  it("같은 주소는 정한 횟수까지만 허용하고, 시간이 지나면 다시 허용한다", () => {
    const takeTurn = createLimiter();
    for (let i = 0; i < PER_IP.count; i++) expect(takeTurn("a", 0)).toBe(0);
    expect(takeTurn("a", 0)).toBe(PER_IP.windowMs);
    expect(takeTurn("b", 0)).toBe(0);
    expect(takeTurn("a", PER_IP.windowMs)).toBe(0);
  });
  it("주소를 계속 바꿔도 전체 횟수에서 막힌다", () => {
    const takeTurn = createLimiter();
    for (let i = 0; i < TOTAL.count; i++) expect(takeTurn(`ip${i}`, 0)).toBe(0);
    expect(takeTurn("새 주소", 0)).toBe(TOTAL.windowMs);
  });
});
