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
import { ViewModal } from "@/components/shared/view-modal"
import { formatDate, getStatusColor, getProgressColor, getInitials } from "@/lib/utils"
import { Calendar, Clock, Eye, Search, Users, UserPlus, X } from "lucide-react"
import type { Project } from "@/types"

export default function PMProjectsPage() {
  const { projects, clients, teamMembers, projectTeams, assignTeamMember, removeTeamMember } = useApp()
  const [search, setSearch] = useState("")
  const [viewOpen, setViewOpen] = useState(false)
  const [teamOpen, setTeamOpen] = useState(false)
  const [selected, setSelected] = useState<Project | null>(null)
  const [teamSearch, setTeamSearch] = useState("")

  const filtered = projects.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.type.toLowerCase().includes(search.toLowerCase()) ||
    p.status.toLowerCase().includes(search.toLowerCase())
  )

  const getClientName = (clientId: string) => {
    const client = clients.find(c => c.id === clientId)
    return client?.companyName || clientId
  }

  const getProjectTeam = (projectId: string) => projectTeams.filter(pt => pt.projectId === projectId)

  const getTeamMemberName = (userId: string) => {
    const member = teamMembers.find(t => t.id === userId)
    return member?.name || userId
  }

  const getPMName = (pmId: string) => {
    const pm = teamMembers.find(t => t.id === pmId)
    return pm?.name || pmId || "Not assigned"
  }

  const projectTeam = selected ? getProjectTeam(selected.id) : []
  const assignedUserIds = new Set(projectTeam.map(pt => pt.userId))
  const availableMembers = teamMembers.filter(m => !assignedUserIds.has(m.id) && m.id !== "USR-010")
  const filteredAvailable = availableMembers.filter(m => m.name.toLowerCase().includes(teamSearch.toLowerCase()))

  return (
    <div className="space-y-6">
      <PageHeader
        title="Projects"
        description="View all projects"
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

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((project) => {
          const team = getProjectTeam(project.id)
          return (
            <Card key={project.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <p className="font-mono text-xs text-gray-400">{project.id}</p>
                    <h3 className="font-semibold text-gray-900">{project.name}</h3>
                    <p className="text-xs text-gray-500 mt-1">{project.type}</p>
                  </div>
                  <Badge className={getStatusColor(project.status)}>{project.status.replace("_", " ")}</Badge>
                </div>
                <p className="text-xs text-gray-500 mb-1">Client: {getClientName(project.clientId)}</p>
                <p className="text-xs text-gray-500 mb-2">PM: {getPMName(project.projectManagerId)}</p>
                <div className="flex items-center gap-1 mb-3">
                  <div className="flex -space-x-2">
                    {team.slice(0, 3).map((pt) => (
                      <Avatar key={pt.userId} className="h-6 w-6 border-2 border-white">
                        <AvatarFallback className="bg-blue-100 text-blue-600 text-[8px]">
                          {getInitials(getTeamMemberName(pt.userId))}
                        </AvatarFallback>
                      </Avatar>
                    ))}
                  </div>
                  {team.length > 3 && <span className="text-xs text-gray-500 ml-1">+{team.length - 3}</span>}
                  {team.length === 0 && <span className="text-xs text-gray-400">No team</span>}
                </div>
                <div className="mb-3">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs text-gray-500">Progress</span>
                    <span className={`text-xs font-semibold ${getProgressColor(project.progress)}`}>{project.progress}%</span>
                  </div>
                  <Progress value={project.progress} className="h-2" />
                </div>
                <div className="flex items-center gap-4 text-xs text-gray-400 mb-4">
                  <span className="flex items-center gap-1"><Calendar size={12} /> {formatDate(project.startDate)}</span>
                  <span className="flex items-center gap-1"><Clock size={12} /> {formatDate(project.estimatedDelivery)}</span>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <Button size="sm" variant="outline" onClick={() => { setSelected(project); setTeamOpen(true) }}>
                    <Users size={14} className="mr-1" /> Team
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => { setSelected(project); setViewOpen(true) }}>
                    <Eye size={14} className="mr-1" /> View
                  </Button>
                </div>
              </CardContent>
            </Card>
          )
        })}
        {filtered.length === 0 && (
          <div className="col-span-full text-center py-12 text-gray-500">
            No projects found
          </div>
        )}
      </div>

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
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-red-500" onClick={() => removeTeamMember(selected?.id || "", pt.userId)}>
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
