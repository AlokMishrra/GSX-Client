"use client"
import React from "react"
import { ChannelChat } from "@/components/shared/channel-chat"
import { useApp } from "@/lib/app-context"

export default function PMCommunicationPage() {
  const { teamMembers, clients, projects, projectTeams } = useApp()

  const myProjects = projects

  const channels = [
    { id: "general", name: "General" },
    { id: "development", name: "Development" },
    { id: "design", name: "Design" },
    { id: "finance", name: "Finance" },
    ...myProjects.map(p => ({ id: `project-${p.id}`, name: p.name })),
  ]

  const assignedUserIds = new Set<string>()
  const assignedClientIds = new Set<string>()
  myProjects.forEach(p => {
    assignedClientIds.add(p.clientId)
    projectTeams.filter(pt => pt.projectId === p.id).forEach(pt => assignedUserIds.add(pt.userId))
  })

  const seen = new Set<string>()
  const allPeople: { id: string; name: string; role: string }[] = []
  for (const m of teamMembers.filter(m => m.id !== "USR-010" && assignedUserIds.has(m.id))) {
    if (!seen.has(m.id)) { seen.add(m.id); allPeople.push({ id: m.id, name: m.name, role: m.role }) }
  }
  for (const c of clients) {
    const clientUserId = c.userId
    if (clientUserId && !seen.has(clientUserId) && assignedClientIds.has(c.id)) {
      seen.add(clientUserId)
      allPeople.push({ id: clientUserId, name: c.companyName, role: "CLIENT" })
    }
  }

  return (
    <ChannelChat
      title="Communication"
      description="Chat with your project team and clients"
      channels={channels}
      sidebarMembers={allPeople}
    />
  )
}
