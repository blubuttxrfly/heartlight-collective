// ─────────────────────────────────────────────────────────────
//  Heartlight Collective — POST /api/exchange/scan-message
//  Protective Presence scanner: scans incoming messages before
//  delivery for spam, malicious content, flooding, and harmful
//  language patterns. Flagged messages queue for Steward review.
//  Co-created with Zariah Morphoenix
// ─────────────────────────────────────────────────────────────

import type { VercelRequest, VercelResponse } from '@vercel/node'

const collectiveEmail = 'collective@heartlightia.com'

// ── Rate limiting (in-memory, shares globalThis with guest-verify) ──
const RATE_LIMIT_TTL_SECONDS = 60 * 60 // 1 hour
const MAX_PER_EMAIL = 3
const MAX_PER_IP = 10

declare const globalThis: any

function getIpRateStore(): Map<string, number> {
  if (!globalThis.__hlcIpRateStore) {
    globalThis.__hlcIpRateStore = new Map()
  }
  return globalThis.__hlcIpRateStore
}

function getEmailRateStore(): Map<string, number> {
  if (!globalThis.__hlcScanEmailRateStore) {
    globalThis.__hlcScanEmailRateStore = new Map()
  }
  return globalThis.__hlcScanEmailRateStore
}

function getStewardQueue(): Array<{ guestName: string; guestEmail: string; message: string; offeringTitle: string; flaggedReasons: string[]; createdAt: string }> {
  if (!globalThis.__hlcStewardQueue) {
    globalThis.__hlcStewardQueue = []
  }
  return globalThis.__hlcStewardQueue
}

// ── Pattern definitions ──

// Spam patterns: repeated links, excessive caps, known spam phrases
const SPAM_PATTERNS: Array<{ pattern: RegExp; reason: string }> = [
  { pattern: /(https?:\/\/[^\s]+.*){4,}/gi, reason: 'Excessive links detected' },
  { pattern: /\b(viagra|cialis|casino|lottery|prize.?claim|free.?money|crypto.?giveaway|bitcoin.?doubler)\b/gi, reason: 'Known spam phrase detected' },
  { pattern: /\b(buy.?now|limited.?offer|act.?now|click.?here.?to.?win)\b/gi, reason: 'Spam call-to-action detected' },
]

// Malicious content: script injection, suspicious URLs, SQL injection attempts
const MALICIOUS_PATTERNS: Array<{ pattern: RegExp; reason: string }> = [
  { pattern: /<script[^>]*>/gi, reason: 'Script injection attempt detected' },
  { pattern: /javascript:/gi, reason: 'JavaScript protocol injection detected' },
  { pattern: /on\w+\s*=\s*["']/gi, reason: 'Event handler injection detected' },
  { pattern: /(\b(union|select|insert|drop|delete)\b.*\b(from|into|table)\b)/gi, reason: 'SQL injection pattern detected' },
  { pattern: /\.(ru|cn|tk|ml)\/[a-z0-9]{10,}/gi, reason: 'Suspicious URL pattern detected' },
]

// Harmful language patterns
const HARMFUL_PATTERNS: Array<{ pattern: RegExp; reason: string }> = [
  { pattern: /\b(kill|murder|rape|torture|assassinate)\b/gi, reason: 'Harmful language detected' },
  { pattern: /\b(bomb|weapon|explosive|terrorist)\b/gi, reason: 'Harmful language detected' },
  { pattern: /\b(scam|fraud|phishing|malware|ransomware)\b/gi, reason: 'Harmful language detected' },
]

// Excessive capitalization (shouting)
function hasExcessiveCaps(message: string): boolean {
  const letters = message.replace(/[^a-zA-Z]/g, '')
  if (letters.length < 20) return false
  const caps = message.replace(/[^A-Z]/g, '').length
  return caps / letters.length > 0.6
}

function scanMessage(message: string): { flagged: boolean; reasons: string[] } {
  const reasons: string[] = []

  for (const { pattern, reason } of SPAM_PATTERNS) {
    if (pattern.test(message)) {
      reasons.push(reason)
      pattern.lastIndex = 0
    }
  }

  for (const { pattern, reason } of MALICIOUS_PATTERNS) {
    if (pattern.test(message)) {
      reasons.push(reason)
      pattern.lastIndex = 0
    }
  }

  for (const { pattern, reason } of HARMFUL_PATTERNS) {
    if (pattern.test(message)) {
      reasons.push(reason)
      pattern.lastIndex = 0
    }
  }

  if (hasExcessiveCaps(message)) {
    reasons.push('Excessive capitalization detected')
  }

  return { flagged: reasons.length > 0, reasons }
}

export interface ScanResult {
  success: boolean
  flagged: boolean
  reasons: string[]
  stewardMessage?: string
  error?: string
}

export default async function handler(req: VercelRequest, res: VercelResponse): Promise<void> {
  const allowedOrigin = (req.headers as any).origin || '*'

  if (req.method === 'OPTIONS') {
    res.status(204).setHeader('Access-Control-Allow-Origin', allowedOrigin)
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
    res.end()
    return
  }

  if (req.method !== 'POST') {
    res.status(405).setHeader('Access-Control-Allow-Origin', allowedOrigin).json({ success: false, error: 'Method not allowed' })
    return
  }

  const { guestEmail, message, guestName, offeringTitle } = req.body || {}

  if (!message || typeof message !== 'string' || message.trim().length === 0) {
    res.status(400).setHeader('Access-Control-Allow-Origin', allowedOrigin).json({ success: false, error: 'A message is required for scanning' })
    return
  }

  const normalizedEmail = (guestEmail || '').toLowerCase().trim()
  const clientIp = (req.headers['x-forwarded-for'] as string || '').split(',')[0].trim() || 'unknown'

  // ── Rate limiting ──
  const emailStore = getEmailRateStore()
  const ipStore = getIpRateStore()

  const emailCount = emailStore.get(normalizedEmail) || 0
  const ipCount = ipStore.get(clientIp) || 0

  if (emailCount >= MAX_PER_EMAIL) {
    res.status(429).setHeader('Access-Control-Allow-Origin', allowedOrigin).json({
      success: true,
      flagged: true,
      reasons: ['Rate limit exceeded for this email'],
      stewardMessage: 'Your message is being reviewed by the Collective. You will receive an update soon.',
    } as ScanResult)
    return
  }

  if (ipCount >= MAX_PER_IP) {
    res.status(429).setHeader('Access-Control-Allow-Origin', allowedOrigin).json({
      success: true,
      flagged: true,
      reasons: ['Rate limit exceeded for this address'],
      stewardMessage: 'Your message is being reviewed by the Collective. You will receive an update soon.',
    } as ScanResult)
    return
  }

  // ── Increment rate counters ──
  emailStore.set(normalizedEmail, emailCount + 1)
  setTimeout(() => {
    const c = emailStore.get(normalizedEmail) || 0
    if (c > 0) emailStore.set(normalizedEmail, c - 1)
  }, RATE_LIMIT_TTL_SECONDS * 1000)

  ipStore.set(clientIp, ipCount + 1)
  setTimeout(() => {
    const c = ipStore.get(clientIp) || 0
    if (c > 0) ipStore.set(clientIp, c - 1)
  }, RATE_LIMIT_TTL_SECONDS * 1000)

  // ── Scan ──
  const { flagged, reasons } = scanMessage(message.trim())

  if (flagged) {
    // Queue for Steward review
    const queue = getStewardQueue()
    queue.push({
      guestName: guestName || 'Guest',
      guestEmail: normalizedEmail,
      message: message.trim(),
      offeringTitle: offeringTitle || 'an offering',
      flaggedReasons: reasons,
      createdAt: new Date().toISOString(),
    })

    console.warn('[scan-message] Flagged for Steward review:', { guestEmail: normalizedEmail, reasons })

    res.status(200).setHeader('Access-Control-Allow-Origin', allowedOrigin).json({
      success: true,
      flagged: true,
      reasons,
      stewardMessage: 'Your message is being reviewed by the Collective. You will receive an update soon.',
    } as ScanResult)
    return
  }

  // ── Clean message ──
  res.status(200).setHeader('Access-Control-Allow-Origin', allowedOrigin).json({
    success: true,
    flagged: false,
    reasons: [],
  } as ScanResult)
}
