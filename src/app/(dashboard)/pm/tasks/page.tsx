"use client"
import React, { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { PageHeader } from "@/components/layout/page-header"
import { useApp } from "@/lib/app-context"
import { FormModal, ConfirmDialog } from "@/components/shared/form-modal"
import { formatDate, getPriorityColor } from "@/lib/utils"
import { Plus, Trash2 } from "lucide-react"
import type { Task, TaskStatus } from "@/types"

const statusOptions = [
  { label: "Pending", value: "PENDING" },
  { label: "In Progress", value: "IN_PROGRESS" },
  { label: "Review", value: "REVIEW" },
  { label: "Completed", value: "COMPLETED" },
]

const priorityOptions = [
  { label: "Low", value: "LOW" },
  { label: "Medium", value: "MEDIUM" },
  { label: "High", value: "HIGH" },
  { label: "Critical", value: "CRITICAL" },
]

export default function PMTasksPage() {
  const { tasks, projects, teamMembers, addTask, updateTask, deleteTask } = useApp()
  const [open, setOpen] = useState(false)
  const [deleteId, setDeleteId] = useState<string | null>(null)

  const handleSubmit = async (data: Record<string, string>) => {
    await addTask({
      name: data.name,
      description: data.description,
      status: "PENDING",
      priority: (data.priority || "MEDIUM") as Task["priority"],
      startDate: data.startDate,
      dueDate: data.dueDate,
      projectId: data.projectId,
      assignedToId: data.assignedToId || undefined,
    })
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Tasks"
        description="Manage all project tasks"
        actions={
          <Button onClick={() => setOpen(true)}>
            <Plus size={16} className="mr-2" /> New Task
          </Button>
        }
      />
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-gray-50">
                  <th className="text-left p-4 font-medium text-gray-500">Task</th>
                  <th className="text-left p-4 font-medium text-gray-500">Priority</th>
                  <th className="text-left p-4 font-medium text-gray-500">Status</th>
                  <th className="text-left p-4 font-medium text-gray-500">Due Date</th>
                  <th className="text-left p-4 font-medium text-gray-500">Assigned To</th>
                  <th className="text-left p-4 font-medium text-gray-500">Actions</th>
                </tr>
              </thead>
              <tbody>
                {tasks.map((task) => (
                  <tr key={task.id} className="border-b last:border-0 hover:bg-gray-50">
                    <td className="p-4">
                      <p className="font-mono text-xs text-gray-400">{task.id}</p>
                      <p className="font-medium text-gray-900">{task.name}</p>
                      <p className="text-xs text-gray-500 mt-1 line-clamp-1">{task.description}</p>
                    </td>
                    <td className="p-4"><Badge className={getPriorityColor(task.priority)}>{task.priority}</Badge></td>
                    <td className="p-4">
                      <Select defaultValue={task.status} onValueChange={async (v) => { await updateTask(task.id, { status: v as TaskStatus }) }}>
                        <SelectTrigger className="w-36 h-8">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {statusOptions.map(s => (
                            <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </td>
                    <td className="p-4 text-gray-600">{formatDate(task.dueDate)}</td>
                    <td className="p-4 text-gray-600">{teamMembers.find(m => m.id === task.assignedToId)?.name || "Unassigned"}</td>
                    <td className="p-4">
                      <Button variant="ghost" size="sm" className="text-red-600" onClick={() => setDeleteId(task.id)}>
                        <Trash2 size={14} />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <FormModal
        open={open}
        onOpenChange={setOpen}
        title="New Task"
        description="Create a new task"
        onSubmit={handleSubmit}
        fields={[
          { name: "name", label: "Task Name", required: true, placeholder: "Enter task name" },
          { name: "description", label: "Description", type: "textarea", placeholder: "Describe the task" },
          { name: "projectId", label: "Project", type: "select", required: true, options: projects.map(p => ({ label: p.name, value: p.id })) },
          { name: "priority", label: "Priority", type: "select", options: priorityOptions, defaultValue: "MEDIUM" },
          { name: "startDate", label: "Start Date", type: "date", required: true },
          { name: "dueDate", label: "Due Date", type: "date", required: true },
          { name: "assignedToId", label: "Assigned To", type: "select", options: [{ label: "Unassigned", value: "" }, ...teamMembers.map(m => ({ label: m.name, value: m.id }))] },
        ]}
      />

      <ConfirmDialog
        open={!!deleteId}
        onOpenChange={(v) => { if (!v) setDeleteId(null) }}
        title="Delete Task"
        description="Are you sure you want to delete this task?"
        onConfirm={async () => { if (deleteId) { await deleteTask(deleteId); setDeleteId(null) } }}
      />
    </div>
  )
}
