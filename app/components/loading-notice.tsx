import { useEffect, useState } from "react";

// 이 시간이 지나면 앱이 멈춘 것이 아니라고 한 번 더 알려 준다
const SLOW_SECONDS = 20;

export function LoadingNotice({ limitSeconds }: { limitSeconds: number }) {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    const startedAt = Date.now();
    const timer = setInterval(
      () => setSeconds(Math.floor((Date.now() - startedAt) / 1000)),
      250,
    );
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="flex items-start gap-4 rounded-md bg-blue-50 p-4 text-blue-950">
      <span
        aria-hidden="true"
        className="mt-0.5 size-6 shrink-0 animate-spin rounded-full border-3 border-blue-200 border-t-blue-800 motion-reduce:animate-none"
      />
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-4">
          <p role="status" className="font-semibold">
            {seconds < SLOW_SECONDS
              ? "공고문을 읽고 있습니다"
              : "아직 읽고 있습니다. 조금만 더 기다려 주세요"}
          </p>
          {/* 화면 낭독기가 1초마다 읽지 않도록 숨긴다 */}
          <p aria-hidden="true" className="shrink-0 text-sm tabular-nums">
            {seconds}초 지남
          </p>
        </div>
        <p className="mt-1 text-sm">
          공고가 길수록 오래 걸립니다. {limitSeconds}초가 지나면 자동으로 멈추고,
          입력한 내용은 그대로 남습니다.
        </p>
      </div>
    </div>
  );
}
