"use client"
import React from "react"
import { ChannelChat } from "@/components/shared/channel-chat"
import { useApp } from "@/lib/app-context"
import { useClientFilter } from "@/lib/use-client-filter"

export default function CommunicationPage() {
  const { teamMembers, projectTeams } = useApp()
  const { projects: clientProjects } = useClientFilter()

  const channels = [
    { id: "general", name: "General" },
    { id: "development", name: "Development" },
    { id: "design", name: "Design" },
    { id: "finance", name: "Finance" },
    ...clientProjects.map(p => ({ id: `project-${p.id}`, name: p.name })),
  ]

  const assignedUserIds = new Set<string>()
  clientProjects.forEach(p => {
    projectTeams.filter(pt => pt.projectId === p.id).forEach(pt => assignedUserIds.add(pt.userId))
  })

  const projectTeamMembers = teamMembers.filter(m => assignedUserIds.has(m.id))

  return (
    <ChannelChat
      title="Communication Center"
      description="Chat with your project team"
      channels={channels}
      sidebarMembers={projectTeamMembers.map(m => ({ id: m.id, name: m.name, role: m.role }))}
    />
  )
}
