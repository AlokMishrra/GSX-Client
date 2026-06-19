"use client"
import React, { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { PageHeader } from "@/components/layout/page-header"
import { useApp } from "@/lib/app-context"
import { ViewModal } from "@/components/shared/view-modal"
import { formatDate } from "@/lib/utils"
import { Download, Eye, Filter } from "lucide-react"
import type { DailyReport } from "@/types"

export default function AdminReportsPage() {
  const { reports, projects, teamMembers } = useApp()
  const [viewReport, setViewReport] = useState<DailyReport | null>(null)
  const [projectFilter, setProjectFilter] = useState("")

  const filtered = reports.filter((r) => !projectFilter || r.projectId === projectFilter)

  const getUserName = (id: string) => teamMembers.find((m) => m.id === id)?.name || id
  const getProjectName = (id: string) => projects.find((p) => p.id === id)?.name || id

  const handleExport = () => {
    const csv = filtered
      .map(
        (r) =>
          `Date: ${r.date}, Team Member: ${getUserName(r.teamMemberId)}, Hours: ${r.hoursWorked}, Tasks Done: ${r.tasksCompleted.join("; ")}, Blockers: ${r.blockers.join("; ")}`
      )
      .join("\n")
    const blob = new Blob([csv], { type: "text/csv" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "reports-export.csv"
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports Management"
        description="View and manage all team daily reports"
        actions={
          <Button onClick={handleExport}>
            <Download size={16} className="mr-2" /> Export All
          </Button>
        }
      />

      <div className="flex items-center gap-2">
        <Filter size={16} className="text-gray-400" />
        <select
          value={projectFilter}
          onChange={(e) => setProjectFilter(e.target.value)}
          className="h-9 rounded-md border border-input bg-transparent px-3 text-sm"
        >
          <option value="">All Projects</option>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-gray-50">
                  <th className="text-left p-4 font-medium text-gray-500">Date</th>
                  <th className="text-left p-4 font-medium text-gray-500">Team Member</th>
                  <th className="text-left p-4 font-medium text-gray-500">Project</th>
                  <th className="text-left p-4 font-medium text-gray-500">Hours</th>
                  <th className="text-left p-4 font-medium text-gray-500">Tasks Done</th>
                  <th className="text-left p-4 font-medium text-gray-500">Blockers</th>
                  <th className="text-left p-4 font-medium text-gray-500">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-gray-400">
                      No reports found
                    </td>
                  </tr>
                )}
                {filtered.map((report) => (
                  <tr key={report.id} className="border-b last:border-0 hover:bg-gray-50">
                    <td className="p-4">
                      <p className="font-mono text-xs text-gray-400">{report.id}</p>
                      {formatDate(report.date)}
                    </td>
                    <td className="p-4 text-gray-600">{getUserName(report.teamMemberId)}</td>
                    <td className="p-4 text-gray-600">{getProjectName(report.projectId)}</td>
                    <td className="p-4">{report.hoursWorked}h</td>
                    <td className="p-4">
                      <Badge className="bg-blue-100 text-blue-800">{report.tasksCompleted.length} tasks</Badge>
                    </td>
                    <td className="p-4">
                      {report.blockers.length > 0 ? (
                        <Badge className="bg-red-100 text-red-800">{report.blockers.length} blocker(s)</Badge>
                      ) : (
                        <span className="text-gray-400">None</span>
                      )}
                    </td>
                    <td className="p-4">
                      <Button variant="ghost" size="sm" onClick={() => setViewReport(report)}>
                        <Eye size={14} />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <ViewModal
        open={!!viewReport}
        onOpenChange={(v) => { if (!v) setViewReport(null) }}
        title={`Report - ${viewReport ? formatDate(viewReport.date) : ""}`}
        subtitle={viewReport ? getUserName(viewReport.teamMemberId) : ""}
        fields={[
          { label: "Date", value: viewReport?.date, type: "date" },
          { label: "Team Member", value: viewReport ? getUserName(viewReport.teamMemberId) : "" },
          { label: "Project", value: viewReport ? getProjectName(viewReport.projectId) : "" },
          { label: "Hours Worked", value: viewReport ? `${viewReport.hoursWorked}h` : "" },
          {
            label: "Tasks Completed",
            value: viewReport?.tasksCompleted.map((t) => `• ${t}`).join("\n") || "None",
            type: "textarea",
          },
          {
            label: "Tasks In Progress",
            value: viewReport?.tasksInProgress.map((t) => `• ${t}`).join("\n") || "None",
            type: "textarea",
          },
          {
            label: "Blockers",
            value: viewReport?.blockers.map((b) => `• ${b}`).join("\n") || "None",
            type: "textarea",
          },
          {
            label: "Tomorrow's Plan",
            value: viewReport?.tomorrowPlan.map((t) => `• ${t}`).join("\n") || "None",
            type: "textarea",
          },
        ]}
      />
    </div>
  )
}
