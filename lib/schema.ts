import { z } from "zod";

// 회사 조건: 사용자가 화면에 직접 입력하는 값
export const companySchema = z.object({
  industry: z.string().max(500),
  region: z.string().max(500),
  records: z
    .array(
      z.object({
        name: z.string().max(500),
        amount: z.string().max(100),
        completedAt: z.string().max(20),
      }),
    )
    .max(50),
  certifications: z.string().max(1000),
});

export type CompanyProfile = z.infer<typeof companySchema>;
export type CompanyRecord = CompanyProfile["records"][number];

// AI가 공고문에서 찾아낸 내용의 형식 (최종 판정과 날짜 계산은 앱이 한다)
export const extractionSchema = z.object({
  isNotice: z.boolean().describe("입찰 공고문이면 true"),
  noticeNumber: z.string().nullable(),
  title: z.string().nullable(),
  agency: z.string().nullable(),
  budget: z.string().nullable(),
  qualificationSummary: z.string().nullable(),
  qualifications: z.array(
    z.object({
      condition: z.string(),
      status: z.enum(["충족", "미충족", "확인 필요"]),
      reason: z.string(),
      evidence: z.array(z.string()).describe("공고문에 적힌 문장 그대로"),
    }),
  ),
  qualificationAttachments: z
    .array(z.string())
    .describe("참가 자격이 적힌 별도 첨부파일 이름"),
  documents: z.array(
    z.object({
      name: z.string(),
      required: z.enum(["필수", "선택", "확인 필요"]),
      timing: z.enum(["입찰 시", "낙찰 후", "시점 확인 필요"]),
      evidence: z.string().describe("공고문에 적힌 문장 그대로"),
    }),
  ),
  documentAttachments: z
    .array(z.string())
    .describe("제출 서류 목록이 적힌 별도 첨부파일 이름"),
  deadlines: z.array(
    z.object({
      label: z.string(),
      date: z
        .string()
        .nullable()
        .describe("YYYY-MM-DD, 날짜를 알 수 없으면 null"),
      time: z.string().nullable().describe("HH:MM, 시각이 없으면 null"),
    }),
  ),
  contactNames: z.array(z.string()).describe("가려야 할 담당자 이름"),
});

export type Extraction = z.infer<typeof extractionSchema>;
export type Qualification = Extraction["qualifications"][number];
export type RequiredDocument = Extraction["documents"][number];

export type Verdict = "가능" | "불가" | "확인 필요";
export type DeadlineStatus = "마감됨" | "마감 임박" | "진행 중" | "확인 필요";

export type DeadlineView = {
  label: string;
  // "2026-12-18 18:00" 또는 "2026-12-18 (시각 확인 필요)"
  display: string;
  status: DeadlineStatus;
  isNearest: boolean;
};

// 화면에 보여줄 최종 결과의 형식
export type ReviewResult = {
  verdict: Verdict;
  verdictReason: string;
  noticeNumber: string;
  summary: {
    title: string;
    agency: string;
    budget: string;
    deadline: string;
    qualification: string;
  };
  qualifications: Qualification[];
  qualificationAttachments: string[];
  deadlines: DeadlineView[];
  documents: RequiredDocument[];
  // 근거 문장을 공고문에서 찾지 못해 목록에서 뺀 서류
  unverifiedDocuments: string[];
  documentAttachments: string[];
  // PDF에서 글자를 읽지 못한 쪽 번호
  unreadPages: number[];
};
