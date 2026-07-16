// import { useState,useEffect,useRef } from "react";

//  const STEPS = [
//   { label: '準備', duration: 5 },
//   { label: 'HIIT', duration: 3 },
//   { label: 'REST', duration: 2 },
//   ];

// export default function StepManage(){

//   const [idx,setIdx] = useState(0);
//   const [count,setCount] = useState(STEPS[0].duration);
//   const idxRef = useRef(0);
//   const [isActive,setIsActive] = useState(false);
//   const IntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);


//   useEffect(()=>{
//     if(isActive){
//     IntervalRef.current = setInterval(() => {
//       setCount(t => {
//          console.log('t:', t, 'idx:', idxRef.current);
//         if(t > 1) return t - 1;

//         const next = idxRef.current + 1;
//         console.log('next:', next);
//         if(next >= STEPS.length){clearInterval(IntervalRef.current!); return 0;}

//         idxRef.current = next;
//         setIdx(next);
//         return STEPS[next].duration;
//       })
//    }, 1000);
//    return ()=>{
//     clearInterval(IntervalRef.current!)
//    } 
// }
// },[isActive])

// const reset = ()=>{
//   idxRef.current = 0;
//   setIdx(0);
//   setCount(STEPS[0].duration);
//   setIsActive(false);
// }
// return(
//   <div>
//     <h1>{count}{STEPS[idx].label}</h1>
//      <button onClick={() => setIsActive((a) => !a)}>
//         {isActive ? "停止" : "スタート"}
//       </button>
//       <button onClick={() => reset()}>
//         リセット
//       </button>
//   </div>
// )

//   }
   


import { useState, useEffect, useRef } from "react";

const STEPS = [
  { label: '準備', duration: 5 },
  { label: 'HIIT', duration: 3 },
  { label: 'REST', duration: 2 },
];

export default function StepManage() {
  const [idx, setIdx] = useState(0);
  const [count, setCount] = useState(STEPS[0].duration);
  const [isActive, setIsActive] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  //useEffectを２つに分ける
  // 1. タイマーカウントダウンのための useEffect
  useEffect(() => {
    if (isActive) {
      intervalRef.current = setInterval(() => {
        setCount((prev) => prev - 1);
      }, 1000);
    }

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isActive]);

  // 2. カウントが 0 になった時のステップ切り替えのための useEffect
  useEffect(() => {
    if (count === 0) {
      const nextIdx = idx + 1;

      if (nextIdx < STEPS.length) {
        // 次のステップがある場合
        setIdx(nextIdx);
        setCount(STEPS[nextIdx].duration);
      } else {
        // すべてのステップが終了した場合
        setIsActive(false);
        if (intervalRef.current) clearInterval(intervalRef.current);
        //↑truthy,falsyという概念

      }
    }
  }, [count, idx]);

  // リセット処理
  const reset = () => {
    setIsActive(false);
    if (intervalRef.current) clearInterval(intervalRef.current);
    setIdx(0);
    setCount(STEPS[0].duration);
  };

  return (
    <div>
      <h1>{count}s [{STEPS[idx].label}]</h1>
      <button onClick={() => setIsActive((a) => !a)}>
        {isActive ? "停止" : "スタート"}
      </button>
      <button onClick={reset}>
        リセット
      </button>
    </div>
  );
}