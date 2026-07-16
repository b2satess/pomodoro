import { useState,useEffect } from "react";

export default function Countdown(){

  const [count,setCount] = useState(0);
  const [isActive,setIsActive] = useState(false);

  useEffect(()=>{
    if(!isActive) return;

    const id = setInterval(() => {
      setCount((t)=> t + 1);
    }, 1000);

    return ()=> {clearInterval(id)}

  },[isActive])

 const handleReset = () =>{
      setIsActive(false);
      setCount(0);
    }

  return(
       <div>
      <p>{count}sec</p>
      <button onClick={() => setIsActive((a) => !a)}>
        {isActive ? "停止" : "スタート"}
      </button>
      <button onClick={handleReset}>リセット</button>
    </div>





// onClick={() => setIsActive((a) => !a)} の意味：

// クリックされたら isActive を反転する
// true → false、false → true

// {isActive ? "停止" : "スタート"} の意味：

// isActive が true なら「停止」と表示
// false なら「スタート」と表示

// 三項演算子（?:）です。if/else の短縮版。
  );
}














// import { useState, useEffect} from "react";

// export default function Stopwatch() {
//   const [time, setTime] = useState(0);
//   const [isActive, setIsActive] = useState(false);

//   useEffect(() => {
//     if (!isActive) return;

//     const id = setInterval(() => {
//       setTime((t) => t + 1);
//     }, 1000);

//     return () => clearInterval(id);
//   }, [isActive]);

//   const handleReset = () => {
//     setIsActive(false);
//     setTime(0);
//   };

//   return (
//     <div>
//       <p>{time}秒</p>
//       <button onClick={() => setIsActive((a) => !a)}>
//         {isActive ? "停止" : "スタート"}
//       </button>
//       <button onClick={handleReset}>リセット</button>
//     </div>
//   );
// }