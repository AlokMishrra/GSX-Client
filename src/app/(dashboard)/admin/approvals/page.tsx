"use client"
import React, { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { PageHeader } from "@/components/layout/page-header"
import { useApp } from "@/lib/app-context"
import { FormModal, ConfirmDialog } from "@/components/shared/form-modal"
import { ViewModal } from "@/components/shared/view-modal"
import { formatDate, getStatusColor } from "@/lib/utils"
import { Plus, Pencil, Search, Eye, Check, X } from "lucide-react"
import type { Approval } from "@/types"

const statusTabs = ["All", "Pending", "Approved", "Rejected"] as const
const statusTabValues: Record<string, string | undefined> = {
  All: undefined,
  Pending: "PENDING",
  Approved: "APPROVED",
  Rejected: "REJECTED",
}

const approvalTypeOptions = [
  { label: "UI", value: "UI" },
  { label: "Feature", value: "FEATURE" },
  { label: "Content", value: "CONTENT" },
  { label: "Budget", value: "BUDGET" },
  { label: "Scope", value: "SCOPE" },
]

const approvalStatusOptions = [
  { label: "Pending", value: "PENDING" },
  { label: "Approved", value: "APPROVED" },
  { label: "Rejected", value: "REJECTED" },
]

const getApprovalFields = (projects: { id: string; name: string }[]) => [
  { name: "type", label: "Type", type: "select" as const, required: true, options: approvalTypeOptions },
  { name: "title", label: "Title", required: true, placeholder: "Approval title" },
  { name: "description", label: "Description", type: "textarea" as const, placeholder: "Describe what needs approval", colSpan: 2 },
  { name: "projectId", label: "Project", type: "select" as const, required: true, options: projects.map(p => ({ label: p.name, value: p.id })) },
]

const getEditFields = () => [
  { name: "status", label: "Status", type: "select" as const, required: true, options: approvalStatusOptions },
  { name: "comments", label: "Comments", type: "textarea" as const, placeholder: "Add comments", colSpan: 2 },
]

function getFieldValue(obj: unknown, key: string): string {
  if (obj && typeof obj === "object" && key in obj) {
    const val = (obj as Record<string, unknown>)[key]
    return val == null ? "" : String(val)
  }
  return ""
}

export default function AdminApprovalsPage() {
  const { approvals, projects, addApproval, updateApproval } = useApp()
  const [search, setSearch] = useState("")
  const [activeTab, setActiveTab] = useState<string>("All")
  const [addOpen, setAddOpen] = useState(false)
  const [editOpen, setEditOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [viewOpen, setViewOpen] = useState(false)
  const [selected, setSelected] = useState<Approval | null>(null)

  const filtered = approvals.filter(a => {
    const matchesSearch =
      a.title.toLowerCase().includes(search.toLowerCase()) ||
      a.type.toLowerCase().includes(search.toLowerCase()) ||
      a.status.toLowerCase().includes(search.toLowerCase())
    const matchesTab = !statusTabValues[activeTab] || a.status === statusTabValues[activeTab]
    return matchesSearch && matchesTab
  })

  const getProjectName = (projectId: string) => {
    const project = projects.find(p => p.id === projectId)
    return project?.name || projectId
  }

  const handleAdd = (data: Record<string, string>) => {
    addApproval({
      type: data.type as Approval["type"],
      title: data.title,
      description: data.description || "",
      status: "PENDING",
      approverId: "USR-001",
      projectId: data.projectId,
    })
  }

  const handleEdit = (data: Record<string, string>) => {
    if (!selected) return
    updateApproval(selected.id, {
      status: data.status as Approval["status"],
      comments: data.comments || undefined,
    })
  }

  const handleDelete = () => {
    if (!selected) return
    setSelected(null)
  }

  const handleQuickApprove = (approval: Approval) => {
    updateApproval(approval.id, { status: "APPROVED", comments: "Quick approved" })
  }

  const handleQuickReject = (approval: Approval) => {
    updateApproval(approval.id, { status: "REJECTED", comments: "Quick rejected" })
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Approvals"
        description="Manage all approval requests"
        actions={
          <Button onClick={() => setAddOpen(true)}>
            <Plus size={16} className="mr-2" /> New Approval
          </Button>
        }
      />

      <div className="flex items-center gap-4 flex-wrap">
        <div className="relative flex-1 max-w-sm">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <Input
            placeholder="Search approvals..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <div className="flex gap-1 bg-gray-100 rounded-lg p-1">
          {statusTabs.map((tab) => (
            <Button
              key={tab}
              variant={activeTab === tab ? "default" : "ghost"}
              size="sm"
              onClick={() => setActiveTab(tab)}
              className={activeTab === tab ? "" : "text-gray-600"}
            >
              {tab}
            </Button>
          ))}
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-gray-50">
                  <th className="text-left p-4 font-medium text-gray-500">Title</th>
                  <th className="text-left p-4 font-medium text-gray-500">Type</th>
                  <th className="text-left p-4 font-medium text-gray-500">Project</th>
                  <th className="text-left p-4 font-medium text-gray-500">Date</th>
                  <th className="text-left p-4 font-medium text-gray-500">Status</th>
                  <th className="text-left p-4 font-medium text-gray-500">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((approval) => (
                  <tr key={approval.id} className="border-b last:border-0 hover:bg-gray-50">
                    <td className="p-4">
                      <p className="font-mono text-xs text-gray-400">{approval.id}</p>
                      <p className="font-medium">{approval.title}</p>
                      <p className="text-xs text-gray-500 truncate max-w-[200px]">{approval.description}</p>
                    </td>
                    <td className="p-4 text-gray-600">{approval.type}</td>
                    <td className="p-4 text-gray-600">{getProjectName(approval.projectId)}</td>
                    <td className="p-4 text-gray-600">{formatDate(approval.createdAt)}</td>
                    <td className="p-4">
                      <Badge className={getStatusColor(approval.status)}>{approval.status}</Badge>
                    </td>
                    <td className="p-4">
                      <div className="flex gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => { setSelected(approval); setViewOpen(true) }}
                        >
                          <Eye size={14} />
                        </Button>
                        {approval.status === "PENDING" && (
                          <>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => { setSelected(approval); setEditOpen(true) }}
                            >
                              <Pencil size={14} />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-green-600 hover:text-green-700"
                              onClick={() => handleQuickApprove(approval)}
                            >
                              <Check size={14} />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-red-600 hover:text-red-700"
                              onClick={() => handleQuickReject(approval)}
                            >
                              <X size={14} />
                            </Button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-gray-500">
                      No approvals found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <FormModal
        open={addOpen}
        onOpenChange={setAddOpen}
        title="New Approval Request"
        description="Submit a new approval for review"
        fields={getApprovalFields(projects)}
        onSubmit={handleAdd}
        submitLabel="Submit Request"
      />

      <FormModal
        key={`edit-approval-${selected?.id || "none"}`}
        open={editOpen}
        onOpenChange={setEditOpen}
        title="Update Approval"
        description="Change approval status"
        fields={getEditFields().map(f => ({
          ...f,
          defaultValue: selected ? getFieldValue(selected, f.name) : "",
        }))}
        onSubmit={handleEdit}
        submitLabel="Update"
      />

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete Approval"
        description={`Are you sure you want to delete "${selected?.title}"? This action cannot be undone.`}
        onConfirm={handleDelete}
      />

      <ViewModal
        open={viewOpen}
        onOpenChange={setViewOpen}
        title={selected?.title || ""}
        subtitle={selected?.type}
        fields={[
          { label: "Title", value: selected?.title },
          { label: "Type", value: selected?.type },
          { label: "Description", value: selected?.description, type: "textarea" },
          { label: "Project", value: selected ? getProjectName(selected.projectId) : "" },
          { label: "Status", value: selected?.status, type: "status" },
          { label: "Comments", value: selected?.comments, type: "textarea" },
          { label: "Submitted", value: selected?.createdAt, type: "date" },
          { label: "Decided", value: selected?.decidedAt, type: "date" },
        ]}
        actions={
          selected?.status === "PENDING" ? (
            <>
              <Button
                variant="default"
                size="sm"
                onClick={() => { handleQuickApprove(selected); setViewOpen(false) }}
              >
                <Check size={14} className="mr-1" /> Approve
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={() => { handleQuickReject(selected); setViewOpen(false) }}
              >
                <X size={14} className="mr-1" /> Reject
              </Button>
            </>
          ) : undefined
        }
      />
    </div>
  )
}
