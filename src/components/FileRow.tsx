import { Link } from 'react-router'
import fileIcon from '../assets/file.svg'
import type { SharedFile } from '../api/files'
import { expirationLabel } from '../files/expiration'
import { formatFileSize } from '../files/fileRules'
import Button from './Button'
import styles from './FileRow.module.css'
import { ArrowRightIcon, LockIcon, TrashIcon } from './icons'

interface FileRowProps {
  file: SharedFile
  deleting: boolean
  onDelete: () => void
  onSelectTag: (tag: string) => void
}

/** Une ligne de « Mes fichiers ». */
export default function FileRow({ file, deleting, onDelete, onSelectTag }: FileRowProps) {
  const expired = file.status === 'expired'

  return (
    <li className={styles.row}>
      <img src={fileIcon} alt="" width={24} height={24} />
      <div className={styles.text}>
        <p className={styles.name} title={file.name}>
          {file.name}
        </p>
        <p className={styles.expiry}>
          {formatFileSize(file.size)} ·{' '}
          {expired ? (
            <span className={styles.expired}>Expiré</span>
          ) : (
            `Expire ${expirationLabel(new Date(file.expiresAt))}`
          )}
        </p>
        {file.tags.length > 0 && (
          <div className={styles.tags}>
            {file.tags.map((tag) => (
              <button
                key={tag}
                type="button"
                className={styles.tag}
                aria-label={`Filtrer par le tag ${tag}`}
                onClick={() => onSelectTag(tag)}
              >
                {tag}
              </button>
            ))}
          </div>
        )}
      </div>
      <div className={styles.actions}>
        {file.passwordProtected && (
          <span className={styles.lock} title="Protégé par un mot de passe">
            <LockIcon />
            <span className="visually-hidden">Protégé par un mot de passe</span>
          </span>
        )}
        <Button
          variant="outline"
          onClick={onDelete}
          disabled={deleting}
          aria-label={`Supprimer ${file.name}`}
        >
          <TrashIcon /> {deleting ? 'Suppression…' : 'Supprimer'}
        </Button>
        {!expired && (
          <Link
            to={new URL(file.shareUrl).pathname}
            className={styles.access}
            aria-label={`Accéder à ${file.name}`}
          >
            Accéder <ArrowRightIcon />
          </Link>
        )}
      </div>
    </li>
  )
}
