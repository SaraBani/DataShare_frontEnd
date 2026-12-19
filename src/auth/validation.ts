// Mêmes règles que le back, pour répondre tout de suite. Le back revérifie toujours.

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const EMAIL_MAX_LENGTH = 254
const PASSWORD_MIN_LENGTH = 8
const PASSWORD_MAX_LENGTH = 128

export interface LoginForm {
  email: string
  password: string
}

export interface RegisterForm extends LoginForm {
  confirmation: string
}

/** Un message par champ invalide. Un objet vide veut dire que tout est bon. */
export type LoginErrors = Partial<Record<keyof LoginForm, string>>
export type RegisterErrors = Partial<Record<keyof RegisterForm, string>>

function checkEmail(email: string): string | undefined {
  const value = email.trim()
  if (!value) return 'L’email est obligatoire.'
  if (!EMAIL_PATTERN.test(value)) return 'L’email n’est pas valide.'
  if (value.length > EMAIL_MAX_LENGTH) return 'L’email est trop long.'
  return undefined
}

export function validateLogin({ email, password }: LoginForm): LoginErrors {
  const errors: LoginErrors = {}

  const emailError = checkEmail(email)
  if (emailError) errors.email = emailError
  if (!password) errors.password = 'Le mot de passe est obligatoire.'
  return errors
}

export function validateRegister({ email, password, confirmation }: RegisterForm): RegisterErrors {
  const errors: RegisterErrors = {}

  const emailError = checkEmail(email)
  if (emailError) errors.email = emailError
  if (password.length < PASSWORD_MIN_LENGTH || password.length > PASSWORD_MAX_LENGTH) {
    errors.password = `Le mot de passe doit contenir entre ${PASSWORD_MIN_LENGTH} et ${PASSWORD_MAX_LENGTH} caractères.`
  }
  if (confirmation !== password) {
    errors.confirmation = 'Les mots de passe ne correspondent pas.'
  }
  return errors
}
