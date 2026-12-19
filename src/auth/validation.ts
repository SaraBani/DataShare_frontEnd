// Mêmes règles que le back, pour répondre tout de suite. Le back revérifie toujours.

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const EMAIL_MAX_LENGTH = 254
const PASSWORD_MIN_LENGTH = 8
const PASSWORD_MAX_LENGTH = 128

export interface RegisterForm {
  email: string
  password: string
  confirmation: string
}

/** Un message par champ invalide. Un objet vide veut dire que tout est bon. */
export type RegisterErrors = Partial<Record<keyof RegisterForm, string>>

export function validateRegister({ email, password, confirmation }: RegisterForm): RegisterErrors {
  const errors: RegisterErrors = {}

  if (!email.trim()) errors.email = 'L’email est obligatoire.'
  else if (!EMAIL_PATTERN.test(email.trim())) errors.email = 'L’email n’est pas valide.'
  else if (email.trim().length > EMAIL_MAX_LENGTH) errors.email = 'L’email est trop long.'

  if (password.length < PASSWORD_MIN_LENGTH || password.length > PASSWORD_MAX_LENGTH) {
    errors.password = `Le mot de passe doit contenir entre ${PASSWORD_MIN_LENGTH} et ${PASSWORD_MAX_LENGTH} caractères.`
  }
  if (confirmation !== password) {
    errors.confirmation = 'Les mots de passe ne correspondent pas.'
  }
  return errors
}
