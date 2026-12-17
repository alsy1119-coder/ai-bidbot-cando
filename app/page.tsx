import { ReviewApp } from "./components/review-app";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <header className="mb-8 sm:mb-10">
        <h1 className="text-2xl font-bold sm:text-3xl">AI 입찰봇 캔두</h1>
        <p className="mt-2 text-slate-700">
          공고문 1건을 넣으면 참가할 수 있는지, 무엇을 언제까지 내야 하는지
          알려드립니다.
        </p>
      </header>
      <ReviewApp />
    </main>
  );
}
