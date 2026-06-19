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
import { formatDate, getStatusColor, getPriorityColor } from "@/lib/utils"
import { Plus, Pencil, Trash2, Search, Eye } from "lucide-react"
import type { Task } from "@/types"

const statusTabs = ["All", "Pending", "In Progress", "Review", "Completed"] as const
const statusTabValues: Record<string, string | undefined> = {
  All: undefined,
  Pending: "PENDING",
  "In Progress": "IN_PROGRESS",
  Review: "REVIEW",
  Completed: "COMPLETED",
}

const taskStatusOptions = [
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

const getTaskFields = (
  projects: { id: string; name: string }[],
  teamMembers: { id: string; name: string }[]
) => [
  { name: "name", label: "Task Name", required: true, placeholder: "Enter task name" },
  { name: "description", label: "Description", type: "textarea" as const, placeholder: "Task description", colSpan: 2 },
  { name: "status", label: "Status", type: "select" as const, options: taskStatusOptions, defaultValue: "PENDING" },
  { name: "priority", label: "Priority", type: "select" as const, required: true, options: priorityOptions, defaultValue: "MEDIUM" },
  { name: "startDate", label: "Start Date", type: "date" as const },
  { name: "dueDate", label: "Due Date", type: "date" as const },
  { name: "projectId", label: "Project", type: "select" as const, required: true, options: projects.map(p => ({ label: p.name, value: p.id })) },
  { name: "assignedToId", label: "Assigned To", type: "select" as const, options: [{ label: "Unassigned", value: "" }, ...teamMembers.map(m => ({ label: m.name, value: m.id }))] },
]

function getFieldValue(obj: unknown, key: string): string {
  if (obj && typeof obj === "object" && key in obj) {
    const val = (obj as Record<string, unknown>)[key]
    return val == null ? "" : String(val)
  }
  return ""
}

export default function AdminTasksPage() {
  const { tasks, projects, teamMembers, addTask, updateTask, deleteTask } = useApp()
  const [search, setSearch] = useState("")
  const [activeTab, setActiveTab] = useState<string>("All")
  const [addOpen, setAddOpen] = useState(false)
  const [editOpen, setEditOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [viewOpen, setViewOpen] = useState(false)
  const [selected, setSelected] = useState<Task | null>(null)

  const filtered = tasks.filter(t => {
    const matchesSearch =
      t.name.toLowerCase().includes(search.toLowerCase()) ||
      t.status.toLowerCase().includes(search.toLowerCase()) ||
      t.priority.toLowerCase().includes(search.toLowerCase())
    const matchesTab = !statusTabValues[activeTab] || t.status === statusTabValues[activeTab]
    return matchesSearch && matchesTab
  })

  const getProjectName = (projectId: string) => {
    const project = projects.find(p => p.id === projectId)
    return project?.name || projectId
  }

  const getMemberName = (memberId?: string) => {
    if (!memberId) return "Unassigned"
    const member = teamMembers.find(m => m.id === memberId)
    return member?.name || memberId
  }

  const handleAdd = async (data: Record<string, string>) => {
    await addTask({
      name: data.name,
      description: data.description || "",
      status: (data.status as Task["status"]) || "PENDING",
      priority: (data.priority as Task["priority"]) || "MEDIUM",
      startDate: data.startDate ? new Date(data.startDate).toISOString() : new Date().toISOString(),
      dueDate: data.dueDate ? new Date(data.dueDate).toISOString() : new Date().toISOString(),
      projectId: data.projectId,
      assignedToId: data.assignedToId || undefined,
    })
  }

  const handleEdit = async (data: Record<string, string>) => {
    if (!selected) return
    await updateTask(selected.id, {
      name: data.name,
      description: data.description || "",
      status: (data.status as Task["status"]) || selected.status,
      priority: (data.priority as Task["priority"]) || selected.priority,
      startDate: data.startDate ? new Date(data.startDate).toISOString() : selected.startDate,
      dueDate: data.dueDate ? new Date(data.dueDate).toISOString() : selected.dueDate,
      projectId: data.projectId,
      assignedToId: data.assignedToId || undefined,
    })
  }

  const handleDelete = async () => {
    if (!selected) return
    await deleteTask(selected.id)
    setSelected(null)
  }

  const formatDateVal = (v: string | undefined) => {
    if (!v) return ""
    return v.split("T")[0]
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Task Management"
        description="Manage all project tasks"
        actions={
          <Button onClick={() => setAddOpen(true)}>
            <Plus size={16} className="mr-2" /> Add Task
          </Button>
        }
      />

      <div className="flex items-center gap-4 flex-wrap">
        <div className="relative flex-1 max-w-sm">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <Input
            placeholder="Search tasks..."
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
                  <th className="text-left p-4 font-medium text-gray-500">Task</th>
                  <th className="text-left p-4 font-medium text-gray-500">Project</th>
                  <th className="text-left p-4 font-medium text-gray-500">Assigned To</th>
                  <th className="text-left p-4 font-medium text-gray-500">Priority</th>
                  <th className="text-left p-4 font-medium text-gray-500">Due Date</th>
                  <th className="text-left p-4 font-medium text-gray-500">Status</th>
                  <th className="text-left p-4 font-medium text-gray-500">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((task) => (
                  <tr key={task.id} className="border-b last:border-0 hover:bg-gray-50">
                    <td className="p-4">
                      <p className="font-mono text-xs text-gray-400">{task.id}</p>
                      <p className="font-medium">{task.name}</p>
                      <p className="text-xs text-gray-500 truncate max-w-[200px]">{task.description}</p>
                    </td>
                    <td className="p-4 text-gray-600">{getProjectName(task.projectId)}</td>
                    <td className="p-4 text-gray-600">{getMemberName(task.assignedToId)}</td>
                    <td className="p-4">
                      <Badge className={getPriorityColor(task.priority)}>{task.priority}</Badge>
                    </td>
                    <td className="p-4 text-gray-600">{formatDate(task.dueDate)}</td>
                    <td className="p-4">
                      <Badge className={getStatusColor(task.status)}>{task.status.replace(/_/g, " ")}</Badge>
                    </td>
                    <td className="p-4">
                      <div className="flex gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => { setSelected(task); setViewOpen(true) }}
                        >
                          <Eye size={14} />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => { setSelected(task); setEditOpen(true) }}
                        >
                          <Pencil size={14} />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => { setSelected(task); setDeleteOpen(true) }}
                        >
                          <Trash2 size={14} className="text-red-500" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-gray-500">
                      No tasks found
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
        title="Add Task"
        description="Create a new task"
        fields={getTaskFields(projects, teamMembers)}
        onSubmit={handleAdd}
        submitLabel="Create Task"
      />

      <FormModal
        key={`edit-task-${selected?.id || "none"}`}
        open={editOpen}
        onOpenChange={setEditOpen}
        title="Edit Task"
        description="Update task details"
        fields={getTaskFields(projects, teamMembers).map(f => ({
          ...f,
          defaultValue: selected
            ? f.name === "startDate"
              ? formatDateVal(selected.startDate)
              : f.name === "dueDate"
                ? formatDateVal(selected.dueDate)
                : f.name === "assignedToId"
                  ? selected.assignedToId || ""
                  : getFieldValue(selected, f.name)
            : "",
        }))}
        onSubmit={handleEdit}
        submitLabel="Update Task"
      />

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete Task"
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
          { label: "Description", value: selected?.description, type: "textarea" },
          { label: "Status", value: selected?.status, type: "status" },
          { label: "Priority", value: selected?.priority, type: "priority" },
          { label: "Project", value: selected ? getProjectName(selected.projectId) : "" },
          { label: "Assigned To", value: selected ? getMemberName(selected.assignedToId) : "" },
          { label: "Start Date", value: selected?.startDate, type: "date" },
          { label: "Due Date", value: selected?.dueDate, type: "date" },
          { label: "Created", value: selected?.createdAt, type: "date" },
        ]}
      />
    </div>
  )
}
