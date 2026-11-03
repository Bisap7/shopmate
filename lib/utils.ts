import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs))

/** 350 -> "रु. 350", 1250.5 -> "रु. 1,250.5" */
export function formatPrice(value: number | string) {
  const n = Number(value)
  return `रु. ${n.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`
}

export function errorMessage(e: unknown, fallback = 'Something went wrong. Please try again.') {
  if (e instanceof Error && e.message) return e.message
  if (typeof e === 'object' && e && 'message' in e) return String((e as { message: unknown }).message)
  return fallback
}

export function isUniqueViolation(e: unknown) {
  return typeof e === 'object' && e !== null && (e as { code?: string }).code === '23505'
}
