import type { ReviewResult } from "./schema";

// 화면 모양을 확인하기 위한 예시 결과. AI를 연결하는 작업 6에서 실제 결과로 바꾼다.
export const exampleResult: ReviewResult = {
  verdict: "가능",
  verdictReason: "공고문에서 찾은 자격 조건 4개를 모두 충족합니다.",
  noticeNumber: "가상시 공고 제2026-0001호",
  summary: {
    title: "2026년 가상시청 사무용 책상 및 의자 구매",
    agency: "가상시청",
    budget: "45,000,000원 (부가가치세 포함)",
    deadline: "2026-12-18 18:00 (입찰 참가 등록 마감)",
    qualification:
      "경기도에 본점을 둔 사무용 가구 판매 업체로, 중소기업확인서가 필요합니다. 최근 5년 이내 3천만원 이상 납품 실적도 1건 이상 있어야 합니다.",
  },
  qualifications: [
    {
      condition: "사무용 가구 판매 업체",
      status: "충족",
      reason: "회사 업종에 사무용 가구 판매가 있습니다.",
      evidence: ["사무용 가구를 판매하는 업체여야 합니다."],
    },
    {
      condition: "본점 소재지가 경기도",
      status: "충족",
      reason: "회사 지역이 경기도 성남시입니다.",
      evidence: ["본점 소재지가 경기도인 업체여야 합니다."],
    },
    {
      condition: "최근 5년 이내 3천만원 이상 납품 실적 1건",
      status: "충족",
      reason: "2025-03-20에 완료한 5천만원 납품 실적이 있습니다.",
      evidence: [
        "최근 5년 이내에 단일 계약 금액 3천만원 이상의 사무용 가구 납품 실적이 1건 이상 있어야 합니다.",
      ],
    },
    {
      condition: "중소기업확인서 보유",
      status: "충족",
      reason: "보유 인증에 중소기업확인서가 있습니다.",
      evidence: ["중소기업확인서를 보유한 업체여야 합니다."],
    },
  ],
  qualificationAttachments: [],
  deadlines: [
    {
      label: "질의 접수 마감",
      display: "2026-12-15 17:00",
      status: "마감됨",
      isNearest: false,
    },
    {
      label: "입찰 참가 등록 마감",
      display: "2026-12-18 18:00",
      status: "마감 임박",
      isNearest: true,
    },
    {
      label: "투찰 마감",
      display: "2026-12-28 10:00",
      status: "진행 중",
      isNearest: false,
    },
  ],
  documents: [
    {
      name: "입찰참가신청서",
      required: "필수",
      timing: "입찰 시",
      evidence: "입찰참가신청서 1부 (필수)",
    },
    {
      name: "중소기업확인서",
      required: "필수",
      timing: "입찰 시",
      evidence: "중소기업확인서 1부 (필수)",
    },
    {
      name: "납품실적증명서",
      required: "필수",
      timing: "입찰 시",
      evidence: "납품실적증명서 1부 (필수)",
    },
    {
      name: "제품 카탈로그",
      required: "선택",
      timing: "입찰 시",
      evidence: "제품 카탈로그 1부 (선택)",
    },
    {
      name: "계약보증서",
      required: "필수",
      timing: "낙찰 후",
      evidence: "계약보증서 1부 (필수)",
    },
  ],
  unverifiedDocuments: ["국세 및 지방세 납세증명서"],
  documentAttachments: [],
  unreadPages: [],
};
