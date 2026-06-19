"use client"
import React, { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from "react"
import { supabase } from "./supabase"
import type {
  Project, Milestone, Task, DailyReport, Approval, Invoice, Payment,
  Document, Meeting, Ticket, Risk, ChangeRequest, Deliverable, Notification,
  AuditLog, User, Client, Message, ProjectTeam
} from "@/types"
import { sendMeetingScheduledEmail, sendClientCreatedEmail, sendMessageNotificationEmail, sendDocumentUploadedEmail, sendInvoiceCreatedEmail, sendTicketCreatedEmail, sendNotificationEmail, sendProjectCreatedEmail, sendProjectUpdatedEmail, sendProjectDeletedEmail, sendMilestoneCreatedEmail, sendMilestoneUpdatedEmail, sendMilestoneDeletedEmail, sendTaskAssignedEmail, sendTaskUpdatedEmail, sendTaskDeletedEmail, sendApprovalRequestedEmail, sendApprovalDecidedEmail, sendInvoiceUpdatedEmail, sendInvoiceDeletedEmail, sendPaymentReceivedEmail, sendDocumentApprovedEmail, sendDocumentRejectedEmail, sendTeamAssignedEmail, sendTeamRemovedEmail, sendDeliverableUpdatedEmail, sendTicketUpdatedEmail, sendClientUpdatedEmail, sendTeamMemberCreatedEmail, sendReportCreatedEmail, sendDocumentRequestedEmail } from "./email"

interface AppState {
  projects: Project[]
  milestones: Milestone[]
  tasks: Task[]
  reports: DailyReport[]
  approvals: Approval[]
  invoices: Invoice[]
  payments: Payment[]
  documents: Document[]
  meetings: Meeting[]
  tickets: Ticket[]
  risks: Risk[]
  changeRequests: ChangeRequest[]
  deliverables: Deliverable[]
  notifications: Notification[]
  auditLogs: AuditLog[]
  clients: Client[]
  teamMembers: User[]
  messages: Message[]
  projectTeams: ProjectTeam[]
  loading: boolean
}

interface AppContextType extends AppState {
  currentUserName: string
  setCurrentUserName: (name: string) => void
  refreshData: () => Promise<void>
  addProject: (p: Omit<Project, "id" | "createdAt">) => Promise<void>
  updateProject: (id: string, p: Partial<Project>) => Promise<void>
  deleteProject: (id: string) => Promise<void>
  addMilestone: (m: Omit<Milestone, "id" | "createdAt">) => Promise<void>
  updateMilestone: (id: string, m: Partial<Milestone>) => Promise<void>
  deleteMilestone: (id: string) => Promise<void>
  addTask: (t: Omit<Task, "id" | "createdAt">) => Promise<void>
  updateTask: (id: string, t: Partial<Task>) => Promise<void>
  deleteTask: (id: string) => Promise<void>
  addReport: (r: Omit<DailyReport, "id" | "createdAt">) => Promise<void>
  addApproval: (a: Omit<Approval, "id" | "createdAt">) => Promise<void>
  updateApproval: (id: string, a: Partial<Approval>) => Promise<void>
  addInvoice: (i: Omit<Invoice, "id" | "createdAt">) => Promise<void>
  updateInvoice: (id: string, i: Partial<Invoice>) => Promise<void>
  deleteInvoice: (id: string) => Promise<void>
  addPayment: (p: Omit<Payment, "id" | "createdAt">) => Promise<void>
  addDocument: (d: Omit<Document, "id" | "createdAt">, createdByClientId?: string) => Promise<void>
  updateDocument: (id: string, d: Partial<Document>) => Promise<void>
  deleteDocument: (id: string) => Promise<void>
  addMeeting: (m: Omit<Meeting, "id" | "createdAt">, createdByClientId?: string) => Promise<void>
  deleteMeeting: (id: string) => Promise<void>
  addTicket: (t: Omit<Ticket, "id" | "createdAt">, createdByClientId?: string) => Promise<void>
  updateTicket: (id: string, t: Partial<Ticket>) => Promise<void>
  addClient: (c: Omit<Client, "id" | "createdAt"> & { password?: string }) => Promise<void>
  updateClient: (id: string, c: Partial<Client>) => Promise<void>
  deleteClient: (id: string) => Promise<void>
  addTeamMember: (u: Omit<User, "id" | "createdAt"> & { id?: string; password?: string }) => Promise<void>
  updateTeamMember: (id: string, u: Partial<User>) => Promise<void>
  deleteTeamMember: (id: string) => Promise<void>
  markNotificationRead: (id: string) => Promise<void>
  markAllNotificationsRead: () => Promise<void>
  addNotification: (n: Omit<Notification, "id" | "createdAt">) => Promise<void>
  updateDeliverable: (id: string, d: Partial<Deliverable>) => Promise<void>
  addFeedback: (fb: { rating: number; review: string; suggestion: string; npsScore: number; clientId: string; projectId: string }) => Promise<void>
  addAuditLog: (log: Omit<AuditLog, "id" | "createdAt">) => Promise<void>
  addMessage: (m: Omit<Message, "id" | "createdAt">) => Promise<void>
  assignTeamMember: (projectId: string, userId: string, role?: string) => Promise<void>
  removeTeamMember: (projectId: string, userId: string) => Promise<void>
}

const AppContext = createContext<AppContextType | undefined>(undefined)

const genId = (prefix: string) => {
  const ts = Date.now().toString(36).toUpperCase()
  const rand = Math.random().toString(36).substring(2, 6).toUpperCase()
  return `GSX-${prefix.toUpperCase()}-${ts}${rand}`
}
const now = () => new Date().toISOString()

const FIELD_LABELS: Record<string, string> = {
  name: "Name", type: "Type", description: "Description", status: "Status",
  priority: "Priority", startDate: "Start Date", dueDate: "Due Date",
  endDate: "End Date", estimatedDelivery: "Estimated Delivery",
  progress: "Progress", amount: "Amount", totalAmount: "Total Amount",
  invoiceNumber: "Invoice #", mode: "Mode", date: "Date",
  title: "Title", category: "Category", ticketNumber: "Ticket #",
  version: "Version", completionPercent: "Completion",
  hoursWorked: "Hours Worked", level: "Level",
  costImpact: "Cost Impact", timelineImpact: "Timeline Impact",
  companyName: "Company", phone: "Phone", address: "Address",
  city: "City", state: "State", country: "Country", pincode: "Pincode",
  gstNumber: "GST Number", projectManagerId: "Project Manager",
  clientId: "Client", assignedToId: "Assigned To", projectId: "Project",
}

const SKIP_FIELDS = new Set(["clientId", "projectManagerId", "assignedToId", "uploadedById", "userId", "teamMemberId", "approverId", "requestedById"])

function formatChanges(p: Record<string, unknown>): string {
  return Object.entries(p)
    .filter(([k]) => !SKIP_FIELDS.has(k) && FIELD_LABELS[k])
    .map(([k, v]) => {
      const label = FIELD_LABELS[k] || k
      let val = v
      if (typeof val === "string" && /^\d{4}-\d{2}-\d{2}T/.test(val)) {
        val = new Date(val).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
      }
      return `${label}: ${val}`
    })
    .join(", ")
}

function toSnakeCase(obj: Record<string, unknown>): Record<string, unknown> {
  const result: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(obj)) {
    const snake = key.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`)
    result[snake] = value
  }
  return result
}

function toCamelCase(obj: Record<string, unknown>): Record<string, unknown> {
  const result: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(obj)) {
    const camel = key.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase())
    result[camel] = value
  }
  return result
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapRow<T>(row: any): T {
  return toCamelCase(row) as T
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapRows<T>(rows: any[] | null): T[] {
  return (rows || []).map(mapRow) as T[]
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [currentUserName, setCurrentUserName] = useState<string>("System")
  const [state, setState] = useState<AppState>({
    projects: [], milestones: [], tasks: [], reports: [], approvals: [],
    invoices: [], payments: [], documents: [], meetings: [], tickets: [],
    risks: [], changeRequests: [], deliverables: [], notifications: [],
    auditLogs: [], clients: [], teamMembers: [], messages: [], projectTeams: [], loading: true,
  })

  const fetchAll = useCallback(async () => {
    setState(s => ({ ...s, loading: true }))
    const [projectsRes, milestonesRes, tasksRes, reportsRes, approvalsRes, invoicesRes, paymentsRes, documentsRes, meetingsRes, ticketsRes, risksRes, changeRequestsRes, deliverablesRes, notificationsRes, auditLogsRes, clientsRes, teamMembersRes, messagesRes, projectTeamsRes] = await Promise.all([
      supabase.from("projects").select("*"),
      supabase.from("milestones").select("*"),
      supabase.from("tasks").select("*"),
      supabase.from("daily_reports").select("*"),
      supabase.from("approvals").select("*"),
      supabase.from("invoices").select("*"),
      supabase.from("payments").select("*"),
      supabase.from("documents").select("*"),
      supabase.from("meetings").select("*"),
      supabase.from("tickets").select("*"),
      supabase.from("risks").select("*"),
      supabase.from("change_requests").select("*"),
      supabase.from("deliverables").select("*"),
      supabase.from("notifications").select("*"),
      supabase.from("audit_logs").select("*"),
      supabase.from("clients").select("*"),
      supabase.from("users").select("*"),
      supabase.from("messages").select("*").order("created_at", { ascending: true }),
      supabase.from("project_team").select("*"),
    ])

    setState({
      projects: mapRows<Project>(projectsRes.data),
      milestones: mapRows<Milestone>(milestonesRes.data),
      tasks: mapRows<Task>(tasksRes.data),
      reports: mapRows<DailyReport>(reportsRes.data),
      approvals: mapRows<Approval>(approvalsRes.data),
      invoices: mapRows<Invoice>(invoicesRes.data),
      payments: mapRows<Payment>(paymentsRes.data),
      documents: mapRows<Document>(documentsRes.data),
      meetings: mapRows<Meeting>(meetingsRes.data),
      tickets: mapRows<Ticket>(ticketsRes.data),
      risks: mapRows<Risk>(risksRes.data),
      changeRequests: mapRows<ChangeRequest>(changeRequestsRes.data),
      deliverables: mapRows<Deliverable>(deliverablesRes.data),
      notifications: mapRows<Notification>(notificationsRes.data),
      auditLogs: mapRows<AuditLog>(auditLogsRes.data),
      clients: mapRows<Client>(clientsRes.data),
      teamMembers: mapRows<User>(teamMembersRes.data),
      messages: mapRows<Message>(messagesRes.data),
      projectTeams: mapRows<ProjectTeam>(projectTeamsRes.data),
      loading: false,
    })
  }, [])

  useEffect(() => {
    let cancelled = false
    const load = async () => {
      setState(s => ({ ...s, loading: true }))
      await fetchAll()
      if (cancelled) return
    }
    load()
    return () => { cancelled = true }
  }, [fetchAll])

  const insertRow = async (table: string, data: Record<string, unknown>) => {
    const cleaned = Object.fromEntries(Object.entries(data).filter(([, v]) => v !== undefined))
    const snakeData = toSnakeCase(cleaned)
    const { error } = await supabase.from(table).insert(snakeData)
    if (error) console.error(`Insert ${table}:`, error)
    return !error
  }

  const updateRow = async (table: string, id: string, data: Record<string, unknown>) => {
    const cleaned = Object.fromEntries(Object.entries(data).filter(([, v]) => v !== undefined))
    const snakeData = toSnakeCase(cleaned)
    const { error } = await supabase.from(table).update(snakeData).eq("id", id)
    if (error) console.error(`Update ${table}:`, error)
    return !error
  }

  const deleteRow = async (table: string, id: string) => {
    const { error } = await supabase.from(table).delete().eq("id", id)
    if (error) console.error(`Delete ${table}:`, error)
    return !error
  }

  const createNotification = async (userId: string, title: string, message: string, _type: "info" | "success" | "warning" | "error" = "info") => {
    const entry = { id: genId("NTF"), userId, title, message, type: "IN_APP" as const, read: false, createdAt: now() }
    const ok = await insertRow("notifications", entry)
    if (ok) setState(s => ({ ...s, notifications: [entry as Notification, ...s.notifications] }))
  }

  const getProjectRecipients = useCallback((projectId: string, excludeUserId?: string) => {
    const project = state.projects.find(p => p.id === projectId)
    if (!project) return []
    const recipients: Array<{ userId: string; email: string; name: string }> = []
    if (project.clientId) {
      const client = state.clients.find(c => c.id === project.clientId)
      if (client?.userId && client.userId !== excludeUserId && client.email) {
        recipients.push({ userId: client.userId, email: client.email, name: client.companyName })
      }
    }
    if (project.projectManagerId && project.projectManagerId !== excludeUserId) {
      const pm = state.teamMembers.find(t => t.id === project.projectManagerId)
      if (pm?.email) recipients.push({ userId: pm.id, email: pm.email, name: pm.name })
    }
    const assignedMembers = state.projectTeams.filter(pt => pt.projectId === projectId)
    for (const pt of assignedMembers) {
      if (pt.userId === excludeUserId) continue
      if (pt.userId === project.projectManagerId) continue
      const member = state.teamMembers.find(t => t.id === pt.userId)
      if (member?.email) recipients.push({ userId: member.id, email: member.email, name: member.name })
    }
    return recipients
  }, [state.projects, state.clients, state.teamMembers, state.projectTeams])

  const getProjectTeamRecipients = useCallback((projectId: string) => {
    const project = state.projects.find(p => p.id === projectId)
    if (!project) return []
    const recipients: Array<{ userId: string; email: string; name: string }> = []
    if (project.projectManagerId) {
      const pm = state.teamMembers.find(t => t.id === project.projectManagerId)
      if (pm?.email) recipients.push({ userId: pm.id, email: pm.email, name: pm.name })
    }
    const assignedMembers = state.projectTeams.filter(pt => pt.projectId === projectId)
    for (const pt of assignedMembers) {
      if (pt.userId === project.projectManagerId) continue
      const member = state.teamMembers.find(t => t.id === pt.userId)
      if (member?.email) recipients.push({ userId: member.id, email: member.email, name: member.name })
    }
    return recipients
  }, [state.projects, state.teamMembers, state.projectTeams])

  const addAuditLog = useCallback(async (log: Omit<AuditLog, "id" | "createdAt">) => {
    const entry = { ...log, id: genId("LOG"), createdAt: now() }
    await insertRow("audit_logs", entry)
  }, [])

  const addNotification = useCallback(async (n: Omit<Notification, "id" | "createdAt">) => {
    const entry = { ...n, id: genId("NTF"), createdAt: now() }
    const ok = await insertRow("notifications", entry)
    if (ok) {
      setState(s => ({ ...s, notifications: [{ ...entry, createdAt: entry.createdAt } as Notification, ...s.notifications] }))
      
      // Send email notification for important notifications
      if (n.userId) {
        const teamMember = state.teamMembers.find(t => t.id === n.userId)
        const client = state.clients.find(c => c.userId === n.userId)
        if (teamMember) {
          await sendNotificationEmail(n.title || "Notification", n.message || "", teamMember.email, teamMember.name, n.type as "info" | "success" | "warning" | "error" || "info")
        } else if (client?.userId) {
          await sendNotificationEmail(n.title || "Notification", n.message || "", client.email || "", client.companyName || "User", n.type as "info" | "success" | "warning" | "error" || "info")
        }
      }
    }
  }, [state.clients, state.teamMembers])

  const refreshData = useCallback(async () => { await fetchAll() }, [fetchAll])

  const value: AppContextType = {
    ...state,
    currentUserName,
    setCurrentUserName,
    refreshData,

    addProject: async (p) => {
      const project = { ...p, id: genId("PRJ"), createdAt: now() }
      const ok = await insertRow("projects", project)
      if (ok) {
        setState(s => ({ ...s, projects: [...s.projects, project as Project] }))
        await addAuditLog({ action: "Project Created", userId: p.projectManagerId || "USR-001", entityType: "Project", entityId: project.id, ipAddress: "" })
        const projectData = project as Project
        const pm = projectData.projectManagerId ? state.teamMembers.find(t => t.id === projectData.projectManagerId) : null
        if (projectData.clientId) {
          const client = state.clients.find(c => c.id === projectData.clientId)
          if (client?.userId) {
            await createNotification(client.userId, "New Project", `Project "${projectData.name}" has been created for you.`, "info")
            await sendProjectCreatedEmail(projectData, client.email || "", client.companyName, pm?.name || "")
          }
        }
        if (pm) {
          await createNotification(pm.id, "Project Assigned", `You have been assigned as PM for project "${projectData.name}".`, "info")
          await sendProjectCreatedEmail(projectData, pm.email, pm.name, pm.name)
        }
      }
    },
    updateProject: async (id, p) => {
      await updateRow("projects", id, p)
      setState(s => ({ ...s, projects: s.projects.map(x => x.id === id ? { ...x, ...p } : x) }))
      await addAuditLog({ action: "Project Updated", userId: "USR-001", entityType: "Project", entityId: id, ipAddress: "" })
      const project = state.projects.find(x => x.id === id)
      if (project) {
        const changes = formatChanges(p as Record<string, unknown>)
        const recipients = getProjectRecipients(id)
        for (const r of recipients) {
          await createNotification(r.userId, "Project Updated", `Project "${project.name}" has been updated. Changes: ${changes}`, "info")
          await sendProjectUpdatedEmail(project, r.email, r.name, currentUserName, changes)
        }
      }
    },
    deleteProject: async (id) => {
      const project = state.projects.find(x => x.id === id)
      const recipients = getProjectRecipients(id)
      await deleteRow("projects", id)
      setState(s => ({ ...s, projects: s.projects.filter(x => x.id !== id) }))
      await addAuditLog({ action: "Project Deleted", userId: "USR-001", entityType: "Project", entityId: id, ipAddress: "" })
      if (project) {
        for (const r of recipients) {
          await createNotification(r.userId, "Project Removed", `Project "${project.name}" has been removed.`, "warning")
          await sendProjectDeletedEmail(project.name, r.email, r.name)
        }
      }
    },

    addMilestone: async (m) => {
      const milestone = { ...m, id: genId("MS"), createdAt: now() }
      const ok = await insertRow("milestones", milestone)
      if (ok) {
        setState(s => ({ ...s, milestones: [...s.milestones, milestone as Milestone] }))
        const project = state.projects.find(p => p.id === m.projectId)
        if (project) {
          const recipients = getProjectRecipients(m.projectId)
          for (const r of recipients) {
            await createNotification(r.userId, "New Milestone", `Milestone "${m.name}" has been created for project "${project.name}".`, "info")
            await sendMilestoneCreatedEmail(milestone, r.email, r.name, project.name)
          }
        }
      }
    },
    updateMilestone: async (id, m) => {
      await updateRow("milestones", id, m)
      setState(s => ({ ...s, milestones: s.milestones.map(x => x.id === id ? { ...x, ...m } : x) }))
      const milestone = state.milestones.find(x => x.id === id)
      if (milestone) {
        const project = state.projects.find(p => p.id === milestone.projectId)
        if (project) {
          const changes = formatChanges(m as Record<string, unknown>)
          const recipients = getProjectRecipients(milestone.projectId)
          for (const r of recipients) {
            await createNotification(r.userId, "Milestone Updated", `Milestone "${milestone.name}" in "${project.name}" updated. Changes: ${changes}`, "info")
            await sendMilestoneUpdatedEmail(milestone, r.email, r.name, project.name, changes)
          }
        }
      }
    },
    deleteMilestone: async (id) => {
      const milestone = state.milestones.find(x => x.id === id)
      await deleteRow("milestones", id)
      setState(s => ({ ...s, milestones: s.milestones.filter(x => x.id !== id) }))
      if (milestone) {
        const project = state.projects.find(p => p.id === milestone.projectId)
        if (project) {
          const recipients = getProjectRecipients(milestone.projectId)
          for (const r of recipients) {
            await createNotification(r.userId, "Milestone Removed", `Milestone "${milestone.name}" has been removed from "${project.name}".`, "warning")
            await sendMilestoneDeletedEmail(milestone.name, r.email, r.name, project.name)
          }
        }
      }
    },

    addTask: async (t) => {
      const task = { ...t, id: genId("TSK"), createdAt: now() }
      const ok = await insertRow("tasks", task)
      if (ok) {
        setState(s => ({ ...s, tasks: [...s.tasks, task as Task] }))
        const project = state.projects.find(p => p.id === t.projectId)
        if (t.assignedToId) {
          const assignee = state.teamMembers.find(tm => tm.id === t.assignedToId)
          if (assignee) {
            await createNotification(assignee.id, "New Task Assigned", `You have been assigned task "${t.name}" in project "${project?.name || ""}".`, "info")
            await sendTaskAssignedEmail({ title: t.name, priority: t.priority, dueDate: t.dueDate }, assignee.email, assignee.name, project?.name || "", "System")
          }
        }
        if (project) {
          const recipients = getProjectRecipients(t.projectId, t.assignedToId)
          for (const r of recipients) {
            await createNotification(r.userId, "New Task Created", `Task "${t.name}" has been created in project "${project.name}".`, "info")
            await sendTaskAssignedEmail({ title: t.name, priority: t.priority, dueDate: t.dueDate }, r.email, r.name, project.name, "System")
          }
        }
      }
    },
    updateTask: async (id, t) => {
      const oldTask = state.tasks.find(x => x.id === id)
      await updateRow("tasks", id, t)
      setState(s => ({ ...s, tasks: s.tasks.map(x => x.id === id ? { ...x, ...t } : x) }))
      if (oldTask) {
        const changes = formatChanges(t as Record<string, unknown>)
        const project = state.projects.find(p => p.id === oldTask.projectId)
        if (t.assignedToId) {
          const assignee = state.teamMembers.find(tm => tm.id === t.assignedToId)
          if (assignee) {
            await createNotification(assignee.id, "Task Updated", `Task "${oldTask.name}" updated. Changes: ${changes}`, "info")
            await sendTaskUpdatedEmail({ title: oldTask.name, status: t.status }, assignee.email, assignee.name, project?.name || "", "System", changes)
          }
        }
        if (project) {
          const recipients = getProjectRecipients(oldTask.projectId, t.assignedToId)
          for (const r of recipients) {
            await createNotification(r.userId, "Task Updated", `Task "${oldTask.name}" has been updated. Changes: ${changes}`, "info")
            await sendTaskUpdatedEmail({ title: oldTask.name, status: t.status }, r.email, r.name, project.name, "System", changes)
          }
        }
      }
    },
    deleteTask: async (id) => {
      const task = state.tasks.find(x => x.id === id)
      await deleteRow("tasks", id)
      setState(s => ({ ...s, tasks: s.tasks.filter(x => x.id !== id) }))
      if (task) {
        const project = state.projects.find(p => p.id === task.projectId)
        if (project) {
          const recipients = getProjectRecipients(task.projectId, task.assignedToId)
          for (const r of recipients) {
            await createNotification(r.userId, "Task Removed", `Task "${task.name}" has been removed from "${project.name}".`, "warning")
            await sendTaskDeletedEmail(task.name, r.email, r.name, project.name)
          }
        }
      }
    },

    addReport: async (r) => {
      const report = { ...r, id: genId("RPT"), createdAt: now() }
      const ok = await insertRow("daily_reports", report)
      if (ok) {
        setState(s => ({ ...s, reports: [report as DailyReport, ...s.reports] }))
        const project = state.projects.find(p => p.id === r.projectId)
        if (project) {
          const author = state.teamMembers.find(t => t.id === r.teamMemberId)
          const recipients = getProjectRecipients(r.projectId, r.teamMemberId)
          for (const rec of recipients) {
            await createNotification(rec.userId, "New Daily Report", `A daily report has been submitted for "${project.name}".`, "info")
            await sendReportCreatedEmail({ title: "Daily Report", date: report.date }, rec.email, rec.name, project.name, author?.name || "Team Member")
          }
        }
      }
    },

    addApproval: async (a) => {
      const approval = { ...a, id: genId("APR"), createdAt: now() }
      const ok = await insertRow("approvals", approval)
      if (ok) {
        setState(s => ({ ...s, approvals: [...s.approvals, approval as Approval] }))
        if (a.approverId) {
          const approver = state.teamMembers.find(tm => tm.id === a.approverId)
          if (approver) {
            const project = state.projects.find(p => p.id === a.projectId)
            await createNotification(approver.id, "Approval Requested", `Your approval is needed for "${a.title}" in "${project?.name || ""}".`, "warning")
            await sendApprovalRequestedEmail(approval, approver.email, approver.name, project?.name || "", "System")
          }
        }
      }
    },
    updateApproval: async (id, a) => {
      const old = state.approvals.find(x => x.id === id)
      const update = { ...a, decidedAt: a.status !== "PENDING" ? now() : undefined }
      await updateRow("approvals", id, update)
      setState(s => ({ ...s, approvals: s.approvals.map(x => x.id === id ? { ...x, ...a, decidedAt: update.decidedAt } : x) }))
      if (old && a.status && a.status !== "PENDING") {
        const project = state.projects.find(p => p.id === old.projectId)
        const recipients = getProjectRecipients(old.projectId, old.approverId)
        if (a.approverId) {
          const approver = state.teamMembers.find(tm => tm.id === a.approverId)
          if (approver) {
            await createNotification(approver.id, `Approval ${a.status}`, `Approval "${old.title}" has been ${a.status.toLowerCase()}.`, a.status === "APPROVED" ? "success" : "warning")
            await sendApprovalDecidedEmail({ title: old.title, status: a.status }, approver.email, approver.name, project?.name || "", currentUserName, a.comments as string)
          }
        }
        for (const r of recipients) {
          await createNotification(r.userId, `Approval ${a.status}`, `Approval "${old.title}" has been ${a.status.toLowerCase()} by Admin.`, a.status === "APPROVED" ? "success" : "warning")
          await sendApprovalDecidedEmail({ title: old.title, status: a.status }, r.email, r.name, project?.name || "", currentUserName, a.comments as string)
        }
      }
    },

    addInvoice: async (i) => {
      const invoice = { ...i, id: genId("INV"), createdAt: now() }
      const ok = await insertRow("invoices", invoice)
      if (ok) {
        const project = state.projects.find(p => p.id === i.projectId)
        const recipients = getProjectRecipients(i.projectId, undefined)
        for (const r of recipients) {
          await createNotification(r.userId, "New Invoice", `Invoice "${invoice.invoiceNumber}" has been created for "${project?.name || ""}".`, "info")
          await sendInvoiceCreatedEmail(invoice, r.email, r.name, project?.name || "")
        }
        setState(s => ({ ...s, invoices: [...s.invoices, invoice as Invoice] }))
      }
    },
    updateInvoice: async (id, i) => {
      const old = state.invoices.find(x => x.id === id)
      await updateRow("invoices", id, i)
      setState(s => ({ ...s, invoices: s.invoices.map(x => x.id === id ? { ...x, ...i } : x) }))
      if (old) {
        const changes = formatChanges(i as Record<string, unknown>)
        const project = state.projects.find(p => p.id === old.projectId)
        const recipients = getProjectRecipients(old.projectId, undefined)
        for (const r of recipients) {
          await createNotification(r.userId, "Invoice Updated", `Invoice "${old.invoiceNumber}" has been updated.`, "info")
          await sendInvoiceUpdatedEmail({ ...old, ...i } as { invoiceNumber: string; totalAmount: number; status: string }, r.email, r.name, project?.name || "", currentUserName, changes)
        }
      }
    },
    deleteInvoice: async (id) => {
      const invoice = state.invoices.find(x => x.id === id)
      await deleteRow("invoices", id)
      setState(s => ({ ...s, invoices: s.invoices.filter(x => x.id !== id) }))
      if (invoice) {
        const project = state.projects.find(p => p.id === invoice.projectId)
        const recipients = getProjectRecipients(invoice.projectId, undefined)
        for (const r of recipients) {
          await createNotification(r.userId, "Invoice Removed", `Invoice "${invoice.invoiceNumber}" has been removed.`, "warning")
          await sendInvoiceDeletedEmail(invoice.invoiceNumber, r.email, r.name, project?.name || "")
        }
      }
    },

    addPayment: async (p) => {
      const payment = { ...p, id: genId("PAY"), createdAt: now() }
      const ok = await insertRow("payments", payment)
      if (ok) {
        setState(s => ({ ...s, payments: [...s.payments, payment as Payment] }))
        if (p.clientId) {
          const client = state.clients.find(c => c.id === p.clientId)
          if (client?.userId) {
            const invoice = state.invoices.find(inv => inv.id === p.invoiceId)
            const project = invoice ? state.projects.find(pr => pr.id === invoice.projectId) : null
            await createNotification(client.userId, "Payment Received", `A payment of $${p.amount} has been recorded.`, "success")
            await sendPaymentReceivedEmail(payment as { amount: number; method?: string; date?: string }, client.email || "", client.companyName, project?.name || "")
          }
        }
      }
    },

    addDocument: async (d, createdByClientId) => {
      const doc = { ...d, id: genId("DOC"), createdAt: now() }
      const ok = await insertRow("documents", doc)
      if (ok) {
        const project = state.projects.find(p => p.id === d.projectId)
        if (project) {
          const recipients = createdByClientId ? getProjectTeamRecipients(d.projectId) : getProjectRecipients(d.projectId)
          for (const r of recipients) {
            if (d.status === "REQUESTED") {
              await createNotification(r.userId, "Document Requested", `A document "${d.name}" has been requested for project "${project.name}".`, "warning")
              await sendDocumentRequestedEmail(doc as { name: string; category: string; description?: string }, r.email, r.name, project.name)
            } else {
              await createNotification(r.userId, "Document Uploaded", `Document "${d.name}" has been uploaded for project "${project.name}".`, "info")
              await sendDocumentUploadedEmail(doc as { name: string; category: string; version: number }, doc.uploadedById || "", "System", r.email, r.name, project.name)
            }
          }
        }
        setState(s => ({ ...s, documents: [...s.documents, doc as Document] }))
      }
    },
    updateDocument: async (id, d) => {
      const doc = state.documents.find(x => x.id === id)
      await updateRow("documents", id, d)
      setState(s => ({ ...s, documents: s.documents.map(x => x.id === id ? { ...x, ...d } : x) }))
      if (doc) {
        const updatedDoc = { ...doc, ...d }
        const project = state.projects.find(p => p.id === updatedDoc.projectId)
        if (project) {
          const recipients = getProjectRecipients(updatedDoc.projectId)
          if (updatedDoc.fileUrl && !doc.fileUrl) {
            for (const r of recipients) {
              await createNotification(r.userId, "Document Uploaded", `Document "${updatedDoc.name}" has been uploaded.`, "info")
              await sendDocumentUploadedEmail(updatedDoc, updatedDoc.uploadedById || "", "System", r.email, r.name, project.name)
            }
          } else if (updatedDoc.status === "APPROVED" && doc.status !== "APPROVED") {
            for (const r of recipients) {
              await createNotification(r.userId, "Document Approved", `Document "${updatedDoc.name}" has been approved.`, "success")
              await sendDocumentApprovedEmail(updatedDoc, r.email, r.name, project.name)
            }
          } else if (updatedDoc.status === "REJECTED" && doc.status !== "REJECTED") {
            for (const r of recipients) {
              await createNotification(r.userId, "Document Rejected", `Document "${updatedDoc.name}" has been rejected. Reason: ${updatedDoc.rejectionReason || "No reason provided"}.`, "error")
              await sendDocumentRejectedEmail(updatedDoc, r.email, r.name, project.name, updatedDoc.rejectionReason || "")
            }
          }
        }
      }
    },
    deleteDocument: async (id) => {
      const doc = state.documents.find(x => x.id === id)
      await deleteRow("documents", id)
      setState(s => ({ ...s, documents: s.documents.filter(x => x.id !== id) }))
      if (doc) {
        const project = state.projects.find(p => p.id === doc.projectId)
        if (project) {
          const recipients = getProjectRecipients(doc.projectId)
          for (const r of recipients) {
            await createNotification(r.userId, "Document Removed", `Document "${doc.name}" has been removed from "${project.name}".`, "warning")
          }
        }
      }
    },

    addMeeting: async (m, createdByClientId) => {
      const dateIso = m.date ? new Date(m.date + "T00:00:00.000Z").toISOString() : now()
      const meeting = { ...m, date: dateIso, id: genId("MTG"), createdAt: now() }
      const ok = await insertRow("meetings", meeting)
      if (ok) {
        const project = state.projects.find(p => p.id === m.projectId)
        if (project) {
          const recipients = createdByClientId ? getProjectTeamRecipients(m.projectId) : getProjectRecipients(m.projectId)
          for (const r of recipients) {
            await createNotification(r.userId, "Meeting Scheduled", `Meeting "${m.title}" has been scheduled for "${project.name}".`, "info")
            await sendMeetingScheduledEmail(meeting, r.email, r.name, project.name)
          }
        }
        setState(s => ({ ...s, meetings: [...s.meetings, meeting as Meeting] }))
      }
    },
    deleteMeeting: async (id) => {
      const meeting = state.meetings.find(x => x.id === id)
      await deleteRow("meetings", id)
      setState(s => ({ ...s, meetings: s.meetings.filter(x => x.id !== id) }))
      if (meeting) {
        const project = state.projects.find(p => p.id === meeting.projectId)
        if (project) {
          const recipients = getProjectRecipients(meeting.projectId)
          for (const r of recipients) {
            await createNotification(r.userId, "Meeting Removed", `Meeting "${meeting.title}" has been removed from "${project.name}".`, "warning")
          }
        }
      }
    },

    addTicket: async (t, createdByClientId) => {
      const ticket = { ...t, id: genId("TKT"), ticketNumber: `GSX-TKT-${String(state.tickets.length + 1).padStart(3, "0")}`, createdAt: now() }
      const ok = await insertRow("tickets", ticket)
      if (ok) {
        const project = state.projects.find(p => p.id === t.projectId)
        const recipients = createdByClientId ? getProjectTeamRecipients(t.projectId) : getProjectRecipients(t.projectId, undefined)
        for (const r of recipients) {
          await createNotification(r.userId, "New Ticket", `Ticket "${t.title}" has been created for "${project?.name || ""}".`, "warning")
          await sendTicketCreatedEmail(ticket, r.email, r.name, project?.name || "")
        }
        setState(s => ({ ...s, tickets: [ticket as Ticket, ...s.tickets] }))
      }
    },
    updateTicket: async (id, t) => {
      const old = state.tickets.find(x => x.id === id)
      await updateRow("tickets", id, t)
      setState(s => ({ ...s, tickets: s.tickets.map(x => x.id === id ? { ...x, ...t } : x) }))
      if (old) {
        const changes = formatChanges(t as Record<string, unknown>)
        const project = state.projects.find(p => p.id === old.projectId)
        const recipients = getProjectRecipients(old.projectId, undefined)
        for (const r of recipients) {
          await createNotification(r.userId, "Ticket Updated", `Ticket "${old.title}" has been updated.`, "info")
          await sendTicketUpdatedEmail({ ...old, ...t } as { title: string; ticketNumber: string; status: string }, r.email, r.name, project?.name || "", currentUserName, changes)
        }
      }
    },

    addClient: async (c) => {
      const clientId = genId("CLI")
      const { password: _pw, ...clientData } = c
      let resolvedUserId = c.userId
      const client = { ...clientData, id: clientId, createdAt: now() }

      if (c.userId && c.email) {
        const { data: existingUser } = await supabase.from("users").select("id").eq("email", c.email).maybeSingle()
        if (existingUser) {
          resolvedUserId = existingUser.id
          await supabase.from("users").update({ name: c.companyName, role: "CLIENT" }).eq("id", existingUser.id)
        } else {
          await supabase.from("users").insert({
            id: c.userId,
            email: c.email,
            name: c.companyName,
            role: "CLIENT",
            created_at: now(),
          })
        }
      }
      client.userId = resolvedUserId || client.userId

      const ok = await insertRow("clients", client)
      if (ok) {
        if (c.email) {
          await sendClientCreatedEmail(client, c.email, c.companyName, _pw)
        }
        setState(s => ({ ...s, clients: [...s.clients, client as Client] }))
      }
    },
    updateClient: async (id, c) => {
      const old = state.clients.find(x => x.id === id)
      await updateRow("clients", id, c)
      setState(s => ({ ...s, clients: s.clients.map(x => x.id === id ? { ...x, ...c } : x) }))
      if (old?.userId) {
        const changes = formatChanges(c as Record<string, unknown>)
        await createNotification(old.userId, "Client Info Updated", `Your client information has been updated. Changes: ${changes}`, "info")
        await sendClientUpdatedEmail(old.companyName, old.email || "", old.companyName, changes)
      }
    },
    deleteClient: async (id) => {
      const client = state.clients.find(x => x.id === id)
      await deleteRow("clients", id)
      setState(s => ({ ...s, clients: s.clients.filter(x => x.id !== id) }))
      if (client?.userId) {
        await createNotification(client.userId, "Account Removed", `Your client account has been removed.`, "error")
      }
    },

    addTeamMember: async (u) => {
      const { password: _pw, ...memberData } = u
      const member = { ...memberData, id: u.id || genId("USR"), createdAt: now() }
      const ok = await insertRow("users", member)
      if (ok) {
        setState(s => ({ ...s, teamMembers: [...s.teamMembers, member as User] }))
        await sendTeamMemberCreatedEmail(member.name, member.email, currentUserName, member.role, _pw)
      }
    },
    updateTeamMember: async (id, u) => {
      await updateRow("users", id, u)
      setState(s => ({ ...s, teamMembers: s.teamMembers.map(x => x.id === id ? { ...x, ...u } : x) }))
    },
    deleteTeamMember: async (id) => {
      await deleteRow("users", id)
      setState(s => ({ ...s, teamMembers: s.teamMembers.filter(x => x.id !== id) }))
    },

    markNotificationRead: async (id) => {
      await updateRow("notifications", id, { read: true })
      setState(s => ({ ...s, notifications: s.notifications.map(n => n.id === id ? { ...n, read: true } : n) }))
    },
    markAllNotificationsRead: async () => {
      await supabase.from("notifications").update({ read: true }).neq("id", "")
      setState(s => ({ ...s, notifications: s.notifications.map(n => ({ ...n, read: true })) }))
    },

    updateDeliverable: async (id, d) => {
      const old = state.deliverables.find(x => x.id === id)
      await updateRow("deliverables", id, d)
      setState(s => ({ ...s, deliverables: s.deliverables.map(x => x.id === id ? { ...x, ...d } : x) }))
      if (old) {
        const project = state.projects.find(p => p.id === old.projectId)
        if (project) {
          const changes = formatChanges(d as Record<string, unknown>)
          const recipients = getProjectRecipients(old.projectId)
          for (const r of recipients) {
            await createNotification(r.userId, "Deliverable Updated", `Deliverable "${old.name}" updated in "${project.name}".`, "info")
            await sendDeliverableUpdatedEmail(old, r.email, r.name, project.name, changes)
          }
        }
      }
    },

    addFeedback: async (_fb) => {
      await addAuditLog({ action: "Feedback Submitted", userId: "USR-001", entityType: "Feedback", entityId: "new", ipAddress: "" })
    },

    addNotification,
    addAuditLog,

    addMessage: async (m) => {
      const message = { ...m, id: genId("MSG"), createdAt: now() }
      const ok = await insertRow("messages", message)
      if (ok) {
        const senderTeam = state.teamMembers.find(t => t.id === m.userId)
        const senderClient = state.clients.find(c => c.userId === m.userId)
        const senderName = senderTeam?.name || senderClient?.companyName || "Someone"

        if (m.channel?.startsWith("dm_")) {
          const parts = m.channel.split("_")
          if (parts.length === 3) {
            const recipientId = parts[1] === m.userId ? parts[2] : parts[1]
            const recipientTeam = state.teamMembers.find(t => t.id === recipientId)
            const recipientClient = state.clients.find(c => c.userId === recipientId)
            const recipientEmail = recipientTeam?.email || recipientClient?.email
            const recipientName = recipientTeam?.name || recipientClient?.companyName || "User"
            if (recipientEmail) {
              await createNotification(recipientId, "New Message", `You have a new direct message from ${senderName}.`, "info")
              await sendMessageNotificationEmail(message, recipientEmail, recipientName, senderName, "Direct Message")
            }
          }
        } else if (m.channel?.startsWith("project-")) {
          const projectId = m.channel.replace("project-", "")
          const recipients = getProjectRecipients(projectId, m.userId)
          for (const r of recipients) {
            await createNotification(r.userId, "New Channel Message", `${senderName} posted in #${m.channel}.`, "info")
            await sendMessageNotificationEmail(message, r.email, r.name, senderName, `#${m.channel}`)
          }
        } else {
          const allUsers = [
            ...state.teamMembers.map(t => ({ userId: t.id, email: t.email, name: t.name })),
            ...state.clients.filter(c => c.userId).map(c => ({ userId: c.userId!, email: c.email || "", name: c.companyName }))
          ]
          for (const u of allUsers) {
            if (u.userId === m.userId || !u.email) continue
            await createNotification(u.userId, "New Channel Message", `${senderName} posted in #${m.channel}.`, "info")
            await sendMessageNotificationEmail(message, u.email, u.name, senderName, `#${m.channel}`)
          }
        }
        setState(s => ({ ...s, messages: [...s.messages, message as Message] }))
      }
    },

    assignTeamMember: async (projectId, userId, role = "DEVELOPER") => {
      const entry = { id: genId("PTM"), projectId, userId, role, assignedAt: now() }
      const ok = await insertRow("project_team", entry)
      if (ok) {
        setState(s => ({ ...s, projectTeams: [...s.projectTeams, entry as ProjectTeam] }))
        const member = state.teamMembers.find(t => t.id === userId)
        const project = state.projects.find(p => p.id === projectId)
        if (member && project) {
          await createNotification(userId, "Project Assignment", `You have been assigned to project "${project.name}" as ${role}.`, "info")
          await sendTeamAssignedEmail(project.name, member.email, member.name, role, currentUserName)
        }
      }
    },
    removeTeamMember: async (projectId, userId) => {
      const member = state.teamMembers.find(t => t.id === userId)
      const project = state.projects.find(p => p.id === projectId)
      await supabase.from("project_team").delete().eq("project_id", projectId).eq("user_id", userId)
      setState(s => ({ ...s, projectTeams: s.projectTeams.filter(pt => !(pt.projectId === projectId && pt.userId === userId)) }))
      if (member && project) {
        await createNotification(userId, "Removed from Project", `You have been removed from project "${project.name}".`, "warning")
        await sendTeamRemovedEmail(project.name, member.email, member.name)
      }
    },
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const context = useContext(AppContext)
  if (!context) throw new Error("useApp must be used within AppProvider")
  return context
}
