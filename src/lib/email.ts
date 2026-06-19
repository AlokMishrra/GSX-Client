import { Resend } from "resend"
import {
  clientCreatedTemplate,
  teamMemberCreatedTemplate,
  projectCreatedTemplate,
  projectUpdatedTemplate,
  projectDeletedTemplate,
  milestoneCreatedTemplate,
  milestoneUpdatedTemplate,
  milestoneDeletedTemplate,
  taskAssignedTemplate,
  taskUpdatedTemplate,
  taskDeletedTemplate,
  approvalRequestedTemplate,
  approvalDecidedTemplate,
  invoiceCreatedTemplate,
  invoiceUpdatedTemplate,
  invoiceDeletedTemplate,
  paymentReceivedTemplate,
  documentRequestedTemplate,
  documentUploadedTemplate,
  documentApprovedTemplate,
  documentRejectedTemplate,
  meetingScheduledTemplate,
  ticketCreatedTemplate,
  ticketUpdatedTemplate,
  teamAssignedTemplate,
  teamRemovedTemplate,
  deliverableUpdatedTemplate,
  clientUpdatedTemplate,
  reportCreatedTemplate,
  messageNotificationTemplate,
  notificationTemplate,
} from "./email-templates"

let _resend: Resend | null = null
function getResend(): Resend {
  if (!_resend) _resend = new Resend(process.env.RESEND_API_KEY)
  return _resend
}

const isServer = typeof window === "undefined"
const LOGIN_URL = "https://gscclienthub.com/login"

function textFromHtml(html: string): string {
  return html
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim()
}

export async function sendEmail(options: {
  to: string | string[]
  subject: string
  html: string
  text?: string
}): Promise<{ success: boolean; error?: string }> {
  const toArr = Array.isArray(options.to) ? options.to : [options.to]
  const text = options.text || textFromHtml(options.html)

  if (isServer) {
    try {
      const { data, error } = await getResend().emails.send({
        from: "GSX Client Hub <notify@globalservicex.in>",
        to: toArr,
        subject: options.subject,
        html: options.html,
        text,
        headers: {
          "List-Unsubscribe": `<${LOGIN_URL}>`,
          "X-Mailer": "GSX-Client-Hub/1.0",
          "X-Priority": "3",
          "X-MSMail-Priority": "Normal",
        },
      })
      if (error) {
        console.error("Failed to send email:", error)
        return { success: false, error: error.message }
      }
      console.log("Email sent successfully:", data?.id)
      return { success: true }
    } catch (error) {
      console.error("Error sending email:", error)
      return { success: false, error: String(error) }
    }
  }

  try {
    const res = await fetch("/api/send-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        to: toArr,
        subject: options.subject,
        html: options.html,
        text,
      }),
    })
    const result = await res.json()
    if (!result.success) {
      console.error("Email API error:", result.error)
    }
    return result
  } catch (error) {
    console.error("Error calling email API:", error)
    return { success: false, error: String(error) }
  }
}

export async function sendClientCreatedEmail(
  client: { companyName: string; email?: string; role?: string },
  userEmail: string,
  _userName: string,
  password?: string
): Promise<{ success: boolean; error?: string }> {
  const t = clientCreatedTemplate(client.companyName, client.email || userEmail, password)
  return sendEmail({ to: userEmail, subject: t.subject, html: t.html })
}

export async function sendTeamMemberCreatedEmail(
  memberName: string,
  recipientEmail: string,
  _recipientName: string,
  role: string,
  password?: string
): Promise<{ success: boolean; error?: string }> {
  const t = teamMemberCreatedTemplate(memberName, recipientEmail, role, password)
  return sendEmail({ to: recipientEmail, subject: t.subject, html: t.html })
}

export async function sendProjectCreatedEmail(
  project: { name: string; description?: string },
  recipientEmail: string,
  _recipientName: string,
  pmName: string
): Promise<{ success: boolean; error?: string }> {
  const t = projectCreatedTemplate(project.name, project.description, pmName)
  return sendEmail({ to: recipientEmail, subject: t.subject, html: t.html })
}

export async function sendProjectUpdatedEmail(
  project: { name: string },
  recipientEmail: string,
  _recipientName: string,
  updatedBy: string,
  changes: string
): Promise<{ success: boolean; error?: string }> {
  const t = projectUpdatedTemplate(project.name, updatedBy, changes)
  return sendEmail({ to: recipientEmail, subject: t.subject, html: t.html })
}

export async function sendProjectDeletedEmail(
  projectName: string,
  recipientEmail: string,
  _recipientName: string
): Promise<{ success: boolean; error?: string }> {
  const t = projectDeletedTemplate(projectName)
  return sendEmail({ to: recipientEmail, subject: t.subject, html: t.html })
}

export async function sendMilestoneCreatedEmail(
  milestone: { name: string; dueDate?: string },
  recipientEmail: string,
  _recipientName: string,
  projectName: string
): Promise<{ success: boolean; error?: string }> {
  const t = milestoneCreatedTemplate(milestone.name, milestone.dueDate, projectName)
  return sendEmail({ to: recipientEmail, subject: t.subject, html: t.html })
}

export async function sendMilestoneUpdatedEmail(
  milestone: { name: string; status?: string },
  recipientEmail: string,
  _recipientName: string,
  projectName: string,
  changes: string
): Promise<{ success: boolean; error?: string }> {
  const t = milestoneUpdatedTemplate(milestone.name, projectName, changes)
  return sendEmail({ to: recipientEmail, subject: t.subject, html: t.html })
}

export async function sendMilestoneDeletedEmail(
  milestoneName: string,
  recipientEmail: string,
  _recipientName: string,
  projectName: string
): Promise<{ success: boolean; error?: string }> {
  const t = milestoneDeletedTemplate(milestoneName, projectName)
  return sendEmail({ to: recipientEmail, subject: t.subject, html: t.html })
}

export async function sendTaskAssignedEmail(
  task: { title: string; priority?: string; dueDate?: string },
  recipientEmail: string,
  _recipientName: string,
  projectName: string,
  assignerName: string
): Promise<{ success: boolean; error?: string }> {
  const t = taskAssignedTemplate(task.title, task.priority, task.dueDate, projectName, assignerName)
  return sendEmail({ to: recipientEmail, subject: t.subject, html: t.html })
}

export async function sendTaskUpdatedEmail(
  task: { title: string; status?: string },
  recipientEmail: string,
  _recipientName: string,
  projectName: string,
  updatedBy: string,
  changes: string
): Promise<{ success: boolean; error?: string }> {
  const t = taskUpdatedTemplate(task.title, projectName, updatedBy, changes)
  return sendEmail({ to: recipientEmail, subject: t.subject, html: t.html })
}

export async function sendTaskDeletedEmail(
  taskName: string,
  recipientEmail: string,
  _recipientName: string,
  projectName: string
): Promise<{ success: boolean; error?: string }> {
  const t = taskDeletedTemplate(taskName, projectName)
  return sendEmail({ to: recipientEmail, subject: t.subject, html: t.html })
}

export async function sendApprovalRequestedEmail(
  approval: { title: string; type: string },
  recipientEmail: string,
  _recipientName: string,
  projectName: string,
  requesterName: string
): Promise<{ success: boolean; error?: string }> {
  const t = approvalRequestedTemplate(approval.title, approval.type, projectName, requesterName)
  return sendEmail({ to: recipientEmail, subject: t.subject, html: t.html })
}

export async function sendApprovalDecidedEmail(
  approval: { title: string; status: string },
  recipientEmail: string,
  _recipientName: string,
  projectName: string,
  decidedBy: string,
  comments?: string
): Promise<{ success: boolean; error?: string }> {
  const t = approvalDecidedTemplate(approval.title, approval.status === "APPROVED", projectName, decidedBy, comments)
  return sendEmail({ to: recipientEmail, subject: t.subject, html: t.html })
}

export async function sendInvoiceCreatedEmail(
  invoice: { invoiceNumber: string; type: string; totalAmount: number; dueDate: string },
  clientEmail: string,
  _clientName: string,
  projectName: string
): Promise<{ success: boolean; error?: string }> {
  const t = invoiceCreatedTemplate(invoice.invoiceNumber, invoice.type, invoice.totalAmount, invoice.dueDate, projectName)
  return sendEmail({ to: clientEmail, subject: t.subject, html: t.html })
}

export async function sendInvoiceUpdatedEmail(
  invoice: { invoiceNumber: string; totalAmount: number; status: string },
  recipientEmail: string,
  _recipientName: string,
  projectName: string,
  updatedBy: string,
  changes: string
): Promise<{ success: boolean; error?: string }> {
  const t = invoiceUpdatedTemplate(invoice.invoiceNumber, invoice.totalAmount, invoice.status, projectName, updatedBy, changes)
  return sendEmail({ to: recipientEmail, subject: t.subject, html: t.html })
}

export async function sendInvoiceDeletedEmail(
  invoiceNumber: string,
  recipientEmail: string,
  _recipientName: string,
  projectName: string
): Promise<{ success: boolean; error?: string }> {
  const t = invoiceDeletedTemplate(invoiceNumber, projectName)
  return sendEmail({ to: recipientEmail, subject: t.subject, html: t.html })
}

export async function sendPaymentReceivedEmail(
  payment: { amount: number; method?: string; date?: string },
  recipientEmail: string,
  _recipientName: string,
  projectName: string
): Promise<{ success: boolean; error?: string }> {
  const t = paymentReceivedTemplate(payment.amount, payment.method, payment.date, projectName)
  return sendEmail({ to: recipientEmail, subject: t.subject, html: t.html })
}

export async function sendDocumentRequestedEmail(
  document: { name: string; category: string; description?: string },
  clientEmail: string,
  _clientName: string,
  projectName: string
): Promise<{ success: boolean; error?: string }> {
  const t = documentRequestedTemplate(document.name, document.category, document.description, projectName)
  return sendEmail({ to: clientEmail, subject: t.subject, html: t.html })
}

export async function sendDocumentUploadedEmail(
  document: { name: string; category: string; version: number },
  _uploaderEmail: string,
  uploaderName: string,
  clientEmail: string,
  _clientName: string,
  projectName: string
): Promise<{ success: boolean; error?: string }> {
  const t = documentUploadedTemplate(document.name, document.category, document.version, uploaderName, projectName)
  return sendEmail({ to: clientEmail, subject: t.subject, html: t.html })
}

export async function sendDocumentApprovedEmail(
  document: { name: string },
  recipientEmail: string,
  _recipientName: string,
  projectName: string
): Promise<{ success: boolean; error?: string }> {
  const t = documentApprovedTemplate(document.name, projectName)
  return sendEmail({ to: recipientEmail, subject: t.subject, html: t.html })
}

export async function sendDocumentRejectedEmail(
  document: { name: string },
  recipientEmail: string,
  _recipientName: string,
  projectName: string,
  rejectionReason: string
): Promise<{ success: boolean; error?: string }> {
  const t = documentRejectedTemplate(document.name, projectName, rejectionReason)
  return sendEmail({ to: recipientEmail, subject: t.subject, html: t.html })
}

export async function sendMeetingScheduledEmail(
  meeting: { title: string; date: string; time: string; notes?: string },
  clientEmail: string,
  _clientName: string,
  projectName: string
): Promise<{ success: boolean; error?: string }> {
  const t = meetingScheduledTemplate(meeting.title, meeting.date, meeting.time, meeting.notes, projectName)
  return sendEmail({ to: clientEmail, subject: t.subject, html: t.html })
}

export async function sendTicketCreatedEmail(
  ticket: { title: string; type: string; priority: string; status: string },
  clientEmail: string,
  _clientName: string,
  projectName: string
): Promise<{ success: boolean; error?: string }> {
  const t = ticketCreatedTemplate(ticket.title, ticket.type, ticket.priority, ticket.status, projectName)
  return sendEmail({ to: clientEmail, subject: t.subject, html: t.html })
}

export async function sendTicketUpdatedEmail(
  ticket: { title: string; ticketNumber: string; status: string },
  recipientEmail: string,
  _recipientName: string,
  projectName: string,
  updatedBy: string,
  changes: string
): Promise<{ success: boolean; error?: string }> {
  const t = ticketUpdatedTemplate(ticket.title, ticket.ticketNumber, ticket.status, projectName, updatedBy, changes)
  return sendEmail({ to: recipientEmail, subject: t.subject, html: t.html })
}

export async function sendTeamAssignedEmail(
  projectName: string,
  recipientEmail: string,
  _recipientName: string,
  role: string,
  assignedBy: string
): Promise<{ success: boolean; error?: string }> {
  const t = teamAssignedTemplate(projectName, role, assignedBy)
  return sendEmail({ to: recipientEmail, subject: t.subject, html: t.html })
}

export async function sendTeamRemovedEmail(
  projectName: string,
  recipientEmail: string,
  _recipientName: string
): Promise<{ success: boolean; error?: string }> {
  const t = teamRemovedTemplate(projectName)
  return sendEmail({ to: recipientEmail, subject: t.subject, html: t.html })
}

export async function sendDeliverableUpdatedEmail(
  deliverable: { name: string; status?: string },
  recipientEmail: string,
  _recipientName: string,
  projectName: string,
  changes: string
): Promise<{ success: boolean; error?: string }> {
  const t = deliverableUpdatedTemplate(deliverable.name, projectName, changes)
  return sendEmail({ to: recipientEmail, subject: t.subject, html: t.html })
}

export async function sendClientUpdatedEmail(
  clientName: string,
  recipientEmail: string,
  _recipientName: string,
  changes: string
): Promise<{ success: boolean; error?: string }> {
  const t = clientUpdatedTemplate(clientName, changes)
  return sendEmail({ to: recipientEmail, subject: t.subject, html: t.html })
}

export async function sendReportCreatedEmail(
  report: { title: string; date: string },
  recipientEmail: string,
  _recipientName: string,
  projectName: string,
  authorName: string
): Promise<{ success: boolean; error?: string }> {
  const t = reportCreatedTemplate(report.title, report.date, projectName, authorName)
  return sendEmail({ to: recipientEmail, subject: t.subject, html: t.html })
}

export async function sendMessageNotificationEmail(
  message: { content: string },
  recipientEmail: string,
  _recipientName: string,
  senderName: string,
  channelName: string
): Promise<{ success: boolean; error?: string }> {
  const t = messageNotificationTemplate(message.content, senderName, channelName)
  return sendEmail({ to: recipientEmail, subject: t.subject, html: t.html })
}

export async function sendNotificationEmail(
  title: string,
  message: string,
  recipientEmail: string,
  _recipientName: string,
  type: "info" | "success" | "warning" | "error" = "info"
): Promise<{ success: boolean; error?: string }> {
  const t = notificationTemplate(title, message, type)
  return sendEmail({ to: recipientEmail, subject: t.subject, html: t.html })
}

export async function sendMeetingRejectedEmail(
  meeting: { title: string },
  clientEmail: string,
  clientName: string,
  projectName: string,
  rejectionReason: string
): Promise<{ success: boolean; error?: string }> {
  const t = notificationTemplate(
    `Meeting Rejected: ${meeting.title}`,
    `The meeting "${meeting.title}" for project "${projectName}" has been rejected.\n\nReason: ${rejectionReason}\n\nPlease contact your project manager if you have questions.`,
    "error"
  )
  return sendEmail({ to: clientEmail, subject: t.subject, html: t.html })
}
