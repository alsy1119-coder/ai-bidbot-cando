import { extractText, getDocumentProxy } from "unpdf";

export const MAX_PDF_BYTES = 4 * 1024 * 1024;
export const MAX_TEXT_LENGTH = 100_000;

// 사용자에게 그대로 보여줄 수 있는 안내 문구를 담은 오류
export class NoticeError extends Error {}

export type NoticeText = { text: string; unreadPages: number[] };

const letterCount = (text: string) => text.replace(/\s/g, "").length;

function checkText(text: string): string {
  if (letterCount(text) === 0) {
    throw new NoticeError("공고문이 비어 있습니다. 공고문을 넣어 주세요.");
  }
  if (text.length > MAX_TEXT_LENGTH) {
    throw new NoticeError(
      `공고문이 너무 깁니다(${text.length.toLocaleString("ko-KR")}자). 10만 자 이하로 줄여, 일정·참가 자격·제출 서류가 있는 부분을 붙여넣어 주세요.`,
    );
  }
  return text;
}

export function readPastedText(text: string): NoticeText {
  return { text: checkText(text), unreadPages: [] };
}

export async function readPdf(file: File): Promise<NoticeText> {
  if (/\.hwpx?$/i.test(file.name)) {
    throw new NoticeError(
      "HWP 파일은 읽을 수 없습니다. 한글에서 내용을 복사해 '내용 붙여넣기'에 넣어 주세요.",
    );
  }
  if (file.size > MAX_PDF_BYTES) {
    throw new NoticeError(
      "PDF가 4MB보다 큽니다. 내용을 복사해 '내용 붙여넣기'에 넣어 주세요.",
    );
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  if (!new TextDecoder("latin1").decode(bytes.slice(0, 1024)).includes("%PDF-")) {
    throw new NoticeError(
      "PDF 파일이 아닙니다. PDF를 올리거나 내용을 붙여넣어 주세요.",
    );
  }

  let pages: string[];
  try {
    const pdf = await getDocumentProxy(bytes, { verbosity: 0 });
    try {
      pages = (await extractText(pdf, { mergePages: false })).text;
    } finally {
      await pdf.loadingTask.destroy();
    }
  } catch {
    throw new NoticeError(
      "PDF를 열 수 없습니다. 암호가 걸려 있거나 손상된 파일일 수 있으니, 내용을 복사해 붙여넣어 주세요.",
    );
  }

  const unreadPages = pages.flatMap((page, i) =>
    letterCount(page) < 10 ? [i + 1] : [],
  );
  // 절반 이상에서 글자가 나오지 않으면 스캔본으로 본다
  if (unreadPages.length * 2 >= pages.length) {
    throw new NoticeError(
      "스캔한 이미지로 된 PDF라서 글자를 읽을 수 없습니다. 공고문 내용을 '내용 붙여넣기'에 넣어 주세요.",
    );
  }
  return { text: checkText(pages.join("\n")), unreadPages };
}
