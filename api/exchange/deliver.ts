// ─────────────────────────────────────────────────────────────
//  Heartlight Collective — POST /api/exchange/deliver
//  Delivers a verified guest message to the co-creator(s).
//  Called by confirm-guest after email verification, or
//  independently for collective-broadcast requests.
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

export interface DeliveryPayload {
  guestName: string
  guestEmail: string
  guestPhone?: string
  preferredContactMethod: string
  message: string
  offeringTitle: string
  vendorName: string
  vendorOwnerCes?: string
  collectiveBroadcast?: boolean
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

  const payload: DeliveryPayload = req.body || {}

  if (!payload.message || typeof payload.message !== 'string' || payload.message.trim().length === 0) {
    res.status(400).setHeader('Access-Control-Allow-Origin', allowedOrigin).json({ success: false, error: 'A resonance message is required' })
    return
  }

  if (!payload.guestEmail) {
    res.status(400).setHeader('Access-Control-Allow-Origin', allowedOrigin).json({ success: false, error: 'Guest email is required' })
    return
  }

  try {
    if (!resend) {
      console.warn('[deliver] Resend not configured — message would deliver to:', payload.vendorName)
      res.status(200).setHeader('Access-Control-Allow-Origin', allowedOrigin).json({
        success: true,
        message: 'Message delivered (email service in preview mode).',
      })
      return
    }

    // Determine recipient: collective broadcast goes to collective email
    const recipient = payload.collectiveBroadcast
      ? collectiveEmail
      : payload.vendorOwnerCes
        ? `${payload.vendorName} <${payload.vendorOwnerCes}@heartlightia.com>`
        : collectiveEmail

    const subjectLine = payload.collectiveBroadcast
      ? `A being has cast a wish to the Heartlight Collective: ${payload.offeringTitle}`
      : `A being has inquired about ${payload.offeringTitle}`

    const introLine = payload.collectiveBroadcast
      ? 'A being has cast a wish to the Heartlight Collective.'
      : 'A being has inquired about a session with you.'

    const callToAction = payload.collectiveBroadcast
      ? `If you feel called to fulfill this wish, respond to ${payload.guestEmail} with your alignment.`
      : `View the message in your Collective inbox. They will respond to you at ${payload.guestEmail}.`

    const { error } = await resend.emails.send({
      from: fromEmail,
      to: recipient,
      subject: subjectLine,
      html: `
        <div style="font-family: Alice, Georgia, serif; max-width: 480px; margin: 0 auto; color: #1a1a2e;">
          <h2 style="color: #7dd3fc;">Heartlight Collective</h2>
          <p>${introLine}</p>
          <p><strong>${payload.guestName}</strong> has delivered a message regarding <strong>${payload.offeringTitle}</strong>.</p>
          <div style="background: #f5f5f5; padding: 16px; border-radius: 12px; margin: 16px 0;">
            <p style="margin: 0; white-space: pre-wrap;">${payload.message}</p>
          </div>
          <p><strong>Contact:</strong> ${payload.guestEmail}${payload.guestPhone ? ` · ${payload.guestPhone}` : ''}</p>
          <p><strong>Preferred contact method:</strong> ${payload.preferredContactMethod}</p>
          <p style="margin-top: 16px;">${callToAction}</p>
          <p style="margin-top: 24px; font-size: 0.85em; color: #666;">For any questions, support, or reports, contact <a href="mailto:${collectiveEmail}">${collectiveEmail}</a>.</p>
        </div>
      `,
      text: `Heartlight Collective\n\n${introLine}\n\n${payload.guestName} has delivered a message regarding ${payload.offeringTitle}.\n\nMessage: ${payload.message}\n\nContact: ${payload.guestEmail}${payload.guestPhone ? ' · ' + payload.guestPhone : ''}\nPreferred contact method: ${payload.preferredContactMethod}\n\n${callToAction}\n\nFor any questions or support, contact ${collectiveEmail}.`,
    })

    if (error) {
      console.error('[deliver] Resend error:', error)
      res.status(500).setHeader('Access-Control-Allow-Origin', allowedOrigin).json({ success: false, error: 'Could not deliver message' })
      return
    }

    res.status(200).setHeader('Access-Control-Allow-Origin', allowedOrigin).json({
      success: true,
      message: 'Message delivered to co-creator(s).',
    })
  } catch (err) {
    const errMsg = err instanceof Error ? err.message : String(err)
    console.error('[deliver] exception:', errMsg)
    res.status(500).setHeader('Access-Control-Allow-Origin', allowedOrigin).json({ success: false, error: 'Could not deliver message' })
  }
}
