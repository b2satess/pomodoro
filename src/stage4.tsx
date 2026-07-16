import { useState, useEffect, useRef } from 'react'

const TOTAL = 10
const RADIUS = 80
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

export default function RingTimer() {
  const [remaining, setRemaining] = useState(TOTAL)
  const [isActive, setIsActive] = useState(false)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  // 1. 純粋なカウントダウンだけを担当
  useEffect(() => {
    if (isActive) {
      intervalRef.current = setInterval(() => {
        setRemaining(prev => prev - 1)
      }, 1000)
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
        //タイマーを止める役割。isActive(false)の時実行
    }
  }, [isActive])

  // 2. 残り時間が 0 になった瞬間の副作用（終了処理）を担当
  useEffect(() => {
    if (!isActive || remaining > 0) return

    setIsActive(false)
    if (intervalRef.current) clearInterval(intervalRef.current)
    // 💡 Stage 5 で「音を鳴らす」などを追加するならココ！
  }, [remaining, isActive])

  const progress = remaining / TOTAL
  const dashoffset = CIRCUMFERENCE * (1 - progress)

  const handleReset = () => {
    setIsActive(false)
    if (intervalRef.current) clearInterval(intervalRef.current)
    setRemaining(TOTAL)
  }

  return (
    <div className='flex flex-col justify-center items-center'>
      <svg width="200" height="200" viewBox="0 0 200 200">
        <circle
          cx="100" cy="100" r={RADIUS}
          fill="none"
          stroke="#e5e7eb"
          strokeWidth="12"
        />
        <circle
          cx="100" cy="100" r={RADIUS}
          fill="none"
          stroke="#3b82f6"
          strokeWidth="12"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={dashoffset}
          strokeLinecap="round"
          transform="rotate(-90 100 100)"
          style={{ transition: 'stroke-dashoffset 0.3s ease' }} // 💡 オプション: 動きを滑らかに
        />
        <text x="100" y="108" textAnchor="middle" fontSize="32" fill="#fff" fontWeight="bold">
          {remaining}
        </text>
      </svg>

      <div style={{ marginTop: '10px' }}>
        <button onClick={() => setIsActive(a => !a)}>
          {isActive ? '停止' : 'スタート'}
        </button>
        <button onClick={handleReset} style={{ marginLeft: '8px' }}>リセット</button>
      </div>
    </div>
  )
}