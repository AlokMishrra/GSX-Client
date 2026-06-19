"use client"
import React from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { PageHeader } from "@/components/layout/page-header"
import { useClientFilter } from "@/lib/use-client-filter"
import { formatDate, getStatusColor, getProgressColor } from "@/lib/utils"
import { Calendar, CheckCircle, Clock, Flag } from "lucide-react"

export default function MilestonesPage() {
  const { milestones, projects } = useClientFilter()

  const totalCompleted = milestones.filter(m => m.status === "COMPLETED" || m.status === "APPROVED").length
  const inProgress = milestones.filter(m => m.status === "IN_PROGRESS").length
  const pending = milestones.filter(m => m.status === "PENDING").length
  const overallProgress = milestones.length > 0 ? Math.round(milestones.reduce((sum, m) => sum + m.completionPercent, 0) / milestones.length) : 0

  return (
    <div className="space-y-6">
      <PageHeader
        title="Milestones"
        description="Track progress for all projects"
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-blue-100 flex items-center justify-center"><Flag className="h-5 w-5 text-blue-600" /></div>
              <div><p className="text-xs text-gray-500">Total Milestones</p><p className="text-lg font-bold">{milestones.length}</p></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-green-100 flex items-center justify-center"><CheckCircle className="h-5 w-5 text-green-600" /></div>
              <div><p className="text-xs text-gray-500">Completed</p><p className="text-lg font-bold">{totalCompleted}</p></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-yellow-100 flex items-center justify-center"><Clock className="h-5 w-5 text-yellow-600" /></div>
              <div><p className="text-xs text-gray-500">In Progress</p><p className="text-lg font-bold">{inProgress}</p></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-gray-100 flex items-center justify-center"><Flag className="h-5 w-5 text-gray-600" /></div>
              <div><p className="text-xs text-gray-500">Pending</p><p className="text-lg font-bold">{pending}</p></div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-semibold text-gray-900">Overall Project Progress</h3>
            <span className={`text-sm font-bold ${getProgressColor(overallProgress)}`}>{overallProgress}%</span>
          </div>
          <Progress value={overallProgress} className="h-3" />
        </CardContent>
      </Card>

      <div className="space-y-4">
        {milestones.map((milestone, i) => {
          const project = projects.find(p => p.id === milestone.projectId)
          return (
            <Card key={milestone.id}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className={`h-10 w-10 rounded-full flex items-center justify-center text-sm font-bold ${
                      milestone.status === "APPROVED" || milestone.status === "COMPLETED" ? "bg-green-100 text-green-600"
                        : milestone.status === "IN_PROGRESS" ? "bg-blue-100 text-blue-600" : "bg-gray-100 text-gray-400"
                    }`}>{i + 1}</div>
                    <div>
                      <p className="text-xs text-gray-400 font-mono">{milestone.id}</p>
                      <h3 className="font-semibold text-gray-900">{milestone.name}</h3>
                      <p className="text-sm text-gray-500">{milestone.description}</p>
                      {project && <p className="text-xs text-gray-400 mt-1">Project: {project.name}</p>}
                      <div className="flex items-center gap-4 mt-2 text-xs text-gray-400">
                        <span className="flex items-center gap-1"><Calendar size={12} /> Due: {formatDate(milestone.dueDate)}</span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right flex flex-col items-end gap-2">
                    <Badge className={getStatusColor(milestone.status)}>{milestone.status.replace("_", " ")}</Badge>
                    <div>
                      <Progress value={milestone.completionPercent} className="h-2 w-32" />
                      <p className="text-xs text-gray-500 mt-1">{milestone.completionPercent}%</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
        {milestones.length === 0 && (
          <Card><CardContent className="p-8 text-center text-gray-500">No milestones found</CardContent></Card>
        )}
      </div>
    </div>
  )
}
