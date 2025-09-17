// app/api/contact/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)

export async function POST(req: NextRequest) {
  try {
    const { firstName, lastName, email, subject, message } = await req.json()
    if (!email || !message) return NextResponse.json({ error: 'Missing fields' }, { status: 400 })

    await resend.emails.send({
      from: 'noreply@notifications.dillonharless.com',
      to: 'developer.dillonharless@gmail.com',
      subject: subject || 'New portfolio contact',
      replyTo: email,
      text: `From: ${firstName ?? ''} ${lastName ?? ''} <${email}>\n\n${message}`,
    })

    return NextResponse.json({ ok: true })
  } catch (e) {
    return NextResponse.json({ error: 'Failed to send' }, { status: 500 })
  }
}