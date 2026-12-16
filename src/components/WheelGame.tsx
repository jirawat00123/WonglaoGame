import { useRef, useState } from 'react'
import { SLICES } from '../data/wheel'
import ResultModal from './ResultModal'
import styles from './WheelGame.module.css'

const N = SLICES.length
const STEP = 360 / N
const C = 160
const R = 150
const SPIN_MS = 5600

const pt = (r: number, deg: number) => {
  const t = (deg * Math.PI) / 180
  return `${(C + r * Math.sin(t)).toFixed(2)} ${(C - r * Math.cos(t)).toFixed(2)}`
}
const slicePath = (i: number) =>
  `M${C} ${C} L${pt(R, i * STEP - STEP / 2)} A${R} ${R} 0 0 1 ${pt(R, i * STEP + STEP / 2)} Z`

interface Result { label: string; command: string }

export default function WheelGame({ onExit }: { onExit: () => void }) {
  const [rotation, setRotation] = useState(0)
  const [spinning, setSpinning] = useState(false)
  const [result, setResult] = useState<Result | null>(null)
  const pending = useRef<Result | null>(null)

  const spin = () => {
    if (spinning) return
    const k = Math.floor(Math.random() * N)
    const jitter = (Math.random() - 0.5) * STEP * 0.6 // ไม่ให้ตกกลางช่องเป๊ะทุกครั้ง
    const cur = ((rotation % 360) + 360) % 360
    const delta = (((-k * STEP + jitter - cur) % 360) + 360) % 360
    const turns = 5 + Math.floor(Math.random() * 3)
    const slice = SLICES[k]
    pending.current = {
      label: slice.label,
      command: slice.commands[Math.floor(Math.random() * slice.commands.length)],
    }
    setResult(null)
    setSpinning(true)
    setRotation(rotation + turns * 360 + delta)
    navigator.vibrate?.(20)
  }

  const onEnd = (e: React.TransitionEvent) => {
    if (e.propertyName !== 'transform' || !spinning) return
    setSpinning(false)
    setResult(pending.current)
    navigator.vibrate?.([40, 30, 80])
  }

  return (
    <main className={styles.page}>
      <header className={styles.top}>
        <button className={styles.back} onClick={onExit} disabled={spinning} aria-label="กลับหน้าหลัก">
          ‹ กลับ
        </button>
        <h1 className={styles.title}>วงล้อสุ่ม</h1>
      </header>

      <div className={styles.stage}>
       <div className={styles.disc}>
        <div className={styles.pin} aria-hidden="true" />
        <svg
          className={styles.wheel}
          viewBox="0 0 320 320"
          style={{
            transform: `rotate(${rotation}deg)`,
            transition: spinning ? `transform ${SPIN_MS}ms cubic-bezier(0.12, 0.72, 0.08, 1)` : 'none',
          }}
          onTransitionEnd={onEnd}
          role="img"
          aria-label="วงล้อสุ่มคำสั่ง"
        >
          <circle cx={C} cy={C} r={R + 8} fill="#0f0d0b" stroke="#e59a24" strokeWidth="3" />
          {SLICES.map((s, i) => (
            <g key={s.label}>
              <path d={slicePath(i)} fill={i % 2 ? '#2a231e' : '#3a3028'} stroke="rgba(255,235,200,.12)" />
              <text
                transform={`rotate(${i * STEP - 90} ${C} ${C})`}
                x={C + R - 16} y={C}
                textAnchor="end" dominantBaseline="central"
                fill="#f3e9d6" fontSize="21" fontWeight="600" fontFamily="Anuphan, sans-serif"
              >
                {s.label}
              </text>
            </g>
          ))}
          <circle cx={C} cy={C} r="22" fill="#141210" stroke="#e59a24" strokeWidth="3" />
        </svg>
       </div>
      </div>

      <div className={styles.dock}>
        <button className="btn btn-primary" style={{ width: '100%' }} onClick={spin} disabled={spinning}>
          {spinning ? 'ลุ้นๆๆ...' : 'หมุนวัดดวง'}
        </button>
      </div>

      {result && (
        <ResultModal
          {...result}
          onAgain={() => { setResult(null); spin() }}
          onHome={onExit}
        />
      )}
    </main>
  )
}
