"use client"
import React, { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Button } from "@/components/ui/button"
import { PageHeader } from "@/components/layout/page-header"
import { useApp } from "@/lib/app-context"
import { FormModal, ConfirmDialog } from "@/components/shared/form-modal"
import { formatDate, getStatusColor } from "@/lib/utils"
import { Plus, Calendar, Pencil, Trash2 } from "lucide-react"
import type { Milestone } from "@/types"

const statusOptions = [
  { label: "Pending", value: "PENDING" },
  { label: "In Progress", value: "IN_PROGRESS" },
  { label: "Completed", value: "COMPLETED" },
  { label: "Approved", value: "APPROVED" },
]

export default function PMMilestonesPage() {
  const { milestones, projects, addMilestone, updateMilestone, deleteMilestone } = useApp()
  const [open, setOpen] = useState(false)
  const [editMs, setEditMs] = useState<Milestone | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)

  const handleSubmit = async (data: Record<string, string>) => {
    const payload = {
      name: data.name,
      description: data.description,
      dueDate: data.dueDate,
      completionPercent: parseInt(data.completionPercent || "0"),
      status: (data.status || "PENDING") as Milestone["status"],
      projectId: data.projectId,
    }
    if (editMs) {
      await updateMilestone(editMs.id, payload)
    } else {
      await addMilestone(payload)
    }
    setEditMs(null)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Milestones"
        description="Manage project milestones"
        actions={
          <Button onClick={() => { setEditMs(null); setOpen(true) }}>
            <Plus size={16} className="mr-2" /> New Milestone
          </Button>
        }
      />
      <div className="space-y-4">
        {milestones.length === 0 && (
          <Card><CardContent className="p-8 text-center text-gray-400">No milestones yet. Create your first milestone.</CardContent></Card>
        )}
        {milestones.map((milestone, i) => (
          <Card key={milestone.id}>
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className={`h-10 w-10 rounded-full flex items-center justify-center text-sm font-bold ${
                    milestone.status === "APPROVED" ? "bg-green-100 text-green-600" :
                    milestone.status === "IN_PROGRESS" ? "bg-blue-100 text-blue-600" :
                    milestone.status === "COMPLETED" ? "bg-green-100 text-green-600" :
                    "bg-gray-100 text-gray-400"
                  }`}>{i + 1}</div>
                  <div>
                    <p className="font-mono text-xs text-gray-400">{milestone.id}</p>
                    <h3 className="font-semibold text-gray-900">{milestone.name}</h3>
                    <p className="text-sm text-gray-500">{milestone.description}</p>
                    <div className="flex items-center gap-4 mt-1 text-xs text-gray-400">
                      <span className="flex items-center gap-1"><Calendar size={12} /> Due: {formatDate(milestone.dueDate)}</span>
                      <span>Project: {projects.find(p => p.id === milestone.projectId)?.name || milestone.projectId}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <Badge className={getStatusColor(milestone.status)}>{milestone.status.replace("_", " ")}</Badge>
                    <div className="mt-2 flex items-center gap-2">
                      <Progress value={milestone.completionPercent} className="h-2 w-24" />
                      <span className="text-xs text-gray-500">{milestone.completionPercent}%</span>
                    </div>
                  </div>
                  <div className="flex flex-col gap-1">
                    <Button size="sm" variant="ghost" onClick={() => { setEditMs(milestone); setOpen(true) }}>
                      <Pencil size={14} />
                    </Button>
                    <Button size="sm" variant="ghost" className="text-red-600" onClick={() => setDeleteId(milestone.id)}>
                      <Trash2 size={14} />
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <FormModal
        key={`edit-milestone-${editMs?.id || "none"}`}
        open={open}
        onOpenChange={setOpen}
        title={editMs ? "Edit Milestone" : "New Milestone"}
        description={editMs ? "Update milestone details" : "Create a new milestone"}
        onSubmit={handleSubmit}
        fields={[
          { name: "name", label: "Milestone Name", required: true, defaultValue: editMs?.name, placeholder: "Enter milestone name" },
          { name: "description", label: "Description", type: "textarea", defaultValue: editMs?.description, placeholder: "Describe the milestone" },
          { name: "projectId", label: "Project", type: "select", required: true, defaultValue: editMs?.projectId, options: projects.map(p => ({ label: p.name, value: p.id })) },
          { name: "dueDate", label: "Due Date", type: "date", required: true, defaultValue: editMs?.dueDate },
          { name: "status", label: "Status", type: "select", options: statusOptions, defaultValue: editMs?.status || "PENDING" },
          { name: "completionPercent", label: "Completion %", type: "number", defaultValue: String(editMs?.completionPercent || 0), placeholder: "0-100" },
        ]}
      />

      <ConfirmDialog
        open={!!deleteId}
        onOpenChange={(v) => { if (!v) setDeleteId(null) }}
        title="Delete Milestone"
        description="Are you sure you want to delete this milestone?"
        onConfirm={async () => { if (deleteId) { await deleteMilestone(deleteId); setDeleteId(null) } }}
      />
    </div>
  )
}
