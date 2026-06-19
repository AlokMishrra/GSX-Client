const COLORS = {
  primary: "#1e40af",
  primaryDark: "#1e3a8a",
  success: "#059669",
  successBg: "#ecfdf5",
  warning: "#d97706",
  warningBg: "#fffbeb",
  danger: "#dc2626",
  dangerBg: "#fef2f2",
  gray: "#6b7280",
  grayBg: "#f9fafb",
  border: "#e5e7eb",
  text: "#1f2937",
  textLight: "#4b5563",
}

function roleBadgeHtml(role?: string): string {
  if (!role || role === "CLIENT") return ""
  const label = role.replace(/_/g, " ").toLowerCase().replace(/\b\w/g, c => c.toUpperCase())
  return `<span style="display:inline-block;padding:2px 10px;border-radius:12px;font-size:12px;font-weight:600;background:${COLORS.primary};color:#fff;margin-left:8px;vertical-align:middle;">${label}</span>`
}

function baseLayout(subject: string, contentHtml: string, preheader?: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="X-UA-Compatible" content="IE=edge">
  <title>${subject}</title>
  <!--[if mso]>
  <noscript>
    <xml>
      <o:OfficeDocumentSettings>
        <o:PixelsPerInch>96</o:PixelsPerInch>
      </o:OfficeDocumentSettings>
    </xml>
  </noscript>
  <![endif]-->
</head>
<body style="margin:0;padding:0;background-color:#f3f4f6;font-family:Arial,Helvetica,sans-serif;-webkit-font-smoothing:antialiased;-ms-text-size-adjust:100%;-webkit-text-size-adjust:100%;">
  ${preheader ? `<div style="display:none;font-size:1px;color:#f3f4f6;line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden;">${preheader}</div>` : ""}
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#f3f4f6;">
    <tr>
      <td align="center" style="padding:24px 12px;">
        <!--[if mso]>
        <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" align="center">
        <tr>
        <td>
        <![endif]-->
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;width:100%;">

          <!-- Header -->
          <tr>
            <td style="background:linear-gradient(135deg,${COLORS.primary} 0%,${COLORS.primaryDark} 100%);padding:32px 40px;border-radius:12px 12px 0 0;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td>
                    <h1 style="margin:0;font-size:22px;font-weight:700;color:#ffffff;letter-spacing:-0.3px;">
                      <span style="color:#93c5fd;">GSX</span> Client Hub
                    </h1>
                  </td>
                  <td align="right" style="vertical-align:middle;">
                    <span style="display:inline-block;padding:4px 12px;border-radius:6px;font-size:11px;font-weight:600;background:rgba(255,255,255,0.15);color:#dbeafe;text-transform:uppercase;letter-spacing:0.5px;">
                      ${subject}
                    </span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="background-color:#ffffff;padding:40px;">
              ${contentHtml}
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color:#f9fafb;padding:24px 40px;border-radius:0 0 12px 12px;border-top:1px solid ${COLORS.border};">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td style="font-size:12px;color:${COLORS.gray};line-height:1.6;">
                    <p style="margin:0 0 8px 0;">
                      <strong style="color:${COLORS.text};">GSX Client Hub</strong> &mdash; Global ServiceX
                    </p>
                    <p style="margin:0 0 8px 0;">
                      This is an automated notification. Please do not reply to this email.
                    </p>
                    <p style="margin:0;">
                      If you no longer wish to receive these emails, you can
                      <a href="https://gscclienthub.com/unsubscribe" style="color:${COLORS.primary};text-decoration:underline;">unsubscribe here</a>.
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

        </table>
        <!--[if mso]>
        </td>
        </tr>
        </table>
        <![endif]-->
      </td>
    </tr>
  </table>
</body>
</html>`
}

function detailsTable(rows: Array<{ label: string; value: string }>): string {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:16px 0;background-color:${COLORS.grayBg};border-radius:8px;border:1px solid ${COLORS.border};overflow:hidden;">
${rows.filter(r => r.value).map(r => `    <tr>
      <td style="padding:10px 16px;font-size:13px;color:${COLORS.textLight};border-bottom:1px solid ${COLORS.border};width:40%;font-weight:500;">${r.label}</td>
      <td style="padding:10px 16px;font-size:13px;color:${COLORS.text};border-bottom:1px solid ${COLORS.border};font-weight:600;">${r.value}</td>
    </tr>`).join("\n")}
  </table>`
}

function callToAction(url: string, label: string): string {
  return `<div style="margin:24px 0 8px 0;">
    <a href="${url}" style="display:inline-block;background-color:${COLORS.primary};color:#ffffff;padding:12px 28px;border-radius:8px;text-decoration:none;font-weight:600;font-size:14px;">${label}</a>
  </div>`
}

function securityNote(text: string): string {
  return `<div style="margin:16px 0;padding:12px 16px;background-color:${COLORS.dangerBg};border-radius:8px;border-left:4px solid ${COLORS.danger};">
    <p style="margin:0;font-size:13px;color:${COLORS.danger};font-weight:500;">${text}</p>
  </div>`
}

function infoBox(title: string, text: string, color?: string): string {
  const c = color || COLORS.primary
  return `<div style="margin:16px 0;padding:16px;background-color:${COLORS.grayBg};border-radius:8px;border-left:4px solid ${c};">
    <p style="margin:0 0 4px 0;font-size:13px;font-weight:700;color:${c};">${title}</p>
    <p style="margin:0;font-size:13px;color:${COLORS.textLight};line-height:1.5;">${text}</p>
  </div>`
}

function changesBox(changes: string): string {
  return `<div style="margin:16px 0;padding:16px;background-color:${COLORS.warningBg};border-radius:8px;border-left:4px solid ${COLORS.warning};">
    <p style="margin:0 0 4px 0;font-size:13px;font-weight:700;color:${COLORS.warning};">Changes</p>
    <p style="margin:0;font-size:13px;color:${COLORS.textLight};line-height:1.5;">${changes}</p>
  </div>`
}

function paragraph(text: string, options?: { bold?: boolean; color?: string; size?: number }): string {
  const style = `margin:0 0 12px 0;font-size:${options?.size || 14}px;color:${options?.color || COLORS.text};line-height:1.6;${options?.bold ? "font-weight:700;" : ""}`
  return `<p style="${style}">${text}</p>`
}

// ====== TEMPLATES ======

export function clientCreatedTemplate(
  companyName: string,
  email: string,
  password?: string
): { subject: string; html: string } {
  return {
    subject: "Welcome to GSX Client Hub - Your Account Is Ready",
    html: baseLayout("Welcome", `
      ${paragraph("Your account has been created successfully. You can now access your projects, documents, and communications through the GSX Client Hub.")}

      <h3 style="margin:24px 0 8px 0;font-size:16px;color:${COLORS.text};">Your Account Details</h3>
      ${detailsTable([
        { label: "Company", value: companyName },
        { label: "Email", value: email },
        { label: "Password", value: password || "(contact admin)" },
      ])}

      ${callToAction("https://gscclienthub.com/login", "Login to Your Account")}

      ${securityNote("We recommend updating your access details after your first login.")}
    `, "Your GSX Client Hub account is ready. Log in to get started."),
  }
}

export function teamMemberCreatedTemplate(
  name: string,
  email: string,
  role: string,
  password?: string
): { subject: string; html: string } {
  return {
    subject: "Welcome to GSX Client Hub - Your Team Account Is Ready",
    html: baseLayout("Welcome", `
      ${paragraph("You have been added to the GSX Client Hub team. You can now access projects, tasks, and communications.")}

      <h3 style="margin:24px 0 8px 0;font-size:16px;color:${COLORS.text};">Your Account Details</h3>
      ${detailsTable([
        { label: "Name", value: name },
        { label: "Email", value: email },
        { label: "Role", value: role.replace(/_/g, " ").toLowerCase().replace(/\b\w/g, c => c.toUpperCase()) + " " + roleBadgeHtml(role) },
        { label: "Password", value: password || "(contact admin)" },
      ])}

      ${callToAction("https://gscclienthub.com/login", "Login to Your Account")}

      ${securityNote("We recommend updating your access details after your first login.")}
    `, "Your team account is ready. Log in to get started."),
  }
}

export function projectCreatedTemplate(
  projectName: string,
  description: string | undefined,
  pmName: string
): { subject: string; html: string } {
  return {
    subject: `New Project Created: ${projectName}`,
    html: baseLayout("New Project", `
      ${paragraph(`A new project <strong>${projectName}</strong> has been created${pmName ? ` and assigned to <strong>${pmName}</strong>` : ""}.`)}

      <h3 style="margin:24px 0 8px 0;font-size:16px;color:${COLORS.text};">Project Details</h3>
      ${detailsTable([
        { label: "Project Name", value: projectName },
        { label: "Project Manager", value: pmName },
        { label: "Description", value: description || "" },
      ])}

      ${callToAction("https://gscclienthub.com/dashboard", "View Project")}
    `, `New project "${projectName}" has been created.`),
  }
}

export function projectUpdatedTemplate(
  projectName: string,
  updatedBy: string,
  changes: string
): { subject: string; html: string } {
  return {
    subject: `Project Updated: ${projectName}`,
    html: baseLayout("Project Updated", `
      ${paragraph(`Project <strong>${projectName}</strong> has been updated by <strong>${updatedBy}</strong>.`)}
      ${changesBox(changes)}
      ${callToAction("https://gscclienthub.com/dashboard", "View Project")}
    `, `Project "${projectName}" was updated by ${updatedBy}.`),
  }
}

export function projectDeletedTemplate(projectName: string): { subject: string; html: string } {
  return {
    subject: `Project Removed: ${projectName}`,
    html: baseLayout("Project Removed", `
      ${paragraph(`The project <strong>${projectName}</strong> has been removed from the system.`)}
      ${paragraph("Please contact your administrator if you have any questions.")}
    `, `Project "${projectName}" has been removed.`),
  }
}

export function milestoneCreatedTemplate(
  milestoneName: string,
  dueDate: string | undefined,
  projectName: string
): { subject: string; html: string } {
  return {
    subject: `New Milestone: ${milestoneName} - ${projectName}`,
    html: baseLayout("New Milestone", `
      ${paragraph(`A new milestone has been created for project <strong>${projectName}</strong>.`)}

      <h3 style="margin:24px 0 8px 0;font-size:16px;color:${COLORS.text};">Milestone Details</h3>
      ${detailsTable([
        { label: "Milestone", value: milestoneName },
        { label: "Due Date", value: dueDate ? new Date(dueDate).toLocaleDateString() : "" },
        { label: "Project", value: projectName },
      ])}

      ${callToAction("https://gscclienthub.com/dashboard", "View Milestone")}
    `, `New milestone "${milestoneName}" in project "${projectName}".`),
  }
}

export function milestoneUpdatedTemplate(
  milestoneName: string,
  projectName: string,
  changes: string
): { subject: string; html: string } {
  return {
    subject: `Milestone Updated: ${milestoneName} - ${projectName}`,
    html: baseLayout("Milestone Updated", `
      ${paragraph(`Milestone <strong>${milestoneName}</strong> in project <strong>${projectName}</strong> has been updated.`)}
      ${changesBox(changes)}
      ${callToAction("https://gscclienthub.com/dashboard", "View Milestone")}
    `, `Milestone "${milestoneName}" was updated.`),
  }
}

export function milestoneDeletedTemplate(
  milestoneName: string,
  projectName: string
): { subject: string; html: string } {
  return {
    subject: `Milestone Removed: ${milestoneName} - ${projectName}`,
    html: baseLayout("Milestone Removed", `
      ${paragraph(`The milestone <strong>${milestoneName}</strong> has been removed from project <strong>${projectName}</strong>.`)}
      ${callToAction("https://gscclienthub.com/dashboard", "View Project")}
    `, `Milestone "${milestoneName}" was removed.`),
  }
}

export function taskAssignedTemplate(
  taskTitle: string,
  priority: string | undefined,
  dueDate: string | undefined,
  projectName: string,
  assignerName: string
): { subject: string; html: string } {
  return {
    subject: `New Task Assigned: ${taskTitle} - ${projectName}`,
    html: baseLayout("New Task", `
      ${paragraph(`<strong>${assignerName}</strong> has assigned you a new task in project <strong>${projectName}</strong>.`)}

      <h3 style="margin:24px 0 8px 0;font-size:16px;color:${COLORS.text};">Task Details</h3>
      ${detailsTable([
        { label: "Task", value: taskTitle },
        { label: "Priority", value: priority || "" },
        { label: "Due Date", value: dueDate ? new Date(dueDate).toLocaleDateString() : "" },
        { label: "Project", value: projectName },
        { label: "Assigned By", value: assignerName },
      ])}

      ${callToAction("https://gscclienthub.com/dashboard", "View Task")}
    `, `You have been assigned task "${taskTitle}" in project "${projectName}".`),
  }
}

export function taskUpdatedTemplate(
  taskTitle: string,
  projectName: string,
  updatedBy: string,
  changes: string
): { subject: string; html: string } {
  return {
    subject: `Task Updated: ${taskTitle} - ${projectName}`,
    html: baseLayout("Task Updated", `
      ${paragraph(`Task <strong>${taskTitle}</strong> in project <strong>${projectName}</strong> has been updated by <strong>${updatedBy}</strong>.`)}
      ${changesBox(changes)}
      ${callToAction("https://gscclienthub.com/dashboard", "View Task")}
    `, `Task "${taskTitle}" was updated.`),
  }
}

export function taskDeletedTemplate(
  taskName: string,
  projectName: string
): { subject: string; html: string } {
  return {
    subject: `Task Removed: ${taskName} - ${projectName}`,
    html: baseLayout("Task Removed", `
      ${paragraph(`The task <strong>${taskName}</strong> has been removed from project <strong>${projectName}</strong>.`)}
      ${callToAction("https://gscclienthub.com/dashboard", "View Project")}
    `, `Task "${taskName}" was removed.`),
  }
}

export function approvalRequestedTemplate(
  approvalTitle: string,
  approvalType: string,
  projectName: string,
  requesterName: string
): { subject: string; html: string } {
  return {
    subject: `Approval Requested: ${approvalTitle} - ${projectName}`,
    html: baseLayout("Approval Request", `
      ${paragraph(`<strong>${requesterName}</strong> has requested your approval for a ${approvalType.toLowerCase()} in project <strong>${projectName}</strong>.`)}

      <div style="margin:16px 0;padding:16px;background-color:${COLORS.warningBg};border-radius:8px;border-left:4px solid ${COLORS.warning};">
        <p style="margin:0 0 4px 0;font-size:13px;font-weight:700;color:${COLORS.warning};">Action Required</p>
        <p style="margin:0;font-size:13px;color:${COLORS.textLight};line-height:1.5;">Please review and respond to this request.</p>
      </div>

      ${detailsTable([
        { label: "Title", value: approvalTitle },
        { label: "Type", value: approvalType },
        { label: "Project", value: projectName },
        { label: "Requested By", value: requesterName },
      ])}

      ${callToAction("https://gscclienthub.com/dashboard", "Review Approval")}
    `, `Approval requested for "${approvalTitle}" by ${requesterName}.`),
  }
}

export function approvalDecidedTemplate(
  approvalTitle: string,
  isApproved: boolean,
  projectName: string,
  decidedBy: string,
  comments?: string
): { subject: string; html: string } {
  const statusText = isApproved ? "Approved" : "Rejected"
  return {
    subject: `Approval ${statusText}: ${approvalTitle} - ${projectName}`,
    html: baseLayout(`Approval ${statusText}`, `
      ${paragraph(`Your approval request <strong>${approvalTitle}</strong> for project <strong>${projectName}</strong> has been <strong>${statusText.toLowerCase()}</strong> by <strong>${decidedBy}</strong>.`)}

      <div style="margin:16px 0;padding:16px;background-color:${isApproved ? COLORS.successBg : COLORS.dangerBg};border-radius:8px;border-left:4px solid ${isApproved ? COLORS.success : COLORS.danger};">
        <p style="margin:0 0 4px 0;font-size:13px;font-weight:700;color:${isApproved ? COLORS.success : COLORS.danger};">Result: ${statusText}</p>
        ${comments ? `<p style="margin:4px 0 0 0;font-size:13px;color:${COLORS.textLight};line-height:1.5;">${comments}</p>` : ""}
      </div>

      ${callToAction("https://gscclienthub.com/dashboard", "View Details")}
    `, `Your approval for "${approvalTitle}" was ${statusText.toLowerCase()}.`),
  }
}

export function invoiceCreatedTemplate(
  invoiceNumber: string,
  invoiceType: string,
  totalAmount: number,
  dueDate: string,
  projectName: string
): { subject: string; html: string } {
  return {
    subject: `New Invoice: ${invoiceNumber} - ${projectName}`,
    html: baseLayout("New Invoice", `
      ${paragraph(`A new invoice has been created for project <strong>${projectName}</strong>.`)}

      <h3 style="margin:24px 0 8px 0;font-size:16px;color:${COLORS.text};">Invoice Details</h3>
      ${detailsTable([
        { label: "Invoice Number", value: invoiceNumber },
        { label: "Type", value: invoiceType },
        { label: "Amount", value: `$${totalAmount.toLocaleString()}` },
        { label: "Due Date", value: dueDate ? new Date(dueDate).toLocaleDateString() : "" },
        { label: "Project", value: projectName },
      ])}

      ${callToAction("https://gscclienthub.com/dashboard", "View Invoice")}
    `, `New invoice ${invoiceNumber} for $${totalAmount.toLocaleString()}.`),
  }
}

export function invoiceUpdatedTemplate(
  invoiceNumber: string,
  totalAmount: number,
  status: string,
  projectName: string,
  updatedBy: string,
  changes: string
): { subject: string; html: string } {
  return {
    subject: `Invoice Updated: ${invoiceNumber} - ${projectName}`,
    html: baseLayout("Invoice Updated", `
      ${paragraph(`Invoice <strong>${invoiceNumber}</strong> for project <strong>${projectName}</strong> has been updated by <strong>${updatedBy}</strong>.`)}

      ${detailsTable([
        { label: "Invoice #", value: invoiceNumber },
        { label: "Amount", value: `$${totalAmount.toLocaleString()}` },
        { label: "Status", value: status },
      ])}

      ${changesBox(changes)}
      ${callToAction("https://gscclienthub.com/dashboard", "View Invoice")}
    `, `Invoice ${invoiceNumber} was updated.`),
  }
}

export function invoiceDeletedTemplate(
  invoiceNumber: string,
  projectName: string
): { subject: string; html: string } {
  return {
    subject: `Invoice Removed: ${invoiceNumber} - ${projectName}`,
    html: baseLayout("Invoice Removed", `
      ${paragraph(`Invoice <strong>${invoiceNumber}</strong> for project <strong>${projectName}</strong> has been removed.`)}
      ${paragraph("Please contact your administrator if you have any questions.")}
    `, `Invoice ${invoiceNumber} was removed.`),
  }
}

export function paymentReceivedTemplate(
  amount: number,
  method: string | undefined,
  date: string | undefined,
  projectName: string
): { subject: string; html: string } {
  return {
    subject: `Payment Received: $${amount.toLocaleString()} - ${projectName}`,
    html: baseLayout("Payment Received", `
      <div style="margin:0 0 16px 0;padding:20px;background-color:${COLORS.successBg};border-radius:8px;border-left:4px solid ${COLORS.success};text-align:center;">
        <p style="margin:0;font-size:32px;font-weight:700;color:${COLORS.success};">$${amount.toLocaleString()}</p>
        <p style="margin:4px 0 0 0;font-size:14px;color:${COLORS.textLight};">Payment Received</p>
      </div>

      ${paragraph(`A payment has been received for project <strong>${projectName}</strong>.`)}

      ${detailsTable([
        { label: "Amount", value: `$${amount.toLocaleString()}` },
        { label: "Method", value: method || "" },
        { label: "Date", value: date ? new Date(date).toLocaleDateString() : "" },
        { label: "Project", value: projectName },
      ])}

      ${callToAction("https://gscclienthub.com/dashboard", "View Payment")}
    `, `Payment of $${amount.toLocaleString()} received for project "${projectName}".`),
  }
}

export function documentRequestedTemplate(
  documentName: string,
  category: string,
  description: string | undefined,
  projectName: string
): { subject: string; html: string } {
  return {
    subject: `Document Requested: ${documentName} - ${projectName}`,
    html: baseLayout("Document Request", `
      ${paragraph(`A document has been requested for project <strong>${projectName}</strong>.`)}

      <div style="margin:16px 0;padding:16px;background-color:${COLORS.warningBg};border-radius:8px;border-left:4px solid ${COLORS.warning};">
        <p style="margin:0 0 4px 0;font-size:13px;font-weight:700;color:${COLORS.warning};">Action Required</p>
        <p style="margin:0;font-size:13px;color:${COLORS.textLight};line-height:1.5;">Please upload the requested document.</p>
      </div>

      ${detailsTable([
        { label: "Document", value: documentName },
        { label: "Category", value: category },
        { label: "Instructions", value: description || "No additional instructions" },
        { label: "Project", value: projectName },
      ])}

      ${callToAction("https://gscclienthub.com/dashboard", "Upload Document")}
    `, `Document "${documentName}" has been requested for project "${projectName}".`),
  }
}

export function documentUploadedTemplate(
  documentName: string,
  category: string,
  version: number,
  uploaderName: string,
  projectName: string
): { subject: string; html: string } {
  return {
    subject: `Document Uploaded: ${documentName} - ${projectName}`,
    html: baseLayout("Document Uploaded", `
      ${paragraph(`<strong>${uploaderName}</strong> has uploaded a document for project <strong>${projectName}</strong>.`)}

      ${detailsTable([
        { label: "Document", value: documentName },
        { label: "Category", value: category },
        { label: "Version", value: `v${version}` },
        { label: "Uploaded By", value: uploaderName },
        { label: "Project", value: projectName },
      ])}

      ${callToAction("https://gscclienthub.com/dashboard", "View Document")}
    `, `Document "${documentName}" was uploaded for project "${projectName}".`),
  }
}

export function documentApprovedTemplate(
  documentName: string,
  projectName: string
): { subject: string; html: string } {
  return {
    subject: `Document Approved: ${documentName} - ${projectName}`,
    html: baseLayout("Document Approved", `
      <div style="margin:0 0 16px 0;padding:16px;background-color:${COLORS.successBg};border-radius:8px;border-left:4px solid ${COLORS.success};">
        <p style="margin:0;font-size:14px;font-weight:600;color:${COLORS.success};">Document has been approved</p>
      </div>

      ${paragraph(`Your document <strong>${documentName}</strong> for project <strong>${projectName}</strong> has been approved.`)}

      ${detailsTable([
        { label: "Document", value: documentName },
        { label: "Status", value: "Approved" },
        { label: "Project", value: projectName },
      ])}

      ${callToAction("https://gscclienthub.com/dashboard", "View Document")}
    `, `Document "${documentName}" was approved.`),
  }
}

export function documentRejectedTemplate(
  documentName: string,
  projectName: string,
  rejectionReason: string
): { subject: string; html: string } {
  return {
    subject: `Document Rejected: ${documentName} - ${projectName}`,
    html: baseLayout("Document Rejected", `
      <div style="margin:0 0 16px 0;padding:16px;background-color:${COLORS.dangerBg};border-radius:8px;border-left:4px solid ${COLORS.danger};">
        <p style="margin:0;font-size:14px;font-weight:600;color:${COLORS.danger};">Document has been rejected</p>
      </div>

      ${paragraph(`Your document <strong>${documentName}</strong> for project <strong>${projectName}</strong> has been rejected.`)}

      ${infoBox("Rejection Reason", rejectionReason, COLORS.danger)}

      ${paragraph("Please review the feedback and reupload the document.")}

      ${callToAction("https://gscclienthub.com/dashboard", "Reupload Document")}
    `, `Document "${documentName}" was rejected. Reason: ${rejectionReason}`),
  }
}

export function meetingScheduledTemplate(
  meetingTitle: string,
  meetingDate: string,
  meetingTime: string,
  meetingNotes: string | undefined,
  projectName: string
): { subject: string; html: string } {
  return {
    subject: `Meeting Scheduled: ${meetingTitle} - ${projectName}`,
    html: baseLayout("Meeting Scheduled", `
      ${paragraph(`A meeting has been scheduled for project <strong>${projectName}</strong>.`)}

      <h3 style="margin:24px 0 8px 0;font-size:16px;color:${COLORS.text};">Meeting Details</h3>
      ${detailsTable([
        { label: "Title", value: meetingTitle },
        { label: "Date", value: meetingDate ? new Date(meetingDate).toLocaleDateString() : "" },
        { label: "Time", value: meetingTime },
        { label: "Project", value: projectName },
      ])}

      ${meetingNotes ? infoBox("Notes", meetingNotes) : ""}

      ${callToAction("https://gscclienthub.com/dashboard", "View Meeting")}
    `, `Meeting "${meetingTitle}" scheduled for ${meetingDate ? new Date(meetingDate).toLocaleDateString() : ""}.`),
  }
}

export function ticketCreatedTemplate(
  ticketTitle: string,
  ticketType: string,
  priority: string,
  status: string,
  projectName: string
): { subject: string; html: string } {
  return {
    subject: `New Ticket: ${ticketTitle} - ${projectName}`,
    html: baseLayout("New Ticket", `
      ${paragraph(`A new support ticket has been created for project <strong>${projectName}</strong>.`)}

      ${detailsTable([
        { label: "Title", value: ticketTitle },
        { label: "Type", value: ticketType },
        { label: "Priority", value: priority },
        { label: "Status", value: status },
        { label: "Project", value: projectName },
      ])}

      ${callToAction("https://gscclienthub.com/dashboard", "View Ticket")}
    `, `New ticket "${ticketTitle}" created for project "${projectName}".`),
  }
}

export function ticketUpdatedTemplate(
  ticketTitle: string,
  ticketNumber: string,
  status: string,
  projectName: string,
  updatedBy: string,
  changes: string
): { subject: string; html: string } {
  return {
    subject: `Ticket Updated: ${ticketNumber} - ${projectName}`,
    html: baseLayout("Ticket Updated", `
      ${paragraph(`Ticket <strong>${ticketNumber}</strong> for project <strong>${projectName}</strong> has been updated by <strong>${updatedBy}</strong>.`)}

      ${detailsTable([
        { label: "Ticket #", value: ticketNumber },
        { label: "Title", value: ticketTitle },
        { label: "Status", value: status },
      ])}

      ${changesBox(changes)}
      ${callToAction("https://gscclienthub.com/dashboard", "View Ticket")}
    `, `Ticket ${ticketNumber} was updated.`),
  }
}

export function teamAssignedTemplate(
  projectName: string,
  role: string,
  assignedBy: string
): { subject: string; html: string } {
  return {
    subject: `Team Assignment: ${projectName} - GSX Client Hub`,
    html: baseLayout("Team Assignment", `
      ${paragraph(`You have been assigned to project <strong>${projectName}</strong> as <strong>${role}</strong> by <strong>${assignedBy}</strong>.`)}

      ${detailsTable([
        { label: "Project", value: projectName },
        { label: "Your Role", value: role.replace(/_/g, " ").toLowerCase().replace(/\b\w/g, c => c.toUpperCase()) + " " + roleBadgeHtml(role) },
        { label: "Assigned By", value: assignedBy },
      ])}

      ${callToAction("https://gscclienthub.com/dashboard", "View Project")}
    `, `You have been assigned to project "${projectName}".`),
  }
}

export function teamRemovedTemplate(projectName: string): { subject: string; html: string } {
  return {
    subject: `Removed from Project: ${projectName}`,
    html: baseLayout("Removed from Project", `
      ${paragraph(`You have been removed from project <strong>${projectName}</strong>.`)}
      ${paragraph("Please contact your administrator if you have any questions.")}
    `, `You have been removed from project "${projectName}".`),
  }
}

export function deliverableUpdatedTemplate(
  deliverableName: string,
  projectName: string,
  changes: string
): { subject: string; html: string } {
  return {
    subject: `Deliverable Updated: ${deliverableName} - ${projectName}`,
    html: baseLayout("Deliverable Updated", `
      ${paragraph(`Deliverable <strong>${deliverableName}</strong> in project <strong>${projectName}</strong> has been updated.`)}
      ${changesBox(changes)}
      ${callToAction("https://gscclienthub.com/dashboard", "View Deliverable")}
    `, `Deliverable "${deliverableName}" was updated.`),
  }
}

export function clientUpdatedTemplate(
  clientName: string,
  changes: string
): { subject: string; html: string } {
  return {
    subject: `Client Information Updated: ${clientName}`,
    html: baseLayout("Client Updated", `
      ${paragraph(`Client information for <strong>${clientName}</strong> has been updated.`)}
      ${changesBox(changes)}
      ${callToAction("https://gscclienthub.com/dashboard", "View Client")}
    `, `Client information for "${clientName}" was updated.`),
  }
}

export function reportCreatedTemplate(
  reportTitle: string,
  reportDate: string,
  projectName: string,
  authorName: string
): { subject: string; html: string } {
  return {
    subject: `New Daily Report: ${reportTitle} - ${projectName}`,
    html: baseLayout("New Report", `
      ${paragraph(`<strong>${authorName}</strong> has submitted a daily report for project <strong>${projectName}</strong>.`)}

      ${detailsTable([
        { label: "Report", value: reportTitle },
        { label: "Date", value: reportDate ? new Date(reportDate).toLocaleDateString() : "" },
        { label: "Project", value: projectName },
        { label: "Author", value: authorName },
      ])}

      ${callToAction("https://gscclienthub.com/dashboard", "View Report")}
    `, `New daily report "${reportTitle}" by ${authorName}.`),
  }
}

export function messageNotificationTemplate(
  messageContent: string,
  senderName: string,
  channelName: string
): { subject: string; html: string } {
  return {
    subject: `New Message from ${senderName} in ${channelName}`,
    html: baseLayout("New Message", `
      ${paragraph(`<strong>${senderName}</strong> sent a message in <strong>${channelName}</strong>.`)}

      <div style="margin:16px 0;padding:16px;background-color:${COLORS.grayBg};border-radius:8px;border:1px solid ${COLORS.border};">
        <p style="margin:0;font-size:14px;color:${COLORS.text};font-style:italic;line-height:1.5;">"${messageContent}"</p>
      </div>

      ${callToAction("https://gscclienthub.com/dashboard", "View Conversation")}
    `, `New message from ${senderName} in ${channelName}.`),
  }
}

export function notificationTemplate(
  title: string,
  message: string,
  type: "info" | "success" | "warning" | "error" = "info"
): { subject: string; html: string } {
  const colorMap = {
    info: COLORS.primary,
    success: COLORS.success,
    warning: COLORS.warning,
    error: COLORS.danger,
  }
  const color = colorMap[type]
  const label = type.charAt(0).toUpperCase() + type.slice(1)

  return {
    subject: `${title} - GSX Client Hub`,
    html: baseLayout(label, `
      <div style="margin:0 0 16px 0;padding:16px;background-color:${color}08;border-radius:8px;border-left:4px solid ${color};">
        <p style="margin:0;font-size:14px;font-weight:600;color:${color};">${title}</p>
      </div>
      <div style="margin:16px 0;padding:16px;background-color:${COLORS.grayBg};border-radius:8px;">
        <p style="margin:0;font-size:14px;color:${COLORS.text};line-height:1.6;white-space:pre-wrap;">${message}</p>
      </div>
      ${callToAction("https://gscclienthub.com/dashboard", "View Notification")}
    `, title),
  }
}
