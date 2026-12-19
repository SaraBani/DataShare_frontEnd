import { apiFetch } from './client'

export interface Credentials {
  email: string
  password: string
}

export interface User {
  id: string
  email: string
  createdAt: string
}

/** US03 : créer un compte. L'API ne connecte pas l'utilisateur. */
export function register(credentials: Credentials): Promise<User> {
  return apiFetch<User>('/auth/register', { method: 'POST', body: credentials })
}
