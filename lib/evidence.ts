import type { Extraction } from "./schema";

// PDF는 줄바꿈 위치가 달라질 수 있어 띄어쓰기를 빼고 비교한다
const compact = (text: string) => text.normalize("NFKC").replace(/\s+/g, "");

export function isInNotice(evidence: string, noticeText: string): boolean {
  const target = compact(evidence);
  return target.length >= 2 && compact(noticeText).includes(target);
}

// AI가 내놓은 근거 문장이 공고문에 실제로 있는지 대조한다
export function checkEvidence(extraction: Extraction, noticeText: string) {
  const qualifications = extraction.qualifications.map((item) => {
    const evidence = item.evidence.filter((e) => isInNotice(e, noticeText));
    return evidence.length > 0
      ? { ...item, evidence }
      : {
          ...item,
          evidence,
          status: "확인 필요" as const,
          reason: "공고문에서 근거 문장을 찾지 못했습니다. 원문을 확인하세요.",
        };
  });

  const documents = extraction.documents.filter((d) =>
    isInNotice(d.evidence, noticeText),
  );
  const unverifiedDocuments = extraction.documents
    .filter((d) => !isInNotice(d.evidence, noticeText))
    .map((d) => d.name);

  return { qualifications, documents, unverifiedDocuments };
}

const PHONE = /(?<![\dA-Za-z-])0\d{1,2}[)\-.\s]{0,2}\d{3,4}[-.\s]?\d{4}(?!\d)/g;
const EMAIL = /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g;

// 담당자 이름과 연락처를 가린다
export function maskContacts(text: string, names: string[]): string {
  const withoutNames = names
    .map((name) => name.trim())
    .filter((name) => name.length >= 2)
    .reduce((result, name) => result.replaceAll(name, "○○○"), text);
  return withoutNames
    .replace(EMAIL, "(이메일 가림)")
    .replace(PHONE, "(연락처 가림)");
}

// 결과 안의 모든 글에 가리기를 적용한다
export function maskAll<T>(value: T, names: string[]): T {
  if (typeof value === "string") return maskContacts(value, names) as T;
  if (Array.isArray(value)) return value.map((v) => maskAll(v, names)) as T;
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([k, v]) => [k, maskAll(v, names)]),
    ) as T;
  }
  return value;
}
