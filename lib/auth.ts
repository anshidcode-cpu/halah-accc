export const SESSION_COOKIE_NAME = 'halah_session'

export interface SessionPayload {
  email: string
  name: string
  role: string
  exp: number
}

function getSecret(): string {
  return process.env.AUTH_SECRET || 'halah-tours-travels-local-secret-2026'
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = ''
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i])
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function fromBase64Url(str: string): Uint8Array {
  const padded = str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4)
  const binary = atob(padded)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i)
  }
  return bytes
}

async function hmacSha256(data: string): Promise<string> {
  const enc = new TextEncoder()
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(getSecret()),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  )
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(data))
  return toBase64Url(new Uint8Array(sig))
}

export async function signSession(
  payload: Omit<SessionPayload, 'exp'>
): Promise<string> {
  const fullPayload: SessionPayload = {
    ...payload,
    exp: Date.now() + 1000 * 60 * 60 * 24 * 7, // 7 days
  }
  const data = toBase64Url(new TextEncoder().encode(JSON.stringify(fullPayload)))
  const sig = await hmacSha256(data)
  return `${data}.${sig}`
}

export async function verifySessionToken(
  token: string | undefined
): Promise<SessionPayload | null> {
  if (!token || !token.includes('.')) return null
  const [data, sig] = token.split('.')
  if (!data || !sig) return null

  const expectedSig = await hmacSha256(data)
  if (sig.length !== expectedSig.length) return null

  // Constant-time comparison
  let diff = 0
  for (let i = 0; i < sig.length; i++) {
    diff |= sig.charCodeAt(i) ^ expectedSig.charCodeAt(i)
  }
  if (diff !== 0) return null

  try {
    const json = new TextDecoder().decode(fromBase64Url(data))
    const parsed = JSON.parse(json) as SessionPayload
    if (!parsed.exp || Date.now() > parsed.exp) return null
    return parsed
  } catch {
    return null
  }
}
