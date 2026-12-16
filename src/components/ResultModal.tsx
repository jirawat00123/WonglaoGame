import styles from './ResultModal.module.css'

interface Props {
  label: string
  command: string
  onAgain: () => void
  onHome: () => void
}

export default function ResultModal({ label, command, onAgain, onHome }: Props) {
  return (
    <div className={styles.backdrop} role="dialog" aria-modal="true" aria-label="ผลวงล้อ">
      <div className={styles.sheet}>
        <p className={styles.label}>{label}</p>
        <p className={styles.command}>{command}</p>
        <div className={styles.actions}>
          <button className="btn btn-primary" autoFocus onClick={onAgain}>
            หมุนอีกที
          </button>
          <button className="btn btn-ghost" onClick={onHome}>
            กลับหน้าหลัก
          </button>
        </div>
      </div>
    </div>
  )
}
