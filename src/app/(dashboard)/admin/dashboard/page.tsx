"use client"
import React, { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Button } from "@/components/ui/button"
import { PageHeader } from "@/components/layout/page-header"
import { useApp } from "@/lib/app-context"
import { ViewModal } from "@/components/shared/view-modal"
import { formatCurrency, getStatusColor } from "@/lib/utils"
import { Users, FolderKanban, IndianRupee, Clock, Eye } from "lucide-react"
import type { Project, Client } from "@/types"

export default function AdminDashboard() {
  const { clients, projects, invoices, tickets, approvals } = useApp()
  const [viewProject, setViewProject] = useState<Project | null>(null)
  const [viewClient, setViewClient] = useState<Client | null>(null)

  const totalRevenue = invoices.reduce((sum, inv) => sum + inv.totalAmount, 0)
  const paidRevenue = invoices.filter(i => i.status === "PAID").reduce((sum, inv) => sum + inv.totalAmount, 0)
  const pendingRevenue = totalRevenue - paidRevenue
  const activeProjects = projects.filter(p => p.status !== "COMPLETED")
  const openTickets = tickets.filter(t => t.status === "OPEN" || t.status === "IN_PROGRESS")
  const pendingApprovals = approvals.filter(a => a.status === "PENDING")

  return (
    <div className="space-y-6">
      <PageHeader title="Welcome, Admin" description="Overview of the entire platform" />

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-blue-100 flex items-center justify-center">
                <Users className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-xs text-gray-500">Total Clients</p>
                <p className="text-lg font-bold">{clients.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-green-100 flex items-center justify-center">
                <FolderKanban className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="text-xs text-gray-500">Active Projects</p>
                <p className="text-lg font-bold">{activeProjects.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-purple-100 flex items-center justify-center">
                <IndianRupee className="h-5 w-5 text-purple-600" />
              </div>
              <div>
                <p className="text-xs text-gray-500">Total Revenue</p>
                <p className="text-lg font-bold">{formatCurrency(totalRevenue)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-orange-100 flex items-center justify-center">
                <Clock className="h-5 w-5 text-orange-600" />
              </div>
              <div>
                <p className="text-xs text-gray-500">Pending Revenue</p>
                <p className="text-lg font-bold text-orange-600">{formatCurrency(pendingRevenue)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-red-100 flex items-center justify-center">
                <span className="text-red-600 font-bold text-lg">{openTickets.length}</span>
              </div>
              <div>
                <p className="text-xs text-gray-500">Open Tickets</p>
                <p className="text-lg font-bold">{openTickets.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-yellow-100 flex items-center justify-center">
                <span className="text-yellow-600 font-bold text-lg">{pendingApprovals.length}</span>
              </div>
              <div>
                <p className="text-xs text-gray-500">Pending Approvals</p>
                <p className="text-lg font-bold">{pendingApprovals.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Revenue Overview</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600">Collected</span>
              <span className="font-medium">{formatCurrency(paidRevenue)}</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div
                className="bg-green-500 h-3 rounded-full transition-all"
                style={{ width: `${totalRevenue > 0 ? (paidRevenue / totalRevenue) * 100 : 0}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600">Pending</span>
              <span className="font-medium text-orange-600">{formatCurrency(pendingRevenue)}</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div
                className="bg-orange-400 h-3 rounded-full transition-all"
                style={{ width: `${totalRevenue > 0 ? (pendingRevenue / totalRevenue) * 100 : 0}%` }}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Recent Projects</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {projects.slice(0, 5).map((project) => (
                <div key={project.id} className="flex items-center justify-between p-3 rounded-lg bg-gray-50">
                  <div>
                    <p className="font-mono text-xs text-gray-400">{project.id}</p>
                    <p className="font-medium text-gray-900">{project.name}</p>
                    <p className="text-xs text-gray-500">{project.type}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Progress value={project.progress} className="h-2 w-20" />
                    <Badge className={getStatusColor(project.status)}>{project.status}</Badge>
                    <Button variant="ghost" size="sm" onClick={() => setViewProject(project)}>
                      <Eye size={14} />
                    </Button>
                  </div>
                </div>
              ))}
              {projects.length === 0 && (
                <p className="text-sm text-gray-500 text-center py-4">No projects yet</p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Clients</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {clients.slice(0, 5).map((client) => (
                <div key={client.id} className="flex items-center justify-between p-3 rounded-lg bg-gray-50">
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 text-xs font-medium">
                      {client.companyName.split(" ").map(n => n[0]).join("").slice(0, 2)}
                    </div>
                    <div>
                      <p className="font-mono text-xs text-gray-400">{client.id}</p>
                      <p className="font-medium text-gray-900">{client.companyName}</p>
                      <p className="text-xs text-gray-500">{client.city || client.country || "N/A"}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge className="bg-green-100 text-green-800">Active</Badge>
                    <Button variant="ghost" size="sm" onClick={() => setViewClient(client)}>
                      <Eye size={14} />
                    </Button>
                  </div>
                </div>
              ))}
              {clients.length === 0 && (
                <p className="text-sm text-gray-500 text-center py-4">No clients yet</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <ViewModal
        open={!!viewProject}
        onOpenChange={() => setViewProject(null)}
        title={viewProject?.name || ""}
        subtitle={viewProject?.type}
        fields={[
          { label: "Name", value: viewProject?.name },
          { label: "Type", value: viewProject?.type },
          { label: "Status", value: viewProject?.status, type: "status" },
          { label: "Progress", value: `${viewProject?.progress}%` },
          { label: "Start Date", value: viewProject?.startDate, type: "date" },
          { label: "End Date", value: viewProject?.endDate, type: "date" },
          { label: "Estimated Delivery", value: viewProject?.estimatedDelivery, type: "date" },
          { label: "Description", value: viewProject?.description, type: "textarea" },
        ]}
      />

      <ViewModal
        open={!!viewClient}
        onOpenChange={() => setViewClient(null)}
        title={viewClient?.companyName || ""}
        subtitle={viewClient?.email}
        fields={[
          { label: "Company Name", value: viewClient?.companyName },
          { label: "Email", value: viewClient?.email },
          { label: "Phone", value: viewClient?.phone },
          { label: "Address", value: viewClient?.address, type: "textarea" },
          { label: "City", value: viewClient?.city },
          { label: "State", value: viewClient?.state },
          { label: "Country", value: viewClient?.country },
          { label: "Pincode", value: viewClient?.pincode },
          { label: "GST Number", value: viewClient?.gstNumber },
        ]}
      />
    </div>
  )
}
