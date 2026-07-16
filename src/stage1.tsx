import { useState, useEffect } from "react";

// 1. 正しい型の定義（STEPS配列や関数で使えるように設定）
type StepType = 'workOut' | 'rest' | 'stretch';

type Step = {
  name: string;
  duration: number;
  type: StepType;
};

// 2. 配列に型（Step[]）を適用
const STEPS: Step[] = [
  { name: 'JUMPING SQUATS', duration: 3, type: 'workOut' },
  { name: 'REST', duration: 2, type: 'rest' },
  { name: 'JUMPING ', duration: 3, type: 'workOut' },
  { name: 'REST', duration: 2, type: 'rest' },
  { name: 'STRETCH', duration: 2, type: 'stretch' }
];

export default function Countdown() {
  const [remaining, setRemaining] = useState(STEPS[0].duration);
  const [idx, setIdx] = useState(0);
  const [isActive, setIsActive] = useState(false);

  useEffect(() => {
    if (!isActive) return;

    const id = setInterval(() => {
      setRemaining(prev => prev - 1);
    }, 1000);

    return () => clearInterval(id);
  }, [isActive]);

  useEffect(() => {
    if (remaining === 0 && isActive) {
      const next = idx + 1;
      if (next < STEPS.length) {
        setIdx(next);
        setRemaining(STEPS[next].duration);
      } else {
        setIsActive(false);
        setRemaining(STEPS[0].duration);
        setIdx(0);
      }
    }
  }, [isActive, idx, remaining]);

  return (
    <div className="flex flex-col items-center gap-4">
      <h1 className="text-[#fff] text-4xl font-bold pt-7">{STEPS[idx].name}</h1>
      <h1 className="text-[#fff] text-center text-4xl">{remaining}</h1>
      <button 
        className="bg-[#fff] px-4 py-1 rounded font-bold text-[#eb8657] mx-auto" 
        onClick={() => setIsActive((a) => !a)}
      >
        START/STOP
      </button>
    </div>
  );
}git add .
git commit -m "Fix typescript compilation errors"
git push origin main