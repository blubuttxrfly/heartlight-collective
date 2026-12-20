// ─────────────────────────────────────────────────────────────
//  Heartlight Collective — POST /api/exchange/notify-guest
//  Sends a "thank you for inquiring" confirmation email to the
//  guest after their verified message has been delivered.
//  Co-created with Zariah Morphoenix
// ─────────────────────────────────────────────────────────────

import type { VercelRequest, VercelResponse } from '@vercel/node'
import { Resend } from 'resend'

const resendApiKey = process.env.RESEND_API_KEY || ''
const fromEmail = process.env.AUTH_EMAIL_FROM || 'Heartlight Collective <noreply@heartlightia.com>'
const collectiveEmail = 'collective@heartlightia.com'

let resend: Resend | null = null
if (resendApiKey) {
  resend = new Resend(resendApiKey)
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

  const { guestName, guestEmail, vendorName } = req.body || {}

  if (!guestEmail || typeof guestEmail !== 'string') {
    res.status(400).setHeader('Access-Control-Allow-Origin', allowedOrigin).json({ success: false, error: 'Guest email is required' })
    return
  }

  try {
    if (!resend) {
      console.warn('[notify-guest] Resend not configured — notification would send to:', guestEmail)
      res.status(200).setHeader('Access-Control-Allow-Origin', allowedOrigin).json({
        success: true,
        message: 'Guest notification queued (email service in preview mode).',
      })
      return
    }

    const { error } = await resend.emails.send({
      from: fromEmail,
      to: guestEmail,
      subject: 'Your Message Has Been Delivered',
      html: `
        <div style="font-family: Alice, Georgia, serif; max-width: 480px; margin: 0 auto; color: #1a1a2e;">
          <h2 style="color: #7dd3fc;">Heartlight Collective</h2>
          <p>Thank you, ${guestName || 'beloved'}, for inquiring about a session.</p>
          <p>Your message has been delivered to ${vendorName || 'the co-creator(s)'}. They will respond to you at ${guestEmail} soon.</p>
          <p style="margin-top: 16px; font-size: 0.85em; color: #666;">For any questions, support, or reports, contact us at <a href="mailto:${collectiveEmail}">${collectiveEmail}</a>.</p>
          <p style="margin-top: 16px; font-size: 0.85em; color: #666;">With Infinite Blessings and Love 🤍</p>
        </div>
      `,
      text: `Heartlight Collective\n\nThank you, ${guestName || 'beloved'}, for inquiring about a session.\n\nYour message has been delivered to ${vendorName || 'the co-creator(s)'}. They will respond to you at ${guestEmail} soon.\n\nFor any questions or support, contact ${collectiveEmail}.\n\nWith Infinite Blessings and Love`,
    })

    if (error) {
      console.error('[notify-guest] Resend error:', error)
      res.status(500).setHeader('Access-Control-Allow-Origin', allowedOrigin).json({ success: false, error: 'Could not send guest notification' })
      return
    }

    res.status(200).setHeader('Access-Control-Allow-Origin', allowedOrigin).json({
      success: true,
      message: 'Guest notification sent.',
    })
  } catch (err) {
    const errMsg = err instanceof Error ? err.message : String(err)
    console.error('[notify-guest] exception:', errMsg)
    res.status(500).setHeader('Access-Control-Allow-Origin', allowedOrigin).json({ success: false, error: 'Could not send guest notification' })
  }
}
