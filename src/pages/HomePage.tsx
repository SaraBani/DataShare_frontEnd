import { useRef, useState, type ChangeEvent } from 'react'
import { useNavigate } from 'react-router'
import type { SharedFile } from '../api/files'
import { useAuth } from '../auth/AuthContext'
import Button from '../components/Button'
import Card from '../components/Card'
import { UploadCloudIcon } from '../components/icons'
import ShareLink from '../components/ShareLink'
import UploadForm from '../components/UploadForm'
import styles from './HomePage.module.css'

/** US01 : choisir un fichier, l'envoyer, puis copier son lien. */
export default function HomePage() {
  const { session } = useAuth()
  const navigate = useNavigate()
  const inputRef = useRef<HTMLInputElement>(null)
  const [file, setFile] = useState<File | null>(null)
  const [uploaded, setUploaded] = useState<SharedFile | null>(null)

  const chooseFile = () => {
    // Il faut un compte pour envoyer un fichier.
    if (session) inputRef.current?.click()
    else void navigate('/login', { state: { from: '/' } })
  }

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const chosen = event.target.files?.[0]
    event.target.value = '' // permet de choisir deux fois le même fichier
    if (chosen) setFile(chosen)
  }

  const restart = () => {
    setFile(null)
    setUploaded(null)
  }

  if (uploaded) {
    return (
      <div className={styles.upload}>
        <Card title="Fichier envoyé">
          <ShareLink file={uploaded} />
          <Button variant="link" onClick={restart}>
            Envoyer un autre fichier
          </Button>
        </Card>
      </div>
    )
  }

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        className="visually-hidden"
        tabIndex={-1}
        aria-label="Fichier à partager"
        onChange={handleFileChange}
      />
      {file ? (
        <div className={styles.upload}>
          <Card title="Ajouter un fichier">
            <UploadForm file={file} onChangeFile={chooseFile} onUploaded={setUploaded} />
          </Card>
        </div>
      ) : (
        <div className={styles.home}>
          <h1 className={styles.title}>Tu veux partager un fichier ?</h1>
          <div className={styles.halo}>
            <button type="button" className={styles.uploadButton} onClick={chooseFile}>
              <UploadCloudIcon size={48} />
              <span className="visually-hidden">Choisir un fichier à partager</span>
            </button>
          </div>
        </div>
      )}
    </>
  )
}
