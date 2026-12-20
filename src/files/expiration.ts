/** Nombre de jours du calendrier entre aujourd'hui et la date donnée. */
export function daysUntil(date: Date, now = new Date()): number {
  const midnight = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()
  // L'arrondi corrige les jours de 23 ou 25 heures (changement d'heure).
  return Math.round((midnight(date) - midnight(now)) / 86_400_000)
}

/** « aujourd'hui », « demain » ou « dans 3 jours ». */
export function expirationLabel(date: Date, now = new Date()): string {
  const days = daysUntil(date, now)
  if (days <= 0) return 'aujourd’hui'
  if (days === 1) return 'demain'
  return `dans ${days} jours`
}
