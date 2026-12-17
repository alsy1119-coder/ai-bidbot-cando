import type { Qualification, Verdict } from "./schema";

// PRD 5번의 판정 규칙. "불가"를 "확인 필요"보다 먼저 확인한다.
export function judge(
  qualifications: Qualification[],
  qualificationAttachments: string[],
  unreadPages: number[] = [],
): { verdict: Verdict; verdictReason: string } {
  const failed = qualifications.filter((q) => q.status === "미충족");
  if (failed.length > 0) {
    return {
      verdict: "불가",
      verdictReason: `충족하지 못한 자격 조건이 ${failed.length}개 있습니다: ${failed
        .map((q) => q.condition)
        .join(", ")}`,
    };
  }

  if (qualificationAttachments.length > 0) {
    return {
      verdict: "확인 필요",
      verdictReason: "참가 자격이 별도 첨부파일에 있어 확인이 필요합니다.",
    };
  }

  // 읽지 못한 쪽에 다른 자격 조건이 있을 수 있어 "가능"이라고 하지 않는다
  if (unreadPages.length > 0) {
    return {
      verdict: "확인 필요",
      verdictReason: `PDF ${unreadPages.join(", ")}쪽의 글자를 읽지 못해, 그 안에 다른 자격 조건이 있는지 확인이 필요합니다.`,
    };
  }

  if (qualifications.length === 0) {
    return {
      verdict: "확인 필요",
      verdictReason: "공고문에서 참가 자격 조건을 찾지 못했습니다.",
    };
  }

  const unclear = qualifications.filter((q) => q.status === "확인 필요");
  if (unclear.length > 0) {
    return {
      verdict: "확인 필요",
      verdictReason: `확인이 필요한 자격 조건이 ${unclear.length}개 있습니다: ${unclear
        .map((q) => q.condition)
        .join(", ")}`,
    };
  }

  return {
    verdict: "가능",
    verdictReason: `공고문에서 찾은 자격 조건 ${qualifications.length}개를 모두 충족합니다.`,
  };
}
