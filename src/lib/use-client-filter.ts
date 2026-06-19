"use client"
import { useAuth } from "./auth-context"
import { useApp } from "./app-context"
import { useMemo, useCallback } from "react"

export function useClientFilter() {
  const { user } = useAuth()
  const {
    clients, projects, milestones, tasks, reports, approvals,
    invoices, payments, documents, meetings, tickets, risks,
    changeRequests, deliverables, notifications, auditLogs,
    addProject, updateProject, deleteProject,
    addMilestone, updateMilestone, deleteMilestone,
    addTask, updateTask, deleteTask,
    addReport, addApproval, updateApproval,
    addInvoice, updateInvoice, deleteInvoice,
    addPayment, addDocument, updateDocument, deleteDocument,
    addMeeting, deleteMeeting,
    addTicket, updateTicket,
    updateDeliverable, addFeedback, addAuditLog,
    addNotification, markNotificationRead, markAllNotificationsRead,
  } = useApp()

  const clientId = useMemo(() => {
    if (!user) return null
    const client = clients.find(c => c.userId === user.id || c.email === user.email)
    return client?.id || null
  }, [user, clients])

  const isClient = user?.role === "CLIENT"

  const filteredProjects = useMemo(() => {
    if (!isClient) return projects
    if (!clientId) return []
    return projects.filter(p => p.clientId === clientId)
  }, [isClient, clientId, projects])

  const projectIds = useMemo(() => new Set(filteredProjects.map(p => p.id)), [filteredProjects])

  const filteredMilestones = useMemo(() =>
    isClient ? milestones.filter(m => projectIds.has(m.projectId)) : milestones,
    [isClient, projectIds, milestones]
  )

  const filteredTasks = useMemo(() =>
    isClient ? tasks.filter(t => projectIds.has(t.projectId)) : tasks,
    [isClient, projectIds, tasks]
  )

  const filteredReports = useMemo(() =>
    isClient ? reports.filter(r => projectIds.has(r.projectId)) : reports,
    [isClient, projectIds, reports]
  )

  const filteredApprovals = useMemo(() =>
    isClient ? approvals.filter(a => projectIds.has(a.projectId)) : approvals,
    [isClient, projectIds, approvals]
  )

  const filteredInvoices = useMemo(() =>
    isClient ? invoices.filter(i => i.clientId === clientId) : invoices,
    [isClient, clientId, invoices]
  )

  const filteredPayments = useMemo(() =>
    isClient ? payments.filter(p => p.clientId === clientId) : payments,
    [isClient, clientId, payments]
  )

  const filteredDocuments = useMemo(() =>
    isClient ? documents.filter(d => projectIds.has(d.projectId)) : documents,
    [isClient, projectIds, documents]
  )

  const filteredMeetings = useMemo(() =>
    isClient ? meetings.filter(m => projectIds.has(m.projectId)) : meetings,
    [isClient, projectIds, meetings]
  )

  const filteredTickets = useMemo(() =>
    isClient ? tickets.filter(t => t.clientId === clientId) : tickets,
    [isClient, clientId, tickets]
  )

  const filteredRisks = useMemo(() =>
    isClient ? risks.filter(r => projectIds.has(r.projectId)) : risks,
    [isClient, projectIds, risks]
  )

  const filteredChangeRequests = useMemo(() =>
    isClient ? changeRequests.filter(cr => projectIds.has(cr.projectId)) : changeRequests,
    [isClient, projectIds, changeRequests]
  )

  const filteredDeliverables = useMemo(() =>
    isClient ? deliverables.filter(d => projectIds.has(d.projectId)) : deliverables,
    [isClient, projectIds, deliverables]
  )

  const filteredNotifications = useMemo(() =>
    isClient && user ? notifications.filter(n => n.userId === user.id) : notifications,
    [isClient, user, notifications]
  )

  const filteredAuditLogs = useMemo(() =>
    isClient ? auditLogs.filter(al => projectIds.has(al.entityId) || filteredProjects.some(p => p.id === al.entityId)) : auditLogs,
    [isClient, projectIds, filteredProjects, auditLogs]
  )

  const clientAddDocument = useCallback((d: Parameters<typeof addDocument>[0]) => {
    return addDocument(d, isClient && clientId ? clientId : undefined)
  }, [addDocument, isClient, clientId])

  const clientAddMeeting = useCallback((m: Parameters<typeof addMeeting>[0]) => {
    return addMeeting(m, isClient && clientId ? clientId : undefined)
  }, [addMeeting, isClient, clientId])

  const clientAddTicket = useCallback((t: Parameters<typeof addTicket>[0]) => {
    return addTicket(t, isClient && clientId ? clientId : undefined)
  }, [addTicket, isClient, clientId])

  return {
    clientId,
    isClient,
    // Filtered data
    projects: filteredProjects,
    milestones: filteredMilestones,
    tasks: filteredTasks,
    reports: filteredReports,
    approvals: filteredApprovals,
    invoices: filteredInvoices,
    payments: filteredPayments,
    documents: filteredDocuments,
    meetings: filteredMeetings,
    tickets: filteredTickets,
    risks: filteredRisks,
    changeRequests: filteredChangeRequests,
    deliverables: filteredDeliverables,
    notifications: filteredNotifications,
    auditLogs: filteredAuditLogs,
    // Unfiltered for reference
    clients,
    // CRUD operations (pass through, with client action exclusion)
    addProject, updateProject, deleteProject,
    addMilestone, updateMilestone, deleteMilestone,
    addTask, updateTask, deleteTask,
    addReport, addApproval, updateApproval,
    addInvoice, updateInvoice, deleteInvoice,
    addPayment, addDocument: clientAddDocument, updateDocument, deleteDocument,
    addMeeting: clientAddMeeting, deleteMeeting,
    addTicket: clientAddTicket, updateTicket,
    updateDeliverable, addFeedback, addAuditLog,
    addNotification, markNotificationRead, markAllNotificationsRead,
  }
}
