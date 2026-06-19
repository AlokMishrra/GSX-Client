"use client"

import React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { PageHeader } from "@/components/layout/page-header"
import { useClientFilter } from "@/lib/use-client-filter"
import { useAuth } from "@/lib/auth-context"
import {
  formatCurrency,
  formatDate,
  getInitials,
  getStatusColor,
  getProgressColor,
} from "@/lib/utils"
import {
  FolderKanban,
  Clock,
  IndianRupee,
  TrendingUp,
  AlertTriangle,
  CreditCard,
} from "lucide-react"
import Link from "next/link"

export default function ClientDashboard() {
  const { user } = useAuth()
  const { projects, milestones, tasks, invoices, payments, risks, clients } = useClientFilter()
  const project = projects[0]
  const client = clients[0]
  const pendingInvoice = invoices.find((i) => i.status === "SENT" || i.status === "OVERDUE")
  const daysRemaining = project
    ? Math.max(0, Math.ceil((new Date(project.estimatedDelivery).getTime() - new Date("2025-06-19").getTime()) / (1000 * 60 * 60 * 24)))
    : 0

  const totalPaid = payments.reduce((sum, p) => sum + p.amount, 0)
  const totalProjectValue = invoices.reduce((sum, i) => sum + i.totalAmount, 0)
  const pendingAmount = totalProjectValue - totalPaid

  if (!project) return <div className="p-6 text-gray-500">No projects found.</div>

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Hello, ${user?.name || client?.companyName || "Client"} 👋`}
        description="Welcome back to your project dashboard"
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardContent className="p-6">
            <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs text-gray-400 font-mono">{project.id}</p>
                  <p className="text-sm text-gray-500">Project: {project.name}</p>
                <h3 className="text-lg font-semibold text-gray-900 mt-1">{client?.companyName}</h3>
                <div className="flex items-center gap-4 mt-3">
                  <div className="flex items-center gap-2">
                    <Avatar className="h-7 w-7">
                      <AvatarFallback className="bg-blue-100 text-blue-600 text-[10px]">
                        {getInitials(project.projectManager?.name || "PM")}
                      </AvatarFallback>
                    </Avatar>
                    <span className="text-sm text-gray-600">{project.projectManager?.name || "Project Manager"}</span>
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-sm text-gray-500">Overall Progress</span>
                  <span className={`text-lg font-bold ${getProgressColor(project.progress)}`}>{project.progress}%</span>
                </div>
                <Progress value={project.progress} className="w-48 h-2" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm text-gray-500">Outstanding Amount</span>
              <CreditCard className="h-5 w-5 text-orange-500" />
            </div>
            <div className="text-2xl font-bold text-gray-900">{formatCurrency(pendingInvoice ? pendingInvoice.totalAmount : pendingAmount)}</div>
            <p className="text-xs text-orange-600 mt-1">Due by {pendingInvoice ? formatDate(pendingInvoice.dueDate) : "N/A"}</p>
            <Button size="sm" className="mt-4 w-full" asChild>
              <Link href="/payments">Pay Now</Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-blue-100 flex items-center justify-center">
                <FolderKanban className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-xs text-gray-500">Project Progress</p>
                <p className="text-lg font-bold text-gray-900">{project.progress}%</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-green-100 flex items-center justify-center">
                <Clock className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="text-xs text-gray-500">Days Remaining</p>
                <p className="text-lg font-bold text-gray-900">{daysRemaining}</p>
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
                <p className="text-xs text-gray-500">Total Project Value</p>
                <p className="text-lg font-bold text-gray-900">{formatCurrency(totalProjectValue)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-orange-100 flex items-center justify-center">
                <TrendingUp className="h-5 w-5 text-orange-600" />
              </div>
              <div>
                <p className="text-xs text-gray-500">Pending Amount</p>
                <p className="text-lg font-bold text-gray-900">{formatCurrency(pendingAmount)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Project Timeline</CardTitle>
            <Link href="/milestones" className="text-sm text-blue-600 hover:underline">View All</Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {milestones.filter(m => m.projectId === project.id).map((milestone, i) => (
                <div key={milestone.id} className="flex items-center gap-4">
                  <div className="relative">
                    <div className={`h-8 w-8 rounded-full flex items-center justify-center text-xs font-bold ${
                      milestone.status === "APPROVED" ? "bg-green-100 text-green-600"
                        : milestone.status === "IN_PROGRESS" ? "bg-blue-100 text-blue-600"
                        : "bg-gray-100 text-gray-400"
                    }`}>{i + 1}</div>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-gray-900">{milestone.name}</p>
                      <Badge className={getStatusColor(milestone.status)}>{milestone.status.replace("_", " ")}</Badge>
                    </div>
                    <p className="text-xs text-gray-500 mt-0.5">{formatDate(milestone.dueDate)}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Payment Overview</CardTitle>
            <Link href="/payments" className="text-sm text-blue-600 hover:underline">View All</Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-gray-500">Paid Amount</p>
                  <p className="text-lg font-bold text-green-600">{formatCurrency(totalPaid)}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Remaining Amount</p>
                  <p className="text-lg font-bold text-orange-600">{formatCurrency(pendingAmount)}</p>
                </div>
              </div>
              <div className="space-y-3">
                {milestones.filter(m => m.projectId === project.id).slice(0, 4).map((m, i) => (
                  <div key={m.id} className="flex items-center justify-between p-3 rounded-lg bg-gray-50">
                    <div>
                      <p className="text-sm font-medium text-gray-900">Milestone {i + 1}: {m.name}</p>
                      <p className="text-xs text-gray-500">Due: {formatDate(m.dueDate)}</p>
                    </div>
                    <Badge className={getStatusColor(m.status)} variant="outline">
                      {m.status === "APPROVED" ? "Paid" : m.status === "IN_PROGRESS" ? "Partial" : "Pending"}
                    </Badge>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Upcoming Tasks</CardTitle>
            <Link href="/tasks" className="text-sm text-blue-600 hover:underline">View All</Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {tasks.filter(t => t.projectId === project.id && t.status !== "COMPLETED").slice(0, 4).map((task) => (
                <div key={task.id} className="flex items-center justify-between p-3 rounded-lg bg-gray-50">
                  <div className="flex items-center gap-3">
                    <div className={`h-2 w-2 rounded-full ${
                      task.priority === "HIGH" ? "bg-red-500" : task.priority === "MEDIUM" ? "bg-yellow-500" : "bg-green-500"
                    }`} />
                    <div>
                      <p className="text-sm font-medium text-gray-900">{task.name}</p>
                      <p className="text-xs text-gray-500">Due: {formatDate(task.dueDate)}</p>
                    </div>
                  </div>
                  <Badge className={getStatusColor(task.status)} variant="outline">{task.status.replace("_", " ")}</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Risks & Issues</CardTitle>
            <Link href="/tickets" className="text-sm text-blue-600 hover:underline">View All</Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {risks.filter(r => r.projectId === project.id).slice(0, 3).map((risk) => (
                <div key={risk.id} className={`flex items-center gap-3 p-3 rounded-lg border ${
                  risk.level === "HIGH" || risk.level === "CRITICAL" ? "bg-red-50 border-red-200" : "bg-yellow-50 border-yellow-200"
                }`}>
                  <AlertTriangle className={`h-5 w-5 flex-shrink-0 ${
                    risk.level === "HIGH" || risk.level === "CRITICAL" ? "text-red-500" : "text-yellow-500"
                  }`} />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">{risk.title}</p>
                    <p className="text-xs text-gray-500">{risk.description}</p>
                  </div>
                  <Badge className={risk.level === "HIGH" || risk.level === "CRITICAL" ? "bg-red-100 text-red-800" : "bg-yellow-100 text-yellow-800"}>{risk.level}</Badge>
                </div>
              ))}
              {risks.filter(r => r.projectId === project.id).length === 0 && (
                <p className="text-sm text-gray-500 text-center py-4">No risks identified</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
