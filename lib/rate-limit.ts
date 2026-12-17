const MINUTE = 60_000;

export const PER_IP = { count: 10, windowMs: 10 * MINUTE };
export const TOTAL = { count: 30, windowMs: 60 * MINUTE };

// 유료 AI 호출 횟수를 서버 메모리에서 센다. 서버가 여러 대로 늘면 서버마다 따로 세므로,
// 배포 후에는 Vercel 방화벽 규칙과 OpenAI 월 한도를 함께 쓴다.
export function createLimiter() {
  // 허용한 호출만 적으므로 TOTAL.count개를 넘지 않는다
  let calls: { ip: string; at: number }[] = [];

  // 호출해도 되면 0, 아니면 기다려야 하는 시간(밀리초)을 돌려준다
  return function takeTurn(ip: string, now: number): number {
    calls = calls.filter((c) => now - c.at < TOTAL.windowMs);
    const mine = calls.filter(
      (c) => c.ip === ip && now - c.at < PER_IP.windowMs,
    );

    const waits = [0];
    if (calls.length >= TOTAL.count) {
      waits.push(calls[0].at + TOTAL.windowMs - now);
    }
    if (mine.length >= PER_IP.count) {
      waits.push(mine[0].at + PER_IP.windowMs - now);
    }

    const wait = Math.max(...waits);
    if (wait === 0) calls.push({ ip, at: now });
    return wait;
  };
}
