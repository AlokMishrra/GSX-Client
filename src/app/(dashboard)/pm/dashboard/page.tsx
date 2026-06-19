"use client"
import React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Button } from "@/components/ui/button"
import { PageHeader } from "@/components/layout/page-header"
import { useApp } from "@/lib/app-context"
import { formatDate, getStatusColor, getProgressColor } from "@/lib/utils"
import { FolderKanban, Users, Clock, AlertTriangle } from "lucide-react"
import Link from "next/link"

export default function PMDashboard() {
  const { projects, tasks, approvals, teamMembers, reports } = useApp()
  const activeProjects = projects.filter(p => p.status !== "COMPLETED")
  const pendingTasks = tasks.filter(t => t.status !== "COMPLETED")
  const pendingApprovals = approvals.filter(a => a.status === "PENDING")

  return (
    <div className="space-y-6">
      <PageHeader
        title="Welcome, Project Manager 👋"
        description="Overview of all your projects"
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-blue-100 flex items-center justify-center">
                <FolderKanban className="h-5 w-5 text-blue-600" />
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
              <div className="h-10 w-10 rounded-lg bg-yellow-100 flex items-center justify-center">
                <Clock className="h-5 w-5 text-yellow-600" />
              </div>
              <div>
                <p className="text-xs text-gray-500">Pending Tasks</p>
                <p className="text-lg font-bold">{pendingTasks.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-orange-100 flex items-center justify-center">
                <AlertTriangle className="h-5 w-5 text-orange-600" />
              </div>
              <div>
                <p className="text-xs text-gray-500">Pending Approvals</p>
                <p className="text-lg font-bold">{pendingApprovals.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-green-100 flex items-center justify-center">
                <Users className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="text-xs text-gray-500">Team Members</p>
                <p className="text-lg font-bold">{teamMembers.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Projects</CardTitle>
          <Link href="/pm/projects" className="text-sm text-blue-600 hover:underline">View All</Link>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-gray-50">
                  <th className="text-left p-4 font-medium text-gray-500">Project Name</th>
                  <th className="text-left p-4 font-medium text-gray-500">Status</th>
                  <th className="text-left p-4 font-medium text-gray-500">Progress</th>
                  <th className="text-left p-4 font-medium text-gray-500">Start Date</th>
                </tr>
              </thead>
              <tbody>
                {projects.map((project) => (
                  <tr key={project.id} className="border-b last:border-0 hover:bg-gray-50">
                    <td className="p-4">
                      <p className="font-mono text-xs text-gray-400">{project.id}</p>
                      <p className="font-medium text-gray-900">{project.name}</p>
                      <p className="text-xs text-gray-500">{project.type}</p>
                    </td>
                    <td className="p-4">
                      <Badge className={getStatusColor(project.status)}>{project.status}</Badge>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <Progress value={project.progress} className="h-2 w-24" />
                        <span className={`text-xs font-semibold ${getProgressColor(project.progress)}`}>{project.progress}%</span>
                      </div>
                    </td>
                    <td className="p-4 text-gray-600">{formatDate(project.startDate)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Pending Approvals</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {pendingApprovals.length === 0 && <p className="text-sm text-gray-400 text-center py-4">No pending approvals</p>}
              {pendingApprovals.map((approval) => (
                <div key={approval.id} className="flex items-center justify-between p-3 rounded-lg bg-gray-50">
                  <div>
                    <p className="font-mono text-xs text-gray-400">{approval.id}</p>
                    <p className="font-medium text-gray-900">{approval.title}</p>
                    <p className="text-xs text-gray-500">{approval.type} | {formatDate(approval.createdAt)}</p>
                  </div>
                  <Link href="/pm/approvals"><Button size="sm" variant="outline">Review</Button></Link>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Reports</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {reports.length === 0 && <p className="text-sm text-gray-400 text-center py-4">No reports yet</p>}
              {reports.slice(0, 3).map((report) => (
                <div key={report.id} className="flex items-center justify-between p-3 rounded-lg bg-gray-50">
                  <div>
                    <p className="font-mono text-xs text-gray-400">{report.id}</p>
                    <p className="font-medium text-gray-900">Report - {formatDate(report.date)}</p>
                    <p className="text-xs text-gray-500">{report.hoursWorked}h | {report.tasksCompleted.length} tasks done</p>
                  </div>
                  <Link href="/pm/reports"><Button size="sm" variant="ghost">View</Button></Link>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
