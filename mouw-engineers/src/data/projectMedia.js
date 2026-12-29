const configuredBaseUrl = (import.meta.env.VITE_PROJECT_MEDIA_BASE_URL ?? '').trim().replace(/\/$/, '')

export function projectMediaUrl(relativePath) {
  const cleanPath = String(relativePath || '').replace(/^\/+/, '')
  if (!cleanPath) return ''
  if (configuredBaseUrl) return `${configuredBaseUrl}/${cleanPath}`
  return `/project-media/${cleanPath}`
}
