"use client"
import React, { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { PageHeader } from "@/components/layout/page-header"
import { useApp } from "@/lib/app-context"
import { FormModal, ConfirmDialog } from "@/components/shared/form-modal"
import { ViewModal } from "@/components/shared/view-modal"
import { getStatusColor, getProgressColor, getInitials } from "@/lib/utils"
import { Plus, Pencil, Trash2, Search, Eye, Users, UserPlus, X } from "lucide-react"
import type { Project } from "@/types"

const projectStatuses = [
  { label: "Planning", value: "PLANNING" },
  { label: "Design", value: "DESIGN" },
  { label: "Development", value: "DEVELOPMENT" },
  { label: "Testing", value: "TESTING" },
  { label: "Deployment", value: "DEPLOYMENT" },
  { label: "Completed", value: "COMPLETED" },
  { label: "On Hold", value: "ON_HOLD" },
]

const getProjectFields = (clients: { id: string; companyName: string }[], teamMembers: { id: string; name: string }[]) => [
  { name: "name", label: "Project Name", required: true, placeholder: "Project name" },
  { name: "type", label: "Type", required: true, placeholder: "e.g. Web Application" },
  { name: "description", label: "Description", type: "textarea" as const, placeholder: "Project description", colSpan: 2 },
  { name: "status", label: "Status", type: "select" as const, options: projectStatuses, defaultValue: "PLANNING" },
  { name: "clientId", label: "Client", type: "select" as const, required: true, options: clients.map(c => ({ label: c.companyName, value: c.id })) },
  { name: "projectManagerId", label: "Project Manager", type: "select" as const, options: [{ label: "Select PM", value: "" }, ...teamMembers.filter(t => t.id !== "USR-010").map(t => ({ label: t.name, value: t.id }))] },
  { name: "startDate", label: "Start Date", type: "date" as const },
  { name: "endDate", label: "End Date", type: "date" as const },
  { name: "estimatedDelivery", label: "Estimated Delivery", type: "date" as const },
  { name: "progress", label: "Progress (%)", type: "number" as const, placeholder: "0-100", defaultValue: "0" },
]

function getFieldValue(obj: unknown, key: string): string {
  if (obj && typeof obj === "object" && key in obj) {
    const val = (obj as Record<string, unknown>)[key]
    return val == null ? "" : String(val)
  }
  return ""
}

export default function AdminProjectsPage() {
  const { projects, clients, teamMembers, projectTeams, addProject, updateProject, deleteProject, assignTeamMember, removeTeamMember } = useApp()
  const [search, setSearch] = useState("")
  const [addOpen, setAddOpen] = useState(false)
  const [editOpen, setEditOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [viewOpen, setViewOpen] = useState(false)
  const [teamOpen, setTeamOpen] = useState(false)
  const [selected, setSelected] = useState<Project | null>(null)
  const [teamSearch, setTeamSearch] = useState("")

  const filtered = projects.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.type.toLowerCase().includes(search.toLowerCase()) ||
    p.status.toLowerCase().includes(search.toLowerCase())
  )

  const getProjectTeam = (projectId: string) => {
    return projectTeams.filter(pt => pt.projectId === projectId)
  }

  const getTeamMemberName = (userId: string) => {
    const member = teamMembers.find(t => t.id === userId)
    return member?.name || userId
  }

  const getPMName = (pmId: string) => {
    const pm = teamMembers.find(t => t.id === pmId)
    return pm?.name || pmId || "Not assigned"
  }

  const getClientName = (clientId: string) => {
    const client = clients.find(c => c.id === clientId)
    return client?.companyName || clientId
  }

  const handleAdd = async (data: Record<string, string>) => {
    await addProject({
      name: data.name,
      type: data.type,
      description: data.description || "",
      status: (data.status as Project["status"]) || "PLANNING",
      startDate: data.startDate ? new Date(data.startDate).toISOString() : new Date().toISOString(),
      endDate: data.endDate ? new Date(data.endDate).toISOString() : new Date().toISOString(),
      estimatedDelivery: data.estimatedDelivery ? new Date(data.estimatedDelivery).toISOString() : new Date().toISOString(),
      progress: parseInt(data.progress || "0"),
      clientId: data.clientId,
      projectManagerId: data.projectManagerId || "",
    })
  }

  const handleEdit = async (data: Record<string, string>) => {
    if (!selected) return
    await updateProject(selected.id, {
      name: data.name,
      type: data.type,
      description: data.description || "",
      status: (data.status as Project["status"]) || selected.status,
      startDate: data.startDate ? new Date(data.startDate).toISOString() : selected.startDate,
      endDate: data.endDate ? new Date(data.endDate).toISOString() : selected.endDate,
      estimatedDelivery: data.estimatedDelivery ? new Date(data.estimatedDelivery).toISOString() : selected.estimatedDelivery,
      progress: parseInt(data.progress || "0"),
      clientId: data.clientId,
      projectManagerId: data.projectManagerId || selected.projectManagerId,
    })
  }

  const handleDelete = async () => {
    if (!selected) return
    await deleteProject(selected.id)
    setSelected(null)
  }

  const handleRemoveTeam = async (userId: string) => {
    if (!selected) return
    await removeTeamMember(selected.id, userId)
  }

  const formatDateVal = (v: string | undefined) => {
    if (!v) return ""
    return v.split("T")[0]
  }

  const projectTeam = selected ? getProjectTeam(selected.id) : []
  const assignedUserIds = new Set(projectTeam.map(pt => pt.userId))
  const availableMembers = teamMembers.filter(m => !assignedUserIds.has(m.id) && m.id !== "USR-010")
  const filteredAvailable = availableMembers.filter(m => m.name.toLowerCase().includes(teamSearch.toLowerCase()))

  return (
    <div className="space-y-6">
      <PageHeader
        title="All Projects"
        description="Manage all platform projects"
        actions={
          <Button onClick={() => setAddOpen(true)}>
            <Plus size={16} className="mr-2" /> New Project
          </Button>
        }
      />

      <div className="flex items-center gap-2">
        <div className="relative flex-1 max-w-sm">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <Input
            placeholder="Search projects..."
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
                  <th className="text-left p-4 font-medium text-gray-500">Project</th>
                  <th className="text-left p-4 font-medium text-gray-500">Client</th>
                  <th className="text-left p-4 font-medium text-gray-500">Team</th>
                  <th className="text-left p-4 font-medium text-gray-500">Status</th>
                  <th className="text-left p-4 font-medium text-gray-500">Progress</th>
                  <th className="text-left p-4 font-medium text-gray-500">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((p) => {
                  const team = getProjectTeam(p.id)
                  return (
                    <tr key={p.id} className="border-b last:border-0 hover:bg-gray-50">
                      <td className="p-4">
                        <p className="font-mono text-xs text-gray-400">{p.id}</p>
                        <p className="font-medium">{p.name}</p>
                        <p className="text-xs text-gray-500">{p.type}</p>
                      </td>
                      <td className="p-4 text-gray-600">{getClientName(p.clientId)}</td>
                      <td className="p-4">
                        <div className="flex items-center gap-1">
                          <div className="flex -space-x-2">
                            {team.slice(0, 3).map((pt) => (
                              <Avatar key={pt.userId} className="h-7 w-7 border-2 border-white">
                                <AvatarFallback className="bg-blue-100 text-blue-600 text-[9px]">
                                  {getInitials(getTeamMemberName(pt.userId))}
                                </AvatarFallback>
                              </Avatar>
                            ))}
                          </div>
                          {team.length > 3 && <span className="text-xs text-gray-500 ml-1">+{team.length - 3}</span>}
                          {team.length === 0 && <span className="text-xs text-gray-400">No team</span>}
                        </div>
                      </td>
                      <td className="p-4">
                        <Badge className={getStatusColor(p.status)}>{p.status.replace("_", " ")}</Badge>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <Progress value={p.progress} className="h-2 w-20" />
                          <span className={`text-xs font-semibold ${getProgressColor(p.progress)}`}>{p.progress}%</span>
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="flex gap-1">
                          <Button variant="ghost" size="sm" onClick={() => { setSelected(p); setTeamOpen(true) }} title="Manage Team">
                            <Users size={14} />
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => { setSelected(p); setViewOpen(true) }}>
                            <Eye size={14} />
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => { setSelected(p); setEditOpen(true) }}>
                            <Pencil size={14} />
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => { setSelected(p); setDeleteOpen(true) }}>
                            <Trash2 size={14} className="text-red-500" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-gray-500">
                      No projects found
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
        title="Add Project"
        description="Create a new project"
        fields={getProjectFields(clients, teamMembers)}
        onSubmit={handleAdd}
        submitLabel="Create Project"
      />

      <FormModal
        key={`edit-${selected?.id || "none"}`}
        open={editOpen}
        onOpenChange={setEditOpen}
        title="Edit Project"
        description="Update project details"
        fields={getProjectFields(clients, teamMembers).map(f => ({
          ...f,
          defaultValue: selected
            ? f.name === "startDate"
              ? formatDateVal(selected.startDate)
              : f.name === "endDate"
                ? formatDateVal(selected.endDate)
                : f.name === "estimatedDelivery"
                  ? formatDateVal(selected.estimatedDelivery)
                  : getFieldValue(selected, f.name)
            : "",
        }))}
        onSubmit={handleEdit}
        submitLabel="Update Project"
      />

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete Project"
        description={`Are you sure you want to delete "${selected?.name}"? This action cannot be undone.`}
        onConfirm={handleDelete}
      />

      <ViewModal
        open={viewOpen}
        onOpenChange={setViewOpen}
        title={selected?.name || ""}
        subtitle={selected?.type}
        fields={[
          { label: "Name", value: selected?.name },
          { label: "Type", value: selected?.type },
          { label: "Status", value: selected?.status, type: "status" },
          { label: "Client", value: selected ? getClientName(selected.clientId) : "" },
          { label: "Project Manager", value: selected ? getPMName(selected.projectManagerId) : "" },
          { label: "Progress", value: `${selected?.progress}%` },
          { label: "Start Date", value: selected?.startDate, type: "date" },
          { label: "End Date", value: selected?.endDate, type: "date" },
          { label: "Estimated Delivery", value: selected?.estimatedDelivery, type: "date" },
          { label: "Description", value: selected?.description, type: "textarea" },
        ]}
      />

      {/* Team Management Modal */}
      <ViewModal
        open={teamOpen}
        onOpenChange={setTeamOpen}
        title={`Team: ${selected?.name || ""}`}
        subtitle={`${projectTeam.length} member(s) assigned`}
        fields={[]}
      >
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Input
              placeholder="Search team members..."
              value={teamSearch}
              onChange={(e) => setTeamSearch(e.target.value)}
              className="flex-1"
            />
          </div>

          {projectTeam.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-xs font-medium text-gray-500 uppercase">Assigned Members</h4>
              {projectTeam.map((pt) => (
                <div key={pt.userId} className="flex items-center justify-between p-3 rounded-lg bg-gray-50 border">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-8 w-8">
                      <AvatarFallback className="bg-blue-100 text-blue-600 text-xs">
                        {getInitials(getTeamMemberName(pt.userId))}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="text-sm font-medium">{getTeamMemberName(pt.userId)}</p>
                      <p className="text-xs text-gray-500">{pt.role.replace("_", " ")}</p>
                    </div>
                  </div>
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-red-500" onClick={() => handleRemoveTeam(pt.userId)}>
                    <X size={14} />
                  </Button>
                </div>
              ))}
            </div>
          )}

          {filteredAvailable.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-xs font-medium text-gray-500 uppercase">Available Members</h4>
              {filteredAvailable.map((member) => (
                <div key={member.id} className="flex items-center justify-between p-3 rounded-lg border hover:bg-gray-50">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-8 w-8">
                      <AvatarFallback className="bg-green-100 text-green-600 text-xs">
                        {getInitials(member.name)}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="text-sm font-medium">{member.name}</p>
                      <p className="text-xs text-gray-500">{member.role.replace("_", " ")}</p>
                    </div>
                  </div>
                  <Button size="sm" variant="outline" onClick={() => assignTeamMember(selected?.id || "", member.id, "DEVELOPER")}>
                    <UserPlus size={14} className="mr-1" /> Add
                  </Button>
                </div>
              ))}
            </div>
          )}

          {projectTeam.length === 0 && filteredAvailable.length === 0 && (
            <p className="text-center text-gray-500 py-4">No team members available</p>
          )}
        </div>
      </ViewModal>
    </div>
  )
}
