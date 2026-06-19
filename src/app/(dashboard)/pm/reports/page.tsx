"use client"
import React, { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { PageHeader } from "@/components/layout/page-header"
import { useApp } from "@/lib/app-context"
import { formatDate } from "@/lib/utils"
import { Download, Eye } from "lucide-react"
import type { DailyReport } from "@/types"

export default function PMReportsPage() {
  const { reports } = useApp()
  const [viewReport, setViewReport] = useState<DailyReport | null>(null)

  const handleExport = () => {
    const csv = reports.map(r => `Date: ${r.date}, Hours: ${r.hoursWorked}, Tasks Done: ${r.tasksCompleted.join("; ")}, Blockers: ${r.blockers.join("; ")}`).join("\n")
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
        description="Manage daily team reports"
        actions={
          <Button onClick={handleExport}>
            <Download size={16} className="mr-2" /> Export All
          </Button>
        }
      />
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-gray-50">
                  <th className="text-left p-4 font-medium text-gray-500">Date</th>
                  <th className="text-left p-4 font-medium text-gray-500">Team Member</th>
                  <th className="text-left p-4 font-medium text-gray-500">Hours</th>
                  <th className="text-left p-4 font-medium text-gray-500">Tasks Done</th>
                  <th className="text-left p-4 font-medium text-gray-500">Blockers</th>
                  <th className="text-left p-4 font-medium text-gray-500">Actions</th>
                </tr>
              </thead>
              <tbody>
                {reports.length === 0 && (
                  <tr><td colSpan={6} className="p-8 text-center text-gray-400">No reports yet</td></tr>
                )}
                {reports.map((report) => (
                  <tr key={report.id} className="border-b last:border-0 hover:bg-gray-50">
                    <td className="p-4"><p className="font-mono text-xs text-gray-400">{report.id}</p><p className="text-sm text-gray-600">{formatDate(report.date)}</p></td>
                    <td className="p-4 text-gray-600">{report.teamMember?.name || report.teamMemberId}</td>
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

      <Dialog open={!!viewReport} onOpenChange={(v) => { if (!v) setViewReport(null) }}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Report - {viewReport ? formatDate(viewReport.date) : ""}</DialogTitle>
          </DialogHeader>
          {viewReport && (
            <div className="space-y-4">
              <div>
                <p className="text-xs text-gray-500 font-medium">Hours Worked</p>
                <p className="text-lg font-bold">{viewReport.hoursWorked}h</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 font-medium">Tasks Completed</p>
                <ul className="list-disc list-inside text-sm text-gray-700">
                  {viewReport.tasksCompleted.map((t, i) => <li key={i}>{t}</li>)}
                </ul>
              </div>
              <div>
                <p className="text-xs text-gray-500 font-medium">Tasks In Progress</p>
                <ul className="list-disc list-inside text-sm text-gray-700">
                  {viewReport.tasksInProgress.map((t, i) => <li key={i}>{t}</li>)}
                </ul>
              </div>
              <div>
                <p className="text-xs text-gray-500 font-medium">Blockers</p>
                {viewReport.blockers.length === 0 ? (
                  <p className="text-sm text-gray-400">No blockers</p>
                ) : (
                  <ul className="list-disc list-inside text-sm text-red-600">
                    {viewReport.blockers.map((b, i) => <li key={i}>{b}</li>)}
                  </ul>
                )}
              </div>
              <div>
                <p className="text-xs text-gray-500 font-medium">Tomorrow&apos;s Plan</p>
                <ul className="list-disc list-inside text-sm text-gray-700">
                  {viewReport.tomorrowPlan.map((t, i) => <li key={i}>{t}</li>)}
                </ul>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
