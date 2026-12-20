// Mêmes règles que le back (FileRules.cs), pour répondre tout de suite. Le back revérifie toujours.

const MAX_SIZE = 1024 ** 3 // 1 Go
const FORBIDDEN_EXTENSION = /\.(exe|bat|cmd|com|msi|scr|ps1|vbs|sh)$/i
const PASSWORD_MIN_LENGTH = 6
const PASSWORD_MAX_LENGTH = 128
const TAG_MAX_LENGTH = 30

export const DEFAULT_DAYS = 7

/** Le message d'erreur du fichier, ou undefined s'il peut être envoyé. */
export function checkFile({ name, size }: Pick<File, 'name' | 'size'>): string | undefined {
  if (size > MAX_SIZE) return 'Le fichier dépasse 1 Go.'
  // Windows ignore les points et espaces finaux : « virus.exe. » s'ouvre comme « virus.exe ».
  if (FORBIDDEN_EXTENSION.test(name.replace(/[. ]+$/, ''))) {
    return 'Ce type de fichier n’est pas autorisé.'
  }
  return undefined
}

/** Le mot de passe est facultatif : vide, il est accepté. */
export function checkFilePassword(password: string): string | undefined {
  if (!password) return undefined
  if (password.length < PASSWORD_MIN_LENGTH || password.length > PASSWORD_MAX_LENGTH) {
    return `Le mot de passe doit contenir entre ${PASSWORD_MIN_LENGTH} et ${PASSWORD_MAX_LENGTH} caractères.`
  }
  return undefined
}

/** « facture, projet, facture » devient ['facture', 'projet']. */
export function parseTags(text: string): string[] {
  const tags = text.split(',').map((tag) => tag.trim())
  return [...new Set(tags)].filter((tag) => tag !== '')
}

export function checkTags(tags: string[]): string | undefined {
  if (tags.some((tag) => tag.length > TAG_MAX_LENGTH)) {
    return `Un tag contient ${TAG_MAX_LENGTH} caractères au plus.`
  }
  return undefined
}

export function durationLabel(days: number): string {
  if (days === 1) return 'une journée'
  if (days === 7) return 'une semaine'
  return `${days} jours`
}

/** Les choix de la liste « Expiration » : de 1 à 7 jours. */
export const DURATION_OPTIONS = [1, 2, 3, 4, 5, 6, 7].map((days) => {
  const label = durationLabel(days)
  return { value: days, label: label.charAt(0).toUpperCase() + label.slice(1) }
})

/** Taille lisible : 2726297 devient « 2,6 Mo ». */
export function formatFileSize(bytes: number): string {
  const units = ['o', 'Ko', 'Mo', 'Go']
  let value = bytes
  let unit = 0
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024
    unit++
  }
  return `${value.toLocaleString('fr-FR', { maximumFractionDigits: 1 })} ${units[unit]}`
}
