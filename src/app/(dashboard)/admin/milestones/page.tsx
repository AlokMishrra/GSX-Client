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
import { Plus, Pencil, Trash2, Search, Eye } from "lucide-react"
import type { Milestone } from "@/types"

const milestoneStatuses = [
  { label: "Pending", value: "PENDING" },
  { label: "In Progress", value: "IN_PROGRESS" },
  { label: "Completed", value: "COMPLETED" },
  { label: "Approved", value: "APPROVED" },
]

function getMilestoneFields(projects: { id: string; name: string }[]) {
  return [
    { name: "name", label: "Milestone Name", required: true, placeholder: "Enter milestone name" },
    { name: "description", label: "Description", type: "textarea" as const, placeholder: "Milestone description", colSpan: 2 },
    { name: "projectId", label: "Project", type: "select" as const, required: true, options: projects.map(p => ({ label: p.name, value: p.id })) },
    { name: "dueDate", label: "Due Date", type: "date" as const, required: true },
    { name: "status", label: "Status", type: "select" as const, options: milestoneStatuses, defaultValue: "PENDING" },
    { name: "completionPercent", label: "Completion (%)", type: "number" as const, placeholder: "0-100", defaultValue: "0" },
  ]
}

function getFieldValue(obj: unknown, key: string): string {
  if (obj && typeof obj === "object" && key in obj) {
    const val = (obj as Record<string, unknown>)[key]
    return val == null ? "" : String(val)
  }
  return ""
}

export default function AdminMilestonesPage() {
  const { milestones, projects, addMilestone, updateMilestone, deleteMilestone } = useApp()
  const [search, setSearch] = useState("")
  const [addOpen, setAddOpen] = useState(false)
  const [editOpen, setEditOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [viewOpen, setViewOpen] = useState(false)
  const [selected, setSelected] = useState<Milestone | null>(null)

  const filtered = milestones.filter(m =>
    m.name.toLowerCase().includes(search.toLowerCase()) ||
    m.status.toLowerCase().includes(search.toLowerCase()) ||
    projects.find(p => p.id === m.projectId)?.name.toLowerCase().includes(search.toLowerCase())
  )

  const getProjectName = (projectId: string) => {
    const project = projects.find(p => p.id === projectId)
    return project?.name || projectId
  }

  const handleAdd = async (data: Record<string, string>) => {
    await addMilestone({
      name: data.name,
      description: data.description || "",
      dueDate: new Date(data.dueDate).toISOString(),
      projectId: data.projectId,
      status: (data.status as Milestone["status"]) || "PENDING",
      completionPercent: parseInt(data.completionPercent || "0"),
    })
  }

  const handleEdit = async (data: Record<string, string>) => {
    if (!selected) return
    await updateMilestone(selected.id, {
      name: data.name,
      description: data.description || "",
      dueDate: data.dueDate ? new Date(data.dueDate).toISOString() : selected.dueDate,
      projectId: data.projectId,
      status: (data.status as Milestone["status"]) || selected.status,
      completionPercent: parseInt(data.completionPercent || "0"),
    })
  }

  const handleDelete = async () => {
    if (!selected) return
    await deleteMilestone(selected.id)
    setSelected(null)
  }

  const formatDateVal = (v: string | undefined) => {
    if (!v) return ""
    return v.split("T")[0]
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Milestones"
        description="Manage all project milestones"
        actions={
          <Button onClick={() => setAddOpen(true)}>
            <Plus size={16} className="mr-2" /> Add Milestone
          </Button>
        }
      />

      <div className="flex items-center gap-2">
        <div className="relative flex-1 max-w-sm">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <Input
            placeholder="Search milestones..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-gray-50">
                  <th className="text-left p-4 font-medium text-gray-500">Milestone</th>
                  <th className="text-left p-4 font-medium text-gray-500">Project</th>
                  <th className="text-left p-4 font-medium text-gray-500">Due Date</th>
                  <th className="text-left p-4 font-medium text-gray-500">Status</th>
                  <th className="text-left p-4 font-medium text-gray-500">Progress</th>
                  <th className="text-left p-4 font-medium text-gray-500">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((m) => (
                  <tr key={m.id} className="border-b last:border-0 hover:bg-gray-50">
                    <td className="p-4">
                      <p className="font-mono text-xs text-gray-400">{m.id}</p>
                      <p className="font-medium">{m.name}</p>
                      <p className="text-xs text-gray-500 truncate max-w-[200px]">{m.description}</p>
                    </td>
                    <td className="p-4 text-gray-600">{getProjectName(m.projectId)}</td>
                    <td className="p-4 text-gray-600">{formatDate(m.dueDate)}</td>
                    <td className="p-4">
                      <Badge className={getStatusColor(m.status)}>{m.status.replace("_", " ")}</Badge>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <div className="w-16 bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-blue-500 h-2 rounded-full"
                            style={{ width: `${m.completionPercent}%` }}
                          />
                        </div>
                        <span className="text-xs font-medium">{m.completionPercent}%</span>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => { setSelected(m); setViewOpen(true) }}
                        >
                          <Eye size={14} />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => { setSelected(m); setEditOpen(true) }}
                        >
                          <Pencil size={14} />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => { setSelected(m); setDeleteOpen(true) }}
                        >
                          <Trash2 size={14} className="text-red-500" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-gray-500">
                      No milestones found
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
        title="Add Milestone"
        description="Create a new milestone"
        fields={getMilestoneFields(projects)}
        onSubmit={handleAdd}
        submitLabel="Create Milestone"
      />

      <FormModal
        key={`edit-milestone-${selected?.id || "none"}`}
        open={editOpen}
        onOpenChange={setEditOpen}
        title="Edit Milestone"
        description="Update milestone details"
        fields={getMilestoneFields(projects).map(f => ({
          ...f,
          defaultValue: selected
            ? f.name === "dueDate"
              ? formatDateVal(selected.dueDate)
              : getFieldValue(selected, f.name)
            : "",
        }))}
        onSubmit={handleEdit}
        submitLabel="Update Milestone"
      />

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete Milestone"
        description={`Are you sure you want to delete "${selected?.name}"? This action cannot be undone.`}
        onConfirm={handleDelete}
      />

      <ViewModal
        open={viewOpen}
        onOpenChange={setViewOpen}
        title={selected?.name || ""}
        subtitle={selected ? getProjectName(selected.projectId) : ""}
        fields={[
          { label: "Name", value: selected?.name },
          { label: "Project", value: selected ? getProjectName(selected.projectId) : "" },
          { label: "Status", value: selected?.status, type: "status" },
          { label: "Completion", value: `${selected?.completionPercent}%` },
          { label: "Due Date", value: selected?.dueDate, type: "date" },
          { label: "Description", value: selected?.description, type: "textarea" },
          { label: "Created At", value: selected?.createdAt, type: "date" },
        ]}
      />
    </div>
  )
}
