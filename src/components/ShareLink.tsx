import { useRef, useState } from 'react'
import type { SharedFile } from '../api/files'
import { durationLabel } from '../files/fileRules'
import Button from './Button'
import FileSummary from './FileSummary'
import { CopyIcon } from './icons'
import styles from './ShareLink.module.css'

const DAY = 86_400_000

/** Le résultat d'un envoi réussi : le lien à copier. */
export default function ShareLink({ file }: { file: SharedFile }) {
  const linkRef = useRef<HTMLAnchorElement>(null)
  const [message, setMessage] = useState('')
  const days = Math.round((Date.parse(file.expiresAt) - Date.parse(file.createdAt)) / DAY)

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(file.shareUrl)
      setMessage('Lien copié !')
    } catch {
      // Le navigateur peut refuser la copie : on sélectionne le lien à la place.
      if (linkRef.current) window.getSelection()?.selectAllChildren(linkRef.current)
      setMessage('Copie impossible : le lien est sélectionné, fais Ctrl+C.')
    }
  }

  return (
    <div className={styles.result}>
      <FileSummary name={file.name} size={file.size} />
      <p className={styles.text}>
        Félicitations, ton fichier sera conservé chez nous pendant {durationLabel(days)} !
      </p>
      <a ref={linkRef} href={file.shareUrl} className={styles.link}>
        {file.shareUrl}
      </a>
      <Button onClick={() => void copyLink()}>
        <CopyIcon /> Copier le lien
      </Button>
      <p role="status" className={styles.status}>
        {message}
      </p>
    </div>
  )
}
