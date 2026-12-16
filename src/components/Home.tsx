import styles from './Home.module.css'

const COMING = [
  { name: 'จริงหรือกล้า', hint: 'เลือกเอา ตอบหรือทำ' },
  { name: 'เกมทายใจ', hint: 'คิดตรงกัน ไม่ต้องดื่ม' },
  { name: 'เกมโหวต', hint: 'ชี้นิ้วพร้อมกัน' },
  { name: 'Deep Talk', hint: 'คุยลึก ดื่มช้าๆ' },
]

export default function Home({ onPlayWheel }: { onPlayWheel: () => void }) {
  return (
    <main className={styles.page}>
      <header className={styles.head}>
        <h1 className={styles.brand}>WonglaoGame</h1>
        <p className={styles.sub}>เกมในวงเหล้า</p>
      </header>

      <button className={styles.hero} onClick={onPlayWheel} aria-label="เล่นวงล้อสุ่ม">
        <span className={styles.heroText}>
          <span className={styles.heroTitle}>วงล้อสุ่ม</span>
          <span className={styles.heroDesc}>หมุนทีเดียว รู้เลยว่าใครซด</span>
        </span>
        <svg className={styles.heroWheel} viewBox="0 0 200 200" aria-hidden="true">
          <circle cx="100" cy="100" r="96" fill="#2b241f" stroke="#e59a24" strokeWidth="3" />
          {Array.from({ length: 8 }).map((_, i) => (
            <path
              key={i}
              d={slicePath(100, 100, 90, i * 45 - 22.5, i * 45 + 22.5)}
              fill={i % 2 ? '#2a231e' : '#352c25'}
              stroke="rgba(255,235,200,.10)"
            />
          ))}
          <circle cx="100" cy="100" r="16" fill="#141210" stroke="#e59a24" strokeWidth="3" />
        </svg>
      </button>

      <section className={styles.shelf} aria-label="เกมอื่น">
        <h2 className={styles.shelfTitle}>เกมอื่นที่กำลังเตรียม</h2>
        <ul className={styles.strip}>
          {COMING.map((g) => (
            <li key={g.name} className={styles.mini}>
              <span className={styles.miniName}>{g.name}</span>
              <span className={styles.miniHint}>{g.hint}</span>
              <span className={styles.badge}>กำลังริน...</span>
            </li>
          ))}
        </ul>
      </section>

      <div className={styles.dock}>
        <button className="btn btn-primary" style={{ width: '100%' }} onClick={onPlayWheel}>
          เปิดวงเลย
        </button>
      </div>
    </main>
  )
}

function slicePath(cx: number, cy: number, r: number, a0: number, a1: number) {
  const p = (a: number) => {
    const t = (a * Math.PI) / 180
    return `${(cx + r * Math.sin(t)).toFixed(2)} ${(cy - r * Math.cos(t)).toFixed(2)}`
  }
  return `M${cx} ${cy} L${p(a0)} A${r} ${r} 0 0 1 ${p(a1)} Z`
}
