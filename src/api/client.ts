/** Une erreur sur un champ de formulaire, par exemple « email ». */
export interface FieldError {
  field: string
  message: string
}

/** Le format unique des erreurs de l'API .NET. */
interface ErrorBody {
  code: string
  message: string
  details?: FieldError[]
}

/** Erreur de l'API, avec un message que l'on peut afficher. */
export class ApiError extends Error {
  /** Code HTTP, ou 0 si le serveur est injoignable. */
  readonly status: number
  readonly code: string
  readonly details: FieldError[]

  constructor(status: number, { code, message, details = [] }: ErrorBody) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.details = details
  }
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'DELETE'
  body?: unknown
  token?: string
}

/**
 * Appelle l'API et renvoie sa réponse JSON. T est le type de cette réponse.
 * @throws ApiError si l'API refuse la demande ou si elle est injoignable.
 */
export async function apiFetch<T>(
  path: string,
  { method = 'GET', body, token }: RequestOptions = {},
): Promise<T> {
  const headers: Record<string, string> = {}
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Bearer ${token}`

  let response: Response
  try {
    response = await fetch(`/api/v1${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    throw networkError()
  }

  if (!response.ok) throw new ApiError(response.status, parseError(await response.text()))
  // 204 : réussite sans contenu, par exemple après une suppression.
  return (response.status === 204 ? undefined : await response.json()) as T
}

/** L'erreur à utiliser quand le serveur ne répond pas. */
export function networkError(): ApiError {
  return new ApiError(0, {
    code: 'NETWORK_ERROR',
    message: 'Impossible de joindre le serveur. Réessaie dans un instant.',
  })
}

/** Lit le corps d'une réponse en erreur. */
export function parseError(text: string): ErrorBody {
  try {
    const body = JSON.parse(text) as Partial<ErrorBody> | null
    if (body?.code && body.message) {
      return { code: body.code, message: body.message, details: body.details }
    }
  } catch {
    // Réponse vide ou non JSON : on garde le message général.
  }
  return { code: 'UNKNOWN_ERROR', message: 'Une erreur est survenue. Réessaie dans un instant.' }
}
