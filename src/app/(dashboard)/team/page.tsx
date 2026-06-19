"use client"
import React, { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { PageHeader } from "@/components/layout/page-header"
import { useClientFilter } from "@/lib/use-client-filter"
import { useApp } from "@/lib/app-context"
import { getInitials } from "@/lib/utils"
import { Users, Mail, Phone, Building } from "lucide-react"
import Link from "next/link"

export default function TeamPage() {
  const { projects, clientId } = useClientFilter()
  const { projectTeams, teamMembers } = useApp()
  const [selectedProject, setSelectedProject] = useState<string>("all")

  const clientProjects = projects.filter(p => clientId && p.clientId === clientId)

  const getProjectTeamMembers = (projectId: string) => {
    const assignments = projectTeams.filter(pt => pt.projectId === projectId)
    return assignments.map(a => {
      const member = teamMembers.find(m => m.id === a.userId)
      return member ? { ...member, projectRole: a.role } : null
    }).filter(Boolean)
  }

  const getAllTeamMembers = () => {
    const allMembers = new Map<string, { member: typeof teamMembers[0]; projects: string[]; projectRoles: string[] }>()
    clientProjects.forEach(project => {
      const assignments = projectTeams.filter(pt => pt.projectId === project.id)
      assignments.forEach(a => {
        const member = teamMembers.find(m => m.id === a.userId)
        if (member) {
          const existing = allMembers.get(member.id)
          if (existing) {
            existing.projects.push(project.name)
            existing.projectRoles.push(a.role)
          } else {
            allMembers.set(member.id, {
              member,
              projects: [project.name],
              projectRoles: [a.role],
            })
          }
        }
      })
    })
    return Array.from(allMembers.values())
  }

  const displayMembers = selectedProject === "all"
    ? getAllTeamMembers()
    : getProjectTeamMembers(selectedProject).map(m => ({ member: m!, projects: [clientProjects.find(p => p.id === selectedProject)?.name || ""], projectRoles: [m!.projectRole] }))

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case "PROJECT_MANAGER": return "bg-purple-100 text-purple-700"
      case "DEVELOPER": return "bg-blue-100 text-blue-700"
      case "DESIGNER": return "bg-pink-100 text-pink-700"
      case "QA_ENGINEER": return "bg-orange-100 text-orange-700"
      case "DEVOPS": return "bg-green-100 text-green-700"
      case "TECH_LEAD": return "bg-red-100 text-red-700"
      default: return "bg-gray-100 text-gray-700"
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Development Team"
        description="View the team members working on your projects"
      />

      <Tabs value={selectedProject} onValueChange={setSelectedProject}>
        <TabsList>
          <TabsTrigger value="all">All Projects</TabsTrigger>
          {clientProjects.map(p => (
            <TabsTrigger key={p.id} value={p.id}>{p.name}</TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value={selectedProject} className="mt-6">
          {displayMembers.length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center">
                <Users size={48} className="mx-auto mb-4 text-gray-300" />
                <h3 className="text-lg font-medium text-gray-900 mb-1">No Team Members</h3>
                <p className="text-sm text-gray-500">No team members have been assigned to your projects yet.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {displayMembers.map(({ member, projects: memberProjects, projectRoles }) => (
                <Card key={member.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-5">
                    <div className="flex items-start gap-4">
                      <Avatar className="h-12 w-12">
                        <AvatarFallback className="bg-blue-100 text-blue-600 text-sm">
                          {getInitials(member.name)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-gray-900">{member.name}</h3>
                        <p className="text-sm text-gray-500">{member.email}</p>
                        <div className="flex flex-wrap gap-1 mt-2">
                          {[...new Set(projectRoles)].map((role, i) => (
                            <Badge key={i} className={`text-[10px] ${getRoleBadgeColor(role)}`}>
                              {role.replace("_", " ")}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                    <div className="mt-4 space-y-2">
                      <div className="flex items-center gap-2 text-xs text-gray-500">
                        <Building size={12} />
                        <span>Projects: {memberProjects.join(", ")}</span>
                      </div>
                      {member.phone && (
                        <div className="flex items-center gap-2 text-xs text-gray-500">
                          <Phone size={12} />
                          <span>{member.phone}</span>
                        </div>
                      )}
                      <div className="flex items-center gap-2 text-xs text-gray-500">
                        <Mail size={12} />
                        <span>{member.email}</span>
                      </div>
                    </div>
                    <div className="mt-4">
                      <Link href="/communication">
                        <Button variant="outline" size="sm" className="w-full">
                          <Mail size={14} className="mr-2" /> Send Message
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
