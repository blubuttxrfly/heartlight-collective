// ─────────────────────────────────────────────────────────────
//  Heartlight Collective — Protective Presence client-side helper
//  Pre-scans messages before sending to the server-side scanner.
//  Provides immediate feedback to beings about message coherence.
//  Co-created with Zariah Morphoenix
// ─────────────────────────────────────────────────────────────

export interface ClientScanResult {
  flagged: boolean
  reasons: string[]
  message: string
}

// Spam patterns: repeated links, known spam phrases
const SPAM_PATTERNS: Array<{ pattern: RegExp; reason: string }> = [
  { pattern: /(https?:\/\/[^\s]+.*){4,}/gi, reason: 'Fewer links helps your message reach the co-creator clearly' },
  { pattern: /\b(viagra|cialis|casino|lottery|prize.?claim|free.?money|crypto.?giveaway|bitcoin.?doubler)\b/gi, reason: 'This message contains phrases that may be filtered. Please rephrase.' },
  { pattern: /\b(buy.?now|limited.?offer|act.?now|click.?here.?to.?win)\b/gi, reason: 'This message contains promotional language. Please rephrase.' },
]

// Malicious content: script injection, suspicious URLs
const MALICIOUS_PATTERNS: Array<{ pattern: RegExp; reason: string }> = [
  { pattern: /<script[^>]*>/gi, reason: 'This message contains code that may be filtered. Please rephrase.' },
  { pattern: /javascript:/gi, reason: 'This message contains a protocol that may be filtered. Please rephrase.' },
  { pattern: /on\w+\s*=\s*["']/gi, reason: 'This message contains code that may be filtered. Please rephrase.' },
]

// Harmful language patterns
const HARMFUL_PATTERNS: Array<{ pattern: RegExp; reason: string }> = [
  { pattern: /\b(kill|murder|rape|torture|assassinate)\b/gi, reason: 'This message contains language that may be filtered. Please rephrase.' },
  { pattern: /\b(bomb|weapon|explosive|terrorist)\b/gi, reason: 'This message contains language that may be filtered. Please rephrase.' },
  { pattern: /\b(scam|fraud|phishing|malware|ransomware)\b/gi, reason: 'This message contains language that may be filtered. Please rephrase.' },
]

function hasExcessiveCaps(message: string): boolean {
  const letters = message.replace(/[^a-zA-Z]/g, '')
  if (letters.length < 20) return false
  const caps = message.replace(/[^A-Z]/g, '').length
  return caps / letters.length > 0.6
}

/**
 * Pre-scans a message on the client side before sending to the server.
 * Returns a result with flagged status and user-friendly reasons.
 * Flagged messages show a gentle notice but still send to the server
 * for the authoritative scan.
 */
export function preScanMessage(message: string): ClientScanResult {
  const reasons: string[] = []
  const trimmed = message.trim()

  if (trimmed.length === 0) {
    return { flagged: false, reasons: [], message: '' }
  }

  for (const { pattern, reason } of SPAM_PATTERNS) {
    if (pattern.test(trimmed)) {
      reasons.push(reason)
      pattern.lastIndex = 0
    }
  }

  for (const { pattern, reason } of MALICIOUS_PATTERNS) {
    if (pattern.test(trimmed)) {
      reasons.push(reason)
      pattern.lastIndex = 0
    }
  }

  for (const { pattern, reason } of HARMFUL_PATTERNS) {
    if (pattern.test(trimmed)) {
      reasons.push(reason)
      pattern.lastIndex = 0
    }
  }

  if (hasExcessiveCaps(trimmed)) {
    reasons.push('Gentle capitalization helps your message land with clarity')
  }

  return {
    flagged: reasons.length > 0,
    reasons,
    message: reasons.length > 0
      ? 'Your message is being reviewed by the Protective Presence. Please adjust and try again.'
      : '',
  }
}

/**
 * Calls the server-side Protective Presence scanner.
 * Returns the authoritative scan result.
 */
export async function serverScanMessage(params: {
  guestEmail: string
  guestName: string
  message: string
  offeringTitle: string
}): Promise<{
  success: boolean
  flagged: boolean
  reasons: string[]
  stewardMessage?: string
  error?: string
}> {
  try {
    const response = await fetch('/api/exchange/scan-message', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    })

    const result = await response.json()
    return result
  } catch {
    // If the scanner is unreachable, allow the message to proceed.
    // The server-side guest-verify flow has its own validation.
    return { success: true, flagged: false, reasons: [] }
  }
}
