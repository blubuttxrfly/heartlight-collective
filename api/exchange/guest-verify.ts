// ─────────────────────────────────────────────────────────────
//  Heartlight Collective — POST /api/exchange/guest-verify
//  Sends a verification email to a guest before their message
//  is delivered to co-creator(s).
//  Co-created with Zariah Morphoenix
// ─────────────────────────────────────────────────────────────

import type { VercelRequest, VercelResponse } from '@vercel/node'
import { randomBytes } from 'crypto'
import { Resend } from 'resend'

const resendApiKey = process.env.RESEND_API_KEY || ''
const fromEmail = process.env.AUTH_EMAIL_FROM || 'Heartlight Collective <noreply@heartlightia.com>'
const collectiveEmail = 'collective@heartlightia.com'

const VERIFICATION_TTL_SECONDS = 60 * 60 * 24 // 24 hours
const RATE_LIMIT_TTL_SECONDS = 60 * 60 // 1 hour
const MAX_VERIFICATIONS_PER_HOUR = 3

let resend: Resend | null = null
if (resendApiKey) {
  resend = new Resend(resendApiKey)
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

// Simple shared in-memory store for serverless (Redis preferred when available)
// Uses globalThis so both guest-verify and confirm-guest share the same map
// Production should migrate to Upstash Redis keys: hlc:guest_verify:{token}
declare const globalThis: any

function getVerificationStore(): Map<string, { email: string; payload: any; createdAt: string }> {
  if (!globalThis.__hlcGuestVerifyStore) {
    globalThis.__hlcGuestVerifyStore = new Map()
  }
  return globalThis.__hlcGuestVerifyStore
}

function getRateLimitStore(): Map<string, number> {
  if (!globalThis.__hlcGuestRateStore) {
    globalThis.__hlcGuestRateStore = new Map()
  }
  return globalThis.__hlcGuestRateStore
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

  const { guestName, guestEmail, guestPhone, preferredContactMethod, message, offeringTitle, vendorName, vendorOwnerCes } = req.body || {}

  if (!guestEmail || !isValidEmail(guestEmail)) {
    res.status(400).setHeader('Access-Control-Allow-Origin', allowedOrigin).json({ success: false, error: 'A valid email is required' })
    return
  }

  if (!message || typeof message !== 'string' || message.trim().length === 0) {
    res.status(400).setHeader('Access-Control-Allow-Origin', allowedOrigin).json({ success: false, error: 'A resonance message is required' })
    return
  }

  const normalizedEmail = guestEmail.toLowerCase().trim()

  // Rate limiting
  const rateLimitStore = getRateLimitStore()
  const currentCount = rateLimitStore.get(normalizedEmail) || 0
  if (currentCount >= MAX_VERIFICATIONS_PER_HOUR) {
    res.status(429).setHeader('Access-Control-Allow-Origin', allowedOrigin).json({
      success: false,
      error: 'Too many requests from this email. Please wait an hour and try again.',
    })
    return
  }

  // Generate verification token
  const token = randomBytes(32).toString('hex')
  const origin = (req.headers as any).origin || 'https://heartlight.heartlightia.com'
  const verifyUrl = `${origin}/api/exchange/confirm-guest?token=${token}`

  // Store the pending message payload
  const verificationStore = getVerificationStore()
  verificationStore.set(token, {
    email: normalizedEmail,
    payload: {
      guestName: guestName || 'Guest',
      guestEmail: normalizedEmail,
      guestPhone: guestPhone || undefined,
      preferredContactMethod: preferredContactMethod || 'email',
      message: message.trim(),
      offeringTitle: offeringTitle || 'an offering',
      vendorName: vendorName || 'a co-creator',
      vendorOwnerCes: vendorOwnerCes || undefined,
      collectiveBroadcast: Boolean(req.body?.collectiveBroadcast),
      createdAt: new Date().toISOString(),
    },
    createdAt: new Date().toISOString(),
  })

  // Set TTL cleanup (24 hours)
  setTimeout(() => {
    verificationStore.delete(token)
  }, VERIFICATION_TTL_SECONDS * 1000)

  // Increment rate limit
  rateLimitStore.set(normalizedEmail, currentCount + 1)
  setTimeout(() => {
    const count = rateLimitStore.get(normalizedEmail) || 0
    if (count > 0) rateLimitStore.set(normalizedEmail, count - 1)
  }, RATE_LIMIT_TTL_SECONDS * 1000)

  // Send verification email
  if (!resend) {
    console.warn('[guest-verify] Resend not configured — verification link:', verifyUrl)
    res.status(200).setHeader('Access-Control-Allow-Origin', allowedOrigin).json({
      success: true,
      message: 'Verification email queued. Please check your email to deliver your message.',
    })
    return
  }

  try {
    const { error } = await resend.emails.send({
      from: fromEmail,
      to: normalizedEmail,
      subject: 'Verify Your Message to the Heartlight Collective',
      html: `
        <div style="font-family: Alice, Georgia, serif; max-width: 480px; margin: 0 auto; color: #1a1a2e;">
          <h2 style="color: #7dd3fc;">Heartlight Collective</h2>
          <p>Thank you, ${guestName || 'beloved'}, for inquiring about <strong>${offeringTitle || 'an offering'}</strong> with ${vendorName || 'a co-creator'}.</p>
          <p>Please verify your email to deliver your message:</p>
          <a href="${verifyUrl}" style="display:inline-block; padding: 14px 24px; background:#7dd3fc; color:#0a0a0f; text-decoration:none; border-radius:999px; font-weight:600;">Verify and Deliver My Message</a>
          <p style="font-size:0.85em; color:#666; margin-top:24px;">This link expires in 24 hours. Your message will be delivered to the co-creator(s) once you verify.</p>
          <p style="font-size:0.85em; color:#666; margin-top:16px;">For any questions, support, or reports, contact us at <a href="mailto:${collectiveEmail}">${collectiveEmail}</a>.</p>
          <p style="font-size:0.75em; color:#999; word-break:break-all;">${verifyUrl}</p>
        </div>
      `,
      text: `Heartlight Collective\n\nThank you for inquiring about ${offeringTitle || 'an offering'} with ${vendorName || 'a co-creator'}.\n\nVerify your email to deliver your message:\n${verifyUrl}\n\nThis link expires in 24 hours.\n\nFor any questions or support, contact ${collectiveEmail}.`,
    })

    if (error) {
      console.error('[guest-verify] Resend error:', error)
      res.status(500).setHeader('Access-Control-Allow-Origin', allowedOrigin).json({ success: false, error: 'Could not send verification email' })
      return
    }

    res.status(200).setHeader('Access-Control-Allow-Origin', allowedOrigin).json({
      success: true,
      message: 'Please check your email to verify and deliver your message.',
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err)
    console.error('[guest-verify] exception:', message)
    res.status(500).setHeader('Access-Control-Allow-Origin', allowedOrigin).json({ success: false, error: 'Could not send verification email' })
  }
}
