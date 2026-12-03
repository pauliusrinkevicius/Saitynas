const configuredBaseUrl = import.meta.env.VITE_API_BASE_URL

if (import.meta.env.PROD && !configuredBaseUrl) {
  throw new Error('Production build requires VITE_API_BASE_URL')
}

export const API_BASE_URL = (configuredBaseUrl || 'http://localhost:3000').replace(/\/$/, '')

export const getStoredAuth = () => ({
  accessToken: sessionStorage.getItem('accessToken'),
  refreshToken: sessionStorage.getItem('refreshToken'),
  user: JSON.parse(sessionStorage.getItem('user') || 'null')
})

export const saveAuth = ({ accessToken, refreshToken, user }) => {
  if (accessToken) sessionStorage.setItem('accessToken', accessToken)
  if (refreshToken) sessionStorage.setItem('refreshToken', refreshToken)
  if (user) sessionStorage.setItem('user', JSON.stringify(user))
}

export const clearAuth = () => {
  sessionStorage.removeItem('accessToken')
  sessionStorage.removeItem('refreshToken')
  sessionStorage.removeItem('user')
}

const errorMessage = (status, data) => {
  const serverMessage = data?.error || data?.message
  const messages = {
    400: 'Neteisingi užklausos duomenys.',
    401: 'Prisijungimo galiojimas baigėsi. Prisijunkite iš naujo.',
    403: 'Neturite teisės atlikti šio veiksmo.',
    404: 'Reikalingas išteklius nerastas.',
    409: 'Duomenys konflikte – toks įrašas jau egzistuoja.',
    422: 'Patikrinkite formos laukus.',
    429: 'Per daug užklausų. Bandykite vėliau.',
    500: 'Serverio klaida. Bandykite dar kartą.'
  }
  return serverMessage || messages[status] || 'Nepavyko atlikti užklausos.'
}

export async function apiRequest(path, options = {}) {
  const execute = async (retry) => {
    const auth = getStoredAuth()
    const headers = { ...(options.headers || {}) }
    if (options.body && !headers['Content-Type']) headers['Content-Type'] = 'application/json'
    if (auth.accessToken) headers.Authorization = `Bearer ${auth.accessToken}`

    const response = await fetch(`${API_BASE_URL}${path}`, { ...options, headers })
    let data = null
    if (response.status !== 204) {
      const text = await response.text()
      if (text) {
        try { data = JSON.parse(text) } catch { data = { message: text } }
      }
    }

    if (response.status === 401 && auth.refreshToken && !options._skipRefresh && !path.startsWith('/api/auth/')) {
      if (retry) {
        clearAuth()
        window.dispatchEvent(new CustomEvent('auth-session-ended'))
        return { ok: false, status: 401, data: { error: 'Sesija baigėsi. Prisijunkite iš naujo.' } }
      }
      try {
        const refreshResponse = await fetch(`${API_BASE_URL}/api/auth/refresh`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refreshToken: auth.refreshToken })
        })
        const refreshData = await refreshResponse.json()
        if (!refreshResponse.ok) throw new Error('Refresh failed')
        sessionStorage.setItem('accessToken', refreshData.accessToken)
        sessionStorage.setItem('refreshToken', refreshData.refreshToken)
        return execute(true)
      } catch {
        clearAuth()
        window.dispatchEvent(new CustomEvent('auth-session-ended'))
        return { ok: false, status: 401, data: { error: 'Sesija baigėsi. Prisijunkite iš naujo.' } }
      }
    }

    return {
      ok: response.ok,
      status: response.status,
      data,
      error: response.ok ? null : errorMessage(response.status, data)
    }
  }

  try {
    return await execute(false)
  } catch {
    return { ok: false, status: 0, data: null, error: 'Nepavyko prisijungti prie API serverio.' }
  }
}
