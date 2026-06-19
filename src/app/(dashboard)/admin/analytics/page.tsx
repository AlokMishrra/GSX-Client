"use client"
import React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { PageHeader } from "@/components/layout/page-header"
import { useApp } from "@/lib/app-context"
import { formatCurrency, getStatusColor, getProgressColor } from "@/lib/utils"
import {
  IndianRupee, CheckSquare,
  AlertTriangle, Headphones, Ticket, BarChart3, Clock, CheckCircle
} from "lucide-react"

export default function AdminAnalyticsPage() {
  const { projects, invoices, tasks, teamMembers, tickets } = useApp()

  // Revenue metrics
  const totalRevenue = invoices.reduce((sum, inv) => sum + inv.totalAmount, 0)
  const collected = invoices.filter(i => i.status === "PAID").reduce((sum, inv) => sum + inv.totalAmount, 0)
  const pending = totalRevenue - collected
  const overdue = invoices.filter(i => i.status === "OVERDUE").reduce((sum, inv) => sum + inv.totalAmount, 0)

  // Project metrics
  const totalProjects = projects.length
  const activeProjects = projects.filter(p => p.status !== "COMPLETED" && p.status !== "ON_HOLD").length
  const completedProjects = projects.filter(p => p.status === "COMPLETED").length
  const delayedProjects = projects.filter(p => {
    const end = new Date(p.endDate)
    return p.status !== "COMPLETED" && end < new Date()
  }).length
  const projectStatusBreakdown = projects.reduce((acc, p) => {
    acc[p.status] = (acc[p.status] || 0) + 1
    return acc
  }, {} as Record<string, number>)

  // Team metrics
  const totalTeam = teamMembers.length
  const totalTasks = tasks.length
  const tasksCompleted = tasks.filter(t => t.status === "COMPLETED").length

  // Ticket metrics
  const totalTickets = tickets.length
  const openTickets = tickets.filter(t => t.status === "OPEN").length
  const inProgressTickets = tickets.filter(t => t.status === "IN_PROGRESS").length
  const resolvedTickets = tickets.filter(t => t.status === "RESOLVED" || t.status === "CLOSED").length

  const taskCompletionRate = totalTasks > 0 ? Math.round((tasksCompleted / totalTasks) * 100) : 0

  return (
    <div className="space-y-6">
      <PageHeader title="Analytics & Reports" description="Platform-wide analytics and insights" />

      {/* Revenue Section */}
      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Revenue</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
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
                <div className="h-10 w-10 rounded-lg bg-green-100 flex items-center justify-center">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <p className="text-xs text-gray-500">Collected</p>
                  <p className="text-lg font-bold text-green-600">{formatCurrency(collected)}</p>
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
                  <p className="text-xs text-gray-500">Pending</p>
                  <p className="text-lg font-bold text-orange-600">{formatCurrency(pending)}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-red-100 flex items-center justify-center">
                  <AlertTriangle className="h-5 w-5 text-red-600" />
                </div>
                <div>
                  <p className="text-xs text-gray-500">Overdue</p>
                  <p className="text-lg font-bold text-red-600">{formatCurrency(overdue)}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Revenue Bar */}
      <Card>
        <CardHeader><CardTitle>Revenue Breakdown</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm text-gray-600">Collected ({totalRevenue > 0 ? Math.round((collected / totalRevenue) * 100) : 0}%)</span>
                <span className="text-sm font-medium">{formatCurrency(collected)}</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div className="bg-green-500 h-3 rounded-full" style={{ width: `${totalRevenue > 0 ? (collected / totalRevenue) * 100 : 0}%` }} />
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm text-gray-600">Pending ({totalRevenue > 0 ? Math.round((pending / totalRevenue) * 100) : 0}%)</span>
                <span className="text-sm font-medium">{formatCurrency(pending)}</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div className="bg-orange-400 h-3 rounded-full" style={{ width: `${totalRevenue > 0 ? (pending / totalRevenue) * 100 : 0}%` }} />
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm text-gray-600">Overdue ({totalRevenue > 0 ? Math.round((overdue / totalRevenue) * 100) : 0}%)</span>
                <span className="text-sm font-medium">{formatCurrency(overdue)}</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div className="bg-red-500 h-3 rounded-full" style={{ width: `${totalRevenue > 0 ? (overdue / totalRevenue) * 100 : 0}%` }} />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Projects & Team Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle>Project Metrics</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 rounded-lg bg-gray-50">
                <span className="text-sm text-gray-700">Total Projects</span>
                <span className="font-semibold">{totalProjects}</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg bg-gray-50">
                <span className="text-sm text-gray-700">Active</span>
                <span className="font-semibold text-blue-600">{activeProjects}</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg bg-gray-50">
                <span className="text-sm text-gray-700">Completed</span>
                <span className="font-semibold text-green-600">{completedProjects}</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg bg-gray-50">
                <span className="text-sm text-gray-700">Delayed</span>
                <span className="font-semibold text-red-600">{delayedProjects}</span>
              </div>
              <Separator />
              <div className="space-y-2">
                <p className="text-xs font-medium text-gray-500 uppercase">Status Breakdown</p>
                {Object.entries(projectStatusBreakdown).map(([status, count]) => (
                  <div key={status} className="flex items-center justify-between">
                    <Badge className={getStatusColor(status)}>{status.replace(/_/g, " ")}</Badge>
                    <span className="text-sm font-medium">{count}</span>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Team & Tasks</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 rounded-lg bg-gray-50">
                <span className="text-sm text-gray-700">Team Members</span>
                <span className="font-semibold">{totalTeam}</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg bg-gray-50">
                <span className="text-sm text-gray-700">Total Tasks</span>
                <span className="font-semibold">{totalTasks}</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg bg-gray-50">
                <span className="text-sm text-gray-700">Tasks Completed</span>
                <span className="font-semibold text-green-600">{tasksCompleted}</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg bg-gray-50">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-700">Completion Rate</span>
                </div>
                <div className="flex items-center gap-2">
                  <Progress value={taskCompletionRate} className="h-2 w-16" />
                  <span className={`font-semibold text-sm ${getProgressColor(taskCompletionRate)}`}>{taskCompletionRate}%</span>
                </div>
              </div>
              <Separator />
              <div className="space-y-2">
                <p className="text-xs font-medium text-gray-500 uppercase">Per Member</p>
                {teamMembers.map((member) => {
                  const memberTasks = tasks.filter(t => t.assignedToId === member.id)
                  const memberCompleted = memberTasks.filter(t => t.status === "COMPLETED").length
                  return (
                    <div key={member.id} className="flex items-center justify-between p-3 rounded-lg bg-gray-50">
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 text-xs font-medium">
                          {member.name.split(" ").map(n => n[0]).join("")}
                        </div>
                        <div>
                          <span className="text-sm font-medium">{member.name}</span>
                          <p className="text-xs text-gray-500">{member.role.replace(/_/g, " ")}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 text-xs text-gray-500">
                        <CheckSquare size={12} /> {memberCompleted}/{memberTasks.length}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tickets */}
      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Tickets</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-blue-100 flex items-center justify-center">
                  <Ticket className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-xs text-gray-500">Total</p>
                  <p className="text-lg font-bold">{totalTickets}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-orange-100 flex items-center justify-center">
                  <Headphones className="h-5 w-5 text-orange-600" />
                </div>
                <div>
                  <p className="text-xs text-gray-500">Open</p>
                  <p className="text-lg font-bold text-orange-600">{openTickets}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-yellow-100 flex items-center justify-center">
                  <BarChart3 className="h-5 w-5 text-yellow-600" />
                </div>
                <div>
                  <p className="text-xs text-gray-500">In Progress</p>
                  <p className="text-lg font-bold text-yellow-600">{inProgressTickets}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-green-100 flex items-center justify-center">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <p className="text-xs text-gray-500">Resolved</p>
                  <p className="text-lg font-bold text-green-600">{resolvedTickets}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Project Breakdown */}
      <Card>
        <CardHeader><CardTitle>Project Progress</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-3">
            {projects.map((project) => (
              <div key={project.id} className="flex items-center justify-between p-3 rounded-lg bg-gray-50">
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <span className="font-medium text-sm">{project.name}</span>
                    <Badge className={getStatusColor(project.status)}>{project.status.replace(/_/g, " ")}</Badge>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">{project.type}</p>
                </div>
                <div className="flex items-center gap-3">
                  <Progress value={project.progress} className="h-2 w-20" />
                  <span className={`text-xs font-semibold ${getProgressColor(project.progress)}`}>{project.progress}%</span>
                </div>
              </div>
            ))}
            {projects.length === 0 && (
              <p className="text-sm text-gray-500 text-center py-4">No projects yet</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function Separator() {
  return <div className="h-px bg-gray-200 my-2" />
}
