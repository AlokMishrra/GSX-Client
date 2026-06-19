"use client"
import React, { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { PageHeader } from "@/components/layout/page-header"
import { useClientFilter } from "@/lib/use-client-filter"
import { FormModal } from "@/components/shared/form-modal"
import { formatDate } from "@/lib/utils"
import { BarChart3, Download, Calendar, Clock, CheckSquare, AlertTriangle, FileText, Plus } from "lucide-react"

export default function ReportsPage() {
  const { reports, projects, addReport } = useClientFilter()
  const [addOpen, setAddOpen] = useState(false)

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports"
        description="View daily progress reports"
        actions={<Button onClick={() => setAddOpen(true)}><Plus size={16} className="mr-2" /> Submit Report</Button>}
      />

      <Tabs defaultValue="daily">
        <TabsList>
          <TabsTrigger value="daily">Daily Reports</TabsTrigger>
          <TabsTrigger value="weekly">Weekly Reports</TabsTrigger>
        </TabsList>

        <TabsContent value="daily" className="mt-4">
          <div className="space-y-4">
            {reports.map((report) => (
              <Card key={report.id}>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-lg bg-blue-100 flex items-center justify-center">
                      <FileText className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-400 font-mono">{report.id}</p>
                      <CardTitle className="text-base">Daily Report - {formatDate(report.date)}</CardTitle>
                      <p className="text-xs text-gray-500 mt-0.5">
                        <span className="flex items-center gap-1"><Clock size={12} /> {report.hoursWorked} hours worked</span>
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm"><Download size={14} /></Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-3 rounded-lg bg-green-50">
                      <h4 className="text-sm font-medium text-green-800 flex items-center gap-1 mb-2"><CheckSquare size={14} /> Tasks Completed</h4>
                      <ul className="space-y-1">
                        {report.tasksCompleted.map((task, i) => (
                          <li key={i} className="text-sm text-green-700 flex items-center gap-2">
                            <div className="h-1.5 w-1.5 rounded-full bg-green-500" />{task}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="p-3 rounded-lg bg-blue-50">
                      <h4 className="text-sm font-medium text-blue-800 flex items-center gap-1 mb-2"><Clock size={14} /> Tasks In Progress</h4>
                      <ul className="space-y-1">
                        {report.tasksInProgress.map((task, i) => (
                          <li key={i} className="text-sm text-blue-700 flex items-center gap-2">
                            <div className="h-1.5 w-1.5 rounded-full bg-blue-500" />{task}
                          </li>
                        ))}
                      </ul>
                    </div>
                    {report.blockers.length > 0 && (
                      <div className="p-3 rounded-lg bg-red-50">
                        <h4 className="text-sm font-medium text-red-800 flex items-center gap-1 mb-2"><AlertTriangle size={14} /> Blockers</h4>
                        <ul className="space-y-1">
                          {report.blockers.map((blocker, i) => (
                            <li key={i} className="text-sm text-red-700 flex items-center gap-2">
                              <div className="h-1.5 w-1.5 rounded-full bg-red-500" />{blocker}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    <div className="p-3 rounded-lg bg-purple-50">
                      <h4 className="text-sm font-medium text-purple-800 flex items-center gap-1 mb-2"><Calendar size={14} /> Tomorrow&apos;s Plan</h4>
                      <ul className="space-y-1">
                        {report.tomorrowPlan.map((plan, i) => (
                          <li key={i} className="text-sm text-purple-700 flex items-center gap-2">
                            <div className="h-1.5 w-1.5 rounded-full bg-purple-500" />{plan}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
            {reports.length === 0 && <p className="text-center py-12 text-gray-500">No reports submitted yet</p>}
          </div>
        </TabsContent>

        <TabsContent value="weekly" className="mt-4">
          <div className="text-center py-12 text-gray-500">
            <BarChart3 size={48} className="mx-auto mb-4 text-gray-300" />
            <p>Weekly reports will be available at the end of each week</p>
          </div>
        </TabsContent>
      </Tabs>

      <FormModal
        open={addOpen}
        onOpenChange={setAddOpen}
        title="Submit Daily Report"
        description="Fill in your daily progress report"
        fields={[
          { name: "date", label: "Date", type: "date", required: true, defaultValue: new Date().toISOString().split("T")[0] },
          { name: "hoursWorked", label: "Hours Worked", type: "number", required: true, placeholder: "8" },
          { name: "projectId", label: "Project", type: "select", required: true, options: projects.map(p => ({ label: p.name, value: p.id })) },
          { name: "tasksCompleted", label: "Tasks Completed (one per line)", type: "textarea", required: true, placeholder: "Task 1\nTask 2" },
          { name: "tasksInProgress", label: "Tasks In Progress (one per line)", type: "textarea", required: true, placeholder: "Task A\nTask B" },
          { name: "blockers", label: "Blockers (one per line)", type: "textarea", placeholder: "Blocker 1 (optional)" },
          { name: "tomorrowPlan", label: "Tomorrow's Plan (one per line)", type: "textarea", required: true, placeholder: "Plan 1\nPlan 2" },
        ]}
        submitLabel="Submit Report"
        onSubmit={(data) => addReport({
          date: data.date, hoursWorked: parseInt(data.hoursWorked || "0"),
          projectId: data.projectId, teamMemberId: "USR-001",
          tasksCompleted: data.tasksCompleted.split("\n").filter(Boolean),
          tasksInProgress: data.tasksInProgress.split("\n").filter(Boolean),
          blockers: data.blockers ? data.blockers.split("\n").filter(Boolean) : [],
          tomorrowPlan: data.tomorrowPlan.split("\n").filter(Boolean),
        })}
      />
    </div>
  )
}
