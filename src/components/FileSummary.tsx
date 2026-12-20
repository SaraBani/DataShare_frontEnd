import type { ReactNode } from 'react'
import fileIcon from '../assets/file.svg'
import { formatFileSize } from '../files/fileRules'
import styles from './FileSummary.module.css'

interface FileSummaryProps {
  name: string
  size: number
  /** Bouton affiché à droite, par exemple « Changer ». */
  action?: ReactNode
}

/** Une ligne avec l'icône, le nom et la taille d'un fichier. */
export default function FileSummary({ name, size, action }: FileSummaryProps) {
  return (
    <div className={styles.row}>
      <div className={styles.file}>
        <img src={fileIcon} alt="" width={24} height={24} />
        <div className={styles.text}>
          <p className={styles.name} title={name}>
            {name}
          </p>
          <p className={styles.size}>{formatFileSize(size)}</p>
        </div>
      </div>
      {action}
    </div>
  )
}
