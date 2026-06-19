"use client"
import React, { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { PageHeader } from "@/components/layout/page-header"
import { useApp } from "@/lib/app-context"
import { getPriorityColor } from "@/lib/utils"
import { HeadphonesIcon } from "lucide-react"
import type { TicketStatus } from "@/types"

export default function PMTicketsPage() {
  const { tickets, updateTicket } = useApp()
  const [filter, setFilter] = useState<string>("all")

  const filtered = filter === "all" ? tickets : tickets.filter(t => t.status === filter)

  const counts = {
    all: tickets.length,
    OPEN: tickets.filter(t => t.status === "OPEN").length,
    IN_PROGRESS: tickets.filter(t => t.status === "IN_PROGRESS").length,
    RESOLVED: tickets.filter(t => t.status === "RESOLVED").length,
    CLOSED: tickets.filter(t => t.status === "CLOSED").length,
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Support Tickets" description="Manage client support tickets" />
      <Tabs value={filter} onValueChange={setFilter}>
        <TabsList>
          <TabsTrigger value="all">All ({counts.all})</TabsTrigger>
          <TabsTrigger value="OPEN">Open ({counts.OPEN})</TabsTrigger>
          <TabsTrigger value="IN_PROGRESS">In Progress ({counts.IN_PROGRESS})</TabsTrigger>
          <TabsTrigger value="RESOLVED">Resolved ({counts.RESOLVED})</TabsTrigger>
        </TabsList>
        <TabsContent value={filter} className="mt-4">
          <div className="space-y-4">
            {filtered.length === 0 && (
              <p className="text-center text-gray-400 py-8">No tickets found</p>
            )}
            {filtered.map((ticket) => (
              <Card key={ticket.id}>
                <CardContent className="p-5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-start gap-4">
                      <div className="h-10 w-10 rounded-lg bg-gray-100 flex items-center justify-center">
                        <HeadphonesIcon className="h-5 w-5 text-gray-600" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-gray-400 font-mono">{ticket.ticketNumber}</span>
                          <span className="font-mono text-xs text-gray-400">{ticket.id}</span>
                          <Badge variant="outline" className="text-[10px]">{ticket.type}</Badge>
                        </div>
                        <h3 className="font-semibold text-gray-900 mt-1">{ticket.title}</h3>
                        <p className="text-sm text-gray-500 mt-1">{ticket.description}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge className={getPriorityColor(ticket.priority)}>{ticket.priority}</Badge>
                      <Select defaultValue={ticket.status} onValueChange={(v) => updateTicket(ticket.id, { status: v as TicketStatus })}>
                        <SelectTrigger className="w-36 h-8">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="OPEN">Open</SelectItem>
                          <SelectItem value="ASSIGNED">Assigned</SelectItem>
                          <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
                          <SelectItem value="RESOLVED">Resolved</SelectItem>
                          <SelectItem value="CLOSED">Closed</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
