"use client"
import React, { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { PageHeader } from "@/components/layout/page-header"
import { useClientFilter } from "@/lib/use-client-filter"
import { FormModal } from "@/components/shared/form-modal"
import { formatDate, getPriorityColor } from "@/lib/utils"
import { HeadphonesIcon, Plus, Bug, Lightbulb, Wrench, CreditCard } from "lucide-react"
import type { TicketType, TicketStatus, Priority } from "@/types"

const typeIcons: Record<string, React.ElementType> = {
  BUG: Bug, FEATURE: Lightbulb, TECHNICAL: Wrench, BILLING: CreditCard,
}

export default function TicketsPage() {
  const { clientId, tickets, projects, addTicket } = useClientFilter()
  const [activeTab, setActiveTab] = useState("all")
  const [addOpen, setAddOpen] = useState(false)

  const filteredTickets = activeTab === "all" ? tickets : tickets.filter(t => t.status === activeTab.toUpperCase().replace(" ", "_") as TicketStatus)

  return (
    <div className="space-y-6">
      <PageHeader
        title="Support Tickets"
        description="Raise and track your tickets"
        actions={<Button onClick={() => setAddOpen(true)}><Plus size={16} className="mr-2" /> New Ticket</Button>}
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-blue-100 flex items-center justify-center"><HeadphonesIcon className="h-5 w-5 text-blue-600" /></div>
              <div><p className="text-xs text-gray-500">Total</p><p className="text-lg font-bold">{tickets.length}</p></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-orange-100 flex items-center justify-center"><HeadphonesIcon className="h-5 w-5 text-orange-600" /></div>
              <div><p className="text-xs text-gray-500">Open</p><p className="text-lg font-bold">{tickets.filter(t => t.status === "OPEN").length}</p></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-yellow-100 flex items-center justify-center"><HeadphonesIcon className="h-5 w-5 text-yellow-600" /></div>
              <div><p className="text-xs text-gray-500">In Progress</p><p className="text-lg font-bold">{tickets.filter(t => t.status === "IN_PROGRESS").length}</p></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-green-100 flex items-center justify-center"><HeadphonesIcon className="h-5 w-5 text-green-600" /></div>
              <div><p className="text-xs text-gray-500">Resolved</p><p className="text-lg font-bold">{tickets.filter(t => t.status === "RESOLVED" || t.status === "CLOSED").length}</p></div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="open">Open</TabsTrigger>
          <TabsTrigger value="in_progress">In Progress</TabsTrigger>
          <TabsTrigger value="resolved">Resolved</TabsTrigger>
          <TabsTrigger value="closed">Closed</TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="mt-4">
          <div className="space-y-4">
            {filteredTickets.map((ticket) => {
              const TypeIcon = typeIcons[ticket.type] || HeadphonesIcon
              return (
                <Card key={ticket.id}>
                  <CardContent className="p-5">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-4">
                        <div className="h-10 w-10 rounded-lg bg-gray-100 flex items-center justify-center">
                          <TypeIcon className="h-5 w-5 text-gray-600" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-gray-400 font-mono">{ticket.id}</span>
                            <span className="text-xs text-gray-400 font-mono">{ticket.ticketNumber}</span>
                            <Badge variant="outline" className="text-[10px]">{ticket.type}</Badge>
                          </div>
                          <h3 className="font-semibold text-gray-900 mt-1">{ticket.title}</h3>
                          <p className="text-sm text-gray-500 mt-1">{ticket.description}</p>
                          <p className="text-xs text-gray-400 mt-2">Created: {formatDate(ticket.createdAt)}</p>
                        </div>
                      </div>
                      <Badge className={getPriorityColor(ticket.priority)}>{ticket.priority}</Badge>
                      <Badge variant="outline" className="text-xs">{ticket.status}</Badge>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
            {filteredTickets.length === 0 && <p className="text-center py-12 text-gray-500">No tickets found</p>}
          </div>
        </TabsContent>
      </Tabs>

      <FormModal
        open={addOpen}
        onOpenChange={setAddOpen}
        title="Create Ticket"
        fields={[
          { name: "title", label: "Title", required: true, placeholder: "Brief description of the issue" },
          { name: "description", label: "Description", type: "textarea", required: true, placeholder: "Detailed description" },
          { name: "type", label: "Type", type: "select", required: true, options: [
            { label: "Bug", value: "BUG" }, { label: "Feature", value: "FEATURE" },
            { label: "Technical", value: "TECHNICAL" }, { label: "Billing", value: "BILLING" },
          ]},
          { name: "priority", label: "Priority", type: "select", required: true, defaultValue: "MEDIUM", options: [
            { label: "Low", value: "LOW" }, { label: "Medium", value: "MEDIUM" },
            { label: "High", value: "HIGH" }, { label: "Critical", value: "CRITICAL" },
          ]},
          { name: "projectId", label: "Project", type: "select", required: true, options: projects.map(p => ({ label: p.name, value: p.id })) },
        ]}
        onSubmit={async (data) => {
          if (!clientId) return
          await addTicket({
            title: data.title, description: data.description, type: data.type as TicketType,
            priority: data.priority as Priority, projectId: data.projectId, clientId, status: "OPEN", ticketNumber: "",
          })
        }}
      />

    </div>
  )
}
