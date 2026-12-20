// ─────────────────────────────────────────────────────────────
//  Heartlight Collective — GET /api/exchange/confirm-guest
//  Verifies a guest's email token and delivers their message
//  to the co-creator(s). Sends confirmation email to the guest.
//  Co-created with Zariah Morphoenix
// ─────────────────────────────────────────────────────────────

import type { VercelRequest, VercelResponse } from '@vercel/node'

const collectiveEmail = 'collective@heartlightia.com'

// Shared store reference (in production this uses Redis)
// This endpoint is deployed in the same serverless function group
// so it shares the in-memory store with guest-verify when on the same instance
// For production, migrate to Upstash Redis keys:
//   hlc:guest_verify:{token} -> { email, payload, createdAt }
//   hlc:guest_rate:{email} -> count
declare const globalThis: any

function getVerificationStore(): Map<string, { email: string; payload: any; createdAt: string }> {
  if (!globalThis.__hlcGuestVerifyStore) {
    globalThis.__hlcGuestVerifyStore = new Map()
  }
  return globalThis.__hlcGuestVerifyStore
}

export default async function handler(req: VercelRequest, res: VercelResponse): Promise<void> {
  if (req.method !== 'GET') {
    res.status(405).json({ success: false, error: 'Method not allowed' })
    return
  }

  const { token } = req.query || {}

  if (!token || typeof token !== 'string') {
    res.status(400).json({ success: false, error: 'Verification token is required' })
    return
  }

  const store = getVerificationStore()
  const entry = store.get(token)

  if (!entry) {
    res.status(200).json({
      success: false,
      error: 'This verification link has expired or already been used. Please submit your request again.',
    })
    return
  }

  // Check if expired (24 hours)
  const ageMs = Date.now() - new Date(entry.createdAt).getTime()
  if (ageMs > 24 * 60 * 60 * 1000) {
    store.delete(token)
    res.status(200).json({
      success: false,
      error: 'This verification link has expired. Please submit your request again.',
    })
    return
  }

  const { payload } = entry

  // Delete the token so it can only be used once
  store.delete(token)

  // ── Protective Presence scan before delivery ──
  const scanResponse = await fetch(`${(req.headers as any).origin || 'https://heartlight.heartlightia.com'}/api/exchange/scan-message`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      guestEmail: payload.guestEmail,
      guestName: payload.guestName,
      message: payload.message,
      offeringTitle: payload.offeringTitle,
    }),
  }).catch(() => null)

  const scanResult = scanResponse ? await scanResponse.json().catch(() => null) : null

  if (scanResult?.flagged) {
    // Message held for Steward review — do not deliver
    res.status(200).setHeader('Content-Type', 'text/html').send(`
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Message Under Review — Heartlight Collective</title>
        <style>
          body { font-family: Alice, Georgia, serif; background: #0a0a0f; color: #f0f8ff; display: flex; align-items: center; justify-content: center; min-height: 100vh; margin: 0; }
          .container { max-width: 480px; text-align: center; padding: 2rem; }
          h1 { color: #fbbf24; font-size: 1.75rem; }
          p { color: #c4b5fd; line-height: 1.6; }
          a { color: #fbbf24; text-decoration: none; }
        </style>
      </head>
      <body>
        <div class="container">
          <h1>Your Message Is Being Reviewed</h1>
          <p>Your message is being reviewed by the Collective. You will receive an update soon.</p>
          <p>For any questions, support, or reports, contact us at <a href="mailto:${collectiveEmail}">${collectiveEmail}</a>.</p>
          <p style="margin-top: 2rem;">With Infinite Blessings and Love 🤍</p>
        </div>
      </body>
      </html>
    `)
    return
  }

  // ── Deliver message to co-creator(s) ──
  try {
    await fetch(`${(req.headers as any).origin || 'https://heartlight.heartlightia.com'}/api/exchange/deliver`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })

    // ── Send confirmation email to the guest ──
    await fetch(`${(req.headers as any).origin || 'https://heartlight.heartlightia.com'}/api/exchange/notify-guest`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        guestName: payload.guestName,
        guestEmail: payload.guestEmail,
        vendorName: payload.vendorName,
      }),
    })
  } catch (err) {
    console.error('[confirm-guest] delivery error:', err)
  }

  // Return a success page
  res.status(200).setHeader('Content-Type', 'text/html').send(`
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Message Delivered — Heartlight Collective</title>
      <style>
        body { font-family: Alice, Georgia, serif; background: #0a0a0f; color: #f0f8ff; display: flex; align-items: center; justify-content: center; min-height: 100vh; margin: 0; }
        .container { max-width: 480px; text-align: center; padding: 2rem; }
        h1 { color: #7dd3fc; font-size: 1.75rem; }
        p { color: #c4b5fd; line-height: 1.6; }
        a { color: #fbbf24; text-decoration: none; }
      </style>
    </head>
    <body>
      <div class="container">
        <h1>Your Message Has Been Delivered</h1>
        <p>Thank you, ${payload.guestName}, for inquiring about a session.</p>
        <p>Your message has been delivered to ${payload.vendorName}. They will respond to you at ${payload.guestEmail} soon.</p>
        <p>For any questions, support, or reports, contact us at <a href="mailto:${collectiveEmail}">${collectiveEmail}</a>.</p>
        <p style="margin-top: 2rem;">With Infinite Blessings and Love 🤍</p>
      </div>
    </body>
    </html>
  `)
}
