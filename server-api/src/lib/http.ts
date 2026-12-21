// Tutarlı yanıt zarfları ve hata sınıfı.
import type { Response } from 'express'
import type { ApiError, ApiResponse } from '../../../types/api'

export class HttpError extends Error {
  constructor(
    public status: 400 | 404 | 500,
    message: string
  ) {
    super(message)
  }
}

export function ok<T>(res: Response, data: T): void {
  const body: ApiResponse<T> = { success: true, data }
  res.json(body)
}

export function fail(res: Response, status: number, message: string): void {
  const code: ApiError['error']['code'] = status === 404 ? 'NOT_FOUND' : status === 400 ? 'BAD_REQUEST' : 'INTERNAL'
  const body: ApiError = { success: false, error: { status, code, message } }
  res.status(status).json(body)
}

/** Express sorgu parametresini düz string dizisine çevirir: "a,b" ve tekrar eden anahtarları destekler. */
export function toList(value: unknown): string[] {
  if (value === undefined || value === null || value === '') return []
  const arr = Array.isArray(value) ? value : [value]
  return arr
    .filter((v): v is string => typeof v === 'string')
    .flatMap((v) => v.split(','))
    .map((v) => v.trim())
    .filter(Boolean)
}

export function toStr(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() !== '' ? value.trim() : undefined
}

export function toPositiveInt(value: unknown, fallback: number, max = Number.MAX_SAFE_INTEGER): number {
  const s = toStr(value)
  if (s === undefined) return fallback
  const n = Number(s)
  if (!Number.isInteger(n) || n < 1) throw new HttpError(400, `Geçersiz sayı parametresi: ${s}`)
  return Math.min(n, max)
}

export function toNumber(value: unknown): number | undefined {
  const s = toStr(value)
  if (s === undefined) return undefined
  const n = Number(s)
  if (Number.isNaN(n)) throw new HttpError(400, `Geçersiz sayı parametresi: ${s}`)
  return n
}
