import type { ReactNode } from 'react'
import styles from './Callout.module.css'
import { AlertTriangleIcon, InfoIcon } from './icons'

interface CalloutProps {
  /** info : bleu, warning : orange, danger : rouge. */
  tone: 'info' | 'warning' | 'danger'
  children: ReactNode
}

/** Encadré d'information ou d'erreur. */
export default function Callout({ tone, children }: CalloutProps) {
  return (
    <div
      className={`${styles.callout} ${styles[tone]}`}
      role={tone === 'danger' ? 'alert' : undefined}
    >
      {tone === 'info' ? <InfoIcon /> : <AlertTriangleIcon />}
      <p className={styles.text}>{children}</p>
    </div>
  )
}
