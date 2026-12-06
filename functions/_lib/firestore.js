/**
 * Firestore over REST from a Pages Function, signed in as a service account.
 *
 * The key lives only in the Cloudflare secret INVOICE_SA_JSON (never in this
 * public repo). It should be a service account made for this one job, with the
 * role "Cloud Datastore User" and nothing else.
 */

const TOKEN_URL = 'https://oauth2.googleapis.com/token'
const SCOPE = 'https://www.googleapis.com/auth/datastore'

let cached = { token: null, exp: 0, email: null }

const b64url = (bytes) =>
  btoa(String.fromCharCode(...new Uint8Array(bytes)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '')

const b64urlText = (s) => b64url(new TextEncoder().encode(s))

function pemToBytes(pem) {
  const b64 = pem.replace(/-----[^-]+-----/g, '').replace(/\s+/g, '')
  return Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))
}

async function accessToken(sa, fetchImpl) {
  const now = Math.floor(Date.now() / 1000)
  if (cached.token && cached.email === sa.client_email && cached.exp - 60 > now) return cached.token
  const header = b64urlText(JSON.stringify({ alg: 'RS256', typ: 'JWT' }))
  const claims = b64urlText(
    JSON.stringify({
      iss: sa.client_email,
      scope: SCOPE,
      aud: TOKEN_URL,
      iat: now,
      exp: now + 3600,
    }),
  )
  const key = await crypto.subtle.importKey(
    'pkcs8',
    pemToBytes(sa.private_key),
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false,
    ['sign'],
  )
  const sig = await crypto.subtle.sign(
    'RSASSA-PKCS1-v1_5',
    key,
    new TextEncoder().encode(`${header}.${claims}`),
  )
  const res = await fetchImpl(TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: `${header}.${claims}.${b64url(sig)}`,
    }),
  })
  if (!res.ok) throw new Error(`token ${res.status}`)
  const { access_token, expires_in } = await res.json()
  cached = { token: access_token, exp: now + (Number(expires_in) || 3600), email: sa.client_email }
  return access_token
}

/**
 * A small client: one read-write transaction at a time.
 * `fetchImpl` is swappable so tests never reach Google.
 */
export function firestore(saJson, projectId, fetchImpl = fetch) {
  const sa = typeof saJson === 'string' ? JSON.parse(saJson) : saJson
  const root = `projects/${projectId}/databases/(default)/documents`
  const base = `https://firestore.googleapis.com/v1/${root}`

  async function call(method, url, body) {
    const token = await accessToken(sa, fetchImpl)
    const res = await fetchImpl(url, {
      method,
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
    if (res.status === 404) return null
    if (!res.ok) {
      const err = new Error(`firestore ${res.status}`)
      err.status = res.status
      throw err
    }
    return res.json()
  }

  return {
    name: (path) => `${root}/${path}`,
    begin: async () =>
      (await call('POST', `${base}:beginTransaction`, { options: { readWrite: {} } })).transaction,
    /** The document's fields (REST shape) or null, read inside the transaction. */
    get: async (path, transaction) => {
      const doc = await call(
        'GET',
        `${base}/${path}?transaction=${encodeURIComponent(transaction)}`,
      )
      return doc ? doc.fields || {} : null
    },
    commit: (transaction, writes) => call('POST', `${base}:commit`, { transaction, writes }),
    rollback: (transaction) => call('POST', `${base}:rollback`, { transaction }).catch(() => null),
  }
}

/** For tests: forget the cached token. */
export function _resetToken() {
  cached = { token: null, exp: 0, email: null }
}
