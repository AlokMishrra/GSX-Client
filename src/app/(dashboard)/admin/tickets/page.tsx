"use client"
import React, { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { PageHeader } from "@/components/layout/page-header"
import { useApp } from "@/lib/app-context"
import { FormModal, ConfirmDialog } from "@/components/shared/form-modal"
import { ViewModal } from "@/components/shared/view-modal"
import { Plus, Pencil, Trash2, Search, Eye, CheckCircle, XCircle } from "lucide-react"
import { getStatusColor, getPriorityColor, formatDate } from "@/lib/utils"
import type { Ticket, TicketStatus } from "@/types"

const statusTabs: { label: string; value: TicketStatus | "ALL" }[] = [
  { label: "All", value: "ALL" },
  { label: "Open", value: "OPEN" },
  { label: "Assigned", value: "ASSIGNED" },
  { label: "In Progress", value: "IN_PROGRESS" },
  { label: "Resolved", value: "RESOLVED" },
  { label: "Closed", value: "CLOSED" },
]

const ticketTypeOptions = [
  { label: "Bug", value: "BUG" },
  { label: "Feature", value: "FEATURE" },
  { label: "Technical", value: "TECHNICAL" },
  { label: "Billing", value: "BILLING" },
]

const priorityOptions = [
  { label: "Low", value: "LOW" },
  { label: "Medium", value: "MEDIUM" },
  { label: "High", value: "HIGH" },
  { label: "Critical", value: "CRITICAL" },
]

const statusOptions = [
  { label: "Open", value: "OPEN" },
  { label: "Assigned", value: "ASSIGNED" },
  { label: "In Progress", value: "IN_PROGRESS" },
  { label: "Resolved", value: "RESOLVED" },
  { label: "Closed", value: "CLOSED" },
]

function getFieldValue(obj: unknown, key: string): string {
  if (obj && typeof obj === "object" && key in obj) {
    const val = (obj as Record<string, unknown>)[key]
    return val == null ? "" : String(val)
  }
  return ""
}

export default function AdminTicketsPage() {
  const { tickets, addTicket, updateTicket, clients, projects } = useApp()
  const [search, setSearch] = useState("")
  const [activeTab, setActiveTab] = useState<TicketStatus | "ALL">("ALL")
  const [addOpen, setAddOpen] = useState(false)
  const [editOpen, setEditOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [viewOpen, setViewOpen] = useState(false)
  const [selected, setSelected] = useState<Ticket | null>(null)

  const filtered = tickets.filter(t => {
    const matchSearch =
      t.title.toLowerCase().includes(search.toLowerCase()) ||
      t.ticketNumber.toLowerCase().includes(search.toLowerCase()) ||
      t.description.toLowerCase().includes(search.toLowerCase())
    const matchTab = activeTab === "ALL" || t.status === activeTab
    return matchSearch && matchTab
  })

  const tabCounts = (tab: TicketStatus | "ALL") => {
    if (tab === "ALL") return tickets.length
    return tickets.filter(t => t.status === tab).length
  }

  const clientOptions = clients.map(c => ({ label: c.companyName, value: c.id }))
  const projectOptions = projects.map(p => ({ label: p.name, value: p.id }))

  const createFields = [
    { name: "title", label: "Title", required: true, placeholder: "Ticket title" },
    { name: "description", label: "Description", type: "textarea" as const, required: true, placeholder: "Describe the issue or request", colSpan: 2 },
    { name: "type", label: "Type", type: "select" as const, required: true, options: ticketTypeOptions, placeholder: "Select type" },
    { name: "priority", label: "Priority", type: "select" as const, required: true, options: priorityOptions, placeholder: "Select priority" },
    { name: "clientId", label: "Client", type: "select" as const, required: true, options: clientOptions, placeholder: "Select client" },
    { name: "projectId", label: "Project", type: "select" as const, required: true, options: projectOptions, placeholder: "Select project" },
  ]

  const editFields = [
    { name: "title", label: "Title", required: true, placeholder: "Ticket title", defaultValue: selected?.title },
    { name: "description", label: "Description", type: "textarea" as const, required: true, placeholder: "Describe the issue or request", colSpan: 2, defaultValue: selected?.description },
    { name: "status", label: "Status", type: "select" as const, required: true, options: statusOptions, defaultValue: selected?.status },
    { name: "priority", label: "Priority", type: "select" as const, required: true, options: priorityOptions, defaultValue: selected?.priority },
    { name: "type", label: "Type", type: "select" as const, required: true, options: ticketTypeOptions, defaultValue: selected?.type },
  ]

  const handleAdd = (data: Record<string, string>) => {
    addTicket({
      ticketNumber: "",
      title: data.title,
      description: data.description,
      type: data.type as Ticket["type"],
      status: "OPEN",
      priority: data.priority as Ticket["priority"],
      clientId: data.clientId,
      projectId: data.projectId,
    })
  }

  const handleEdit = (data: Record<string, string>) => {
    if (!selected) return
    updateTicket(selected.id, {
      title: data.title,
      description: data.description,
      status: data.status as TicketStatus,
      priority: data.priority as Ticket["priority"],
      type: data.type as Ticket["type"],
    })
  }

  const getClientName = (clientId: string) => {
    return clients.find(c => c.id === clientId)?.companyName || "N/A"
  }

  const getProjectName = (projectId: string) => {
    return projects.find(p => p.id === projectId)?.name || "N/A"
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Tickets"
        description="Manage support tickets and requests"
        actions={
          <Button onClick={() => setAddOpen(true)}>
            <Plus size={16} className="mr-2" /> New Ticket
          </Button>
        }
      />

      <div className="flex items-center gap-2">
        <div className="relative flex-1 max-w-sm">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <Input
            placeholder="Search tickets..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      <div className="flex gap-2 flex-wrap">
        {statusTabs.map(tab => (
          <button
            key={tab.value}
            onClick={() => setActiveTab(tab.value)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              activeTab === tab.value
                ? "bg-blue-600 text-white"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            {tab.label} ({tabCounts(tab.value)})
          </button>
        ))}
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-gray-50">
                  <th className="text-left p-4 font-medium text-gray-500">Ticket</th>
                  <th className="text-left p-4 font-medium text-gray-500">Type</th>
                  <th className="text-left p-4 font-medium text-gray-500">Status</th>
                  <th className="text-left p-4 font-medium text-gray-500">Priority</th>
                  <th className="text-left p-4 font-medium text-gray-500">Client</th>
                  <th className="text-left p-4 font-medium text-gray-500">Project</th>
                  <th className="text-left p-4 font-medium text-gray-500">Created</th>
                  <th className="text-left p-4 font-medium text-gray-500">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((t) => (
                  <tr key={t.id} className="border-b last:border-0 hover:bg-gray-50">
                    <td className="p-4">
                      <div>
                        <p className="font-mono text-xs text-gray-400">{t.id}</p>
                        <p className="font-medium">{t.title}</p>
                        <p className="text-xs text-gray-500">{t.ticketNumber}</p>
                      </div>
                    </td>
                    <td className="p-4">
                      <Badge className="bg-gray-100 text-gray-800">{t.type}</Badge>
                    </td>
                    <td className="p-4">
                      <Badge className={getStatusColor(t.status)}>{t.status.replace(/_/g, " ")}</Badge>
                    </td>
                    <td className="p-4">
                      <Badge className={getPriorityColor(t.priority)}>{t.priority}</Badge>
                    </td>
                    <td className="p-4 text-gray-600">{getClientName(t.clientId)}</td>
                    <td className="p-4 text-gray-600">{getProjectName(t.projectId)}</td>
                    <td className="p-4 text-gray-600">{formatDate(t.createdAt)}</td>
                    <td className="p-4">
                      <div className="flex gap-1">
                        <Button variant="ghost" size="sm" onClick={() => { setSelected(t); setViewOpen(true) }}>
                          <Eye size={14} />
                        </Button>
                        {t.status === "OPEN" && (
                          <Button variant="ghost" size="sm" className="text-green-600" onClick={() => updateTicket(t.id, { status: "IN_PROGRESS" })} title="Accept Ticket">
                            <CheckCircle size={14} />
                          </Button>
                        )}
                        {t.status !== "CLOSED" && t.status !== "RESOLVED" && (
                          <Button variant="ghost" size="sm" className="text-orange-600" onClick={() => updateTicket(t.id, { status: "CLOSED" })} title="Close Ticket">
                            <XCircle size={14} />
                          </Button>
                        )}
                        <Button variant="ghost" size="sm" onClick={() => { setSelected(t); setEditOpen(true) }}>
                          <Pencil size={14} />
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => { setSelected(t); setDeleteOpen(true) }}>
                          <Trash2 size={14} className="text-red-500" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={8} className="p-8 text-center text-gray-500">No tickets found</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <FormModal
        key={`add-ticket`}
        open={addOpen}
        onOpenChange={setAddOpen}
        title="Create Ticket"
        description="Log a new support ticket"
        fields={createFields}
        onSubmit={handleAdd}
        submitLabel="Create Ticket"
      />

      <FormModal
        key={`edit-ticket-${selected?.id || "none"}`}
        open={editOpen}
        onOpenChange={setEditOpen}
        title="Edit Ticket"
        description="Update ticket details"
        fields={editFields.map(f => ({
          ...f,
          defaultValue: f.defaultValue ?? getFieldValue(selected, f.name),
        }))}
        onSubmit={handleEdit}
        submitLabel="Update Ticket"
      />

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete Ticket"
        description={`Are you sure you want to delete "${selected?.title}"? This action cannot be undone.`}
        onConfirm={() => {
          if (!selected) return
          updateTicket(selected.id, { status: "CLOSED" })
          setSelected(null)
        }}
      />

      <ViewModal
        open={viewOpen}
        onOpenChange={setViewOpen}
        title={selected?.title || ""}
        subtitle={selected?.ticketNumber}
        fields={[
          { label: "Title", value: selected?.title },
          { label: "Description", value: selected?.description, type: "textarea" },
          { label: "Type", value: selected?.type, type: "badge" },
          { label: "Status", value: selected?.status, type: "status" },
          { label: "Priority", value: selected?.priority, type: "priority" },
          { label: "Client", value: selected ? getClientName(selected.clientId) : "" },
          { label: "Project", value: selected ? getProjectName(selected.projectId) : "" },
          { label: "Created", value: selected?.createdAt, type: "date" },
        ]}
      />
    </div>
  )
}
