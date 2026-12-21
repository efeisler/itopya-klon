// Express katalog API'sine tipli erişim. ApiResponse zarfını açar, hatayı Nuxt createError'a çevirir.
import type { ApiError, ApiResponse } from '~/types'

type QueryValue = string | number | boolean | string[] | undefined | null
export type ApiQuery = Record<string, QueryValue>

function isApiError(value: unknown): value is ApiError {
  return typeof value === 'object' && value !== null && (value as { success?: unknown }).success === false
}

/** Sorgudaki boş değerleri at; dizileri tekrar eden anahtar olarak gönder (spec=a&spec=b). */
function cleanQuery(query: ApiQuery = {}): Record<string, string | string[]> {
  const out: Record<string, string | string[]> = {}
  for (const [k, v] of Object.entries(query)) {
    if (v === undefined || v === null || v === '' || v === false) continue
    if (Array.isArray(v)) {
      if (v.length) out[k] = v
    } else out[k] = String(v)
  }
  return out
}

export function useApi() {
  const baseURL = useRuntimeConfig().public.apiBase

  async function get<T>(path: string, query?: ApiQuery): Promise<T> {
    try {
      const res = await $fetch<ApiResponse<T>>(path, { baseURL, query: cleanQuery(query) })
      return res.data
    } catch (err: unknown) {
      const data = (err as { data?: unknown }).data
      if (isApiError(data)) {
        throw createError({ statusCode: data.error.status, statusMessage: data.error.message, fatal: false })
      }
      throw createError({ statusCode: 503, statusMessage: 'Katalog servisine ulaşılamadı. "npm run api" çalışıyor mu?' })
    }
  }

  return { get }
}
