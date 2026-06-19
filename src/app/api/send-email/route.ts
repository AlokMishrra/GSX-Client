import { NextResponse } from "next/server"
import { Resend } from "resend"

export async function POST(request: Request) {
  try {
    const apiKey = process.env.RESEND_API_KEY
    if (!apiKey) {
      return NextResponse.json({ success: false, error: "Missing RESEND_API_KEY" }, { status: 500 })
    }
    const resend = new Resend(apiKey)

    const { to, subject, html, text } = await request.json()

    if (!to || !subject || !html) {
      return NextResponse.json({ success: false, error: "Missing required fields" }, { status: 400 })
    }

    const { data, error } = await resend.emails.send({
      from: "GSX Client Hub <notify@globalservicex.in>",
      to: Array.isArray(to) ? to : [to],
      subject,
      html,
      text: text || html.replace(/<[^>]*>/g, ""),
      headers: {
        "List-Unsubscribe": "<https://gscclienthub.com/login>",
        "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
        "X-Mailer": "GSX-Client-Hub/1.0",
        "X-Priority": "3",
        "X-MSMail-Priority": "Normal",
      },
    })

    if (error) {
      console.error("Resend error:", error)
      return NextResponse.json({ success: false, error: error.message }, { status: 500 })
    }

    console.log("Email sent successfully:", data?.id)
    return NextResponse.json({ success: true, id: data?.id })
  } catch (error) {
    console.error("Email send error:", error)
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 })
  }
}
