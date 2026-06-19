"use client"
import React, { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { PageHeader } from "@/components/layout/page-header"
import { useClientFilter } from "@/lib/use-client-filter"
import { formatDate, getStatusColor, getProgressColor } from "@/lib/utils"
import { Calendar, Clock } from "lucide-react"

export default function ProjectsPage() {
  const { projects, milestones, tasks } = useClientFilter()
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(projects[0]?.id || null)
  const selectedProject = projects.find(p => p.id === selectedProjectId) || projects[0]
  const projectMilestones = selectedProject ? milestones.filter(m => m.projectId === selectedProject.id) : []
  const projectTasks = selectedProject ? tasks.filter(t => t.projectId === selectedProject.id) : []

  if (projects.length === 0) return <div className="p-6 text-gray-500">No projects found.</div>

  return (
    <div className="space-y-6">
      <PageHeader title="Projects" description="View and manage all your projects" />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="space-y-4">
          {projects.map((project) => (
            <Card
              key={project.id}
              className={`cursor-pointer transition-all hover:shadow-md ${
                selectedProject?.id === project.id ? "ring-2 ring-blue-500" : ""
              }`}
              onClick={() => setSelectedProjectId(project.id)}
            >
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900">{project.name}</h3>
                    <p className="text-xs text-gray-400 font-mono mt-1">{project.id}</p>
                    <p className="text-xs text-gray-500 mt-1">{project.type}</p>
                  </div>
                  <Badge className={getStatusColor(project.status)}>{project.status}</Badge>
                </div>
                <div className="mt-3">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs text-gray-500">Progress</span>
                    <span className={`text-xs font-semibold ${getProgressColor(project.progress)}`}>{project.progress}%</span>
                  </div>
                  <Progress value={project.progress} className="h-2" />
                </div>
                <div className="flex items-center gap-4 mt-3 text-xs text-gray-500">
                  <span className="flex items-center gap-1"><Calendar size={12} /> {formatDate(project.startDate)}</span>
                  <span className="flex items-center gap-1"><Clock size={12} /> {formatDate(project.estimatedDelivery)}</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="lg:col-span-2">
          {selectedProject && (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>{selectedProject.name}</CardTitle>
                  <Badge className={getStatusColor(selectedProject.status)}>{selectedProject.status}</Badge>
                </div>
                <p className="text-sm text-gray-500">{selectedProject.description}</p>
              </CardHeader>
              <CardContent>
                <Tabs defaultValue="milestones">
                  <TabsList>
                    <TabsTrigger value="milestones">Milestones</TabsTrigger>
                    <TabsTrigger value="tasks">Tasks</TabsTrigger>
                    <TabsTrigger value="overview">Overview</TabsTrigger>
                  </TabsList>

                  <TabsContent value="milestones" className="mt-4">
                    <div className="space-y-3">
                      {projectMilestones.map((m) => (
                        <div key={m.id} className="flex items-center justify-between p-4 rounded-lg bg-gray-50 border">
                          <div>
                            <h4 className="font-medium text-gray-900">{m.name}</h4>
                            <p className="text-xs text-gray-500 mt-1">{m.description}</p>
                            <p className="text-xs text-gray-400 mt-1">Due: {formatDate(m.dueDate)}</p>
                          </div>
                          <div className="text-right">
                            <Badge className={getStatusColor(m.status)}>{m.status.replace("_", " ")}</Badge>
                            <p className="text-xs text-gray-500 mt-1">{m.completionPercent}% complete</p>
                          </div>
                        </div>
                      ))}
                      {projectMilestones.length === 0 && <p className="text-sm text-gray-500 text-center py-4">No milestones</p>}
                    </div>
                  </TabsContent>

                  <TabsContent value="tasks" className="mt-4">
                    <div className="space-y-3">
                      {projectTasks.map((task) => (
                        <div key={task.id} className="flex items-center justify-between p-4 rounded-lg bg-gray-50 border">
                          <div className="flex items-center gap-3">
                            <div className={`h-2 w-2 rounded-full ${
                              task.priority === "CRITICAL" ? "bg-red-500" :
                              task.priority === "HIGH" ? "bg-orange-500" :
                              task.priority === "MEDIUM" ? "bg-yellow-500" : "bg-green-500"
                            }`} />
                            <div>
                              <h4 className="font-medium text-gray-900">{task.name}</h4>
                              <p className="text-xs text-gray-500">Due: {formatDate(task.dueDate)}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge variant="outline" className="text-[10px]">{task.priority}</Badge>
                            <Badge className={getStatusColor(task.status)}>{task.status.replace("_", " ")}</Badge>
                          </div>
                        </div>
                      ))}
                      {projectTasks.length === 0 && <p className="text-sm text-gray-500 text-center py-4">No tasks</p>}
                    </div>
                  </TabsContent>

                  <TabsContent value="overview" className="mt-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-4 rounded-lg bg-gray-50">
                        <p className="text-xs text-gray-500">Start Date</p>
                        <p className="font-medium">{formatDate(selectedProject.startDate)}</p>
                      </div>
                      <div className="p-4 rounded-lg bg-gray-50">
                        <p className="text-xs text-gray-500">End Date</p>
                        <p className="font-medium">{formatDate(selectedProject.endDate)}</p>
                      </div>
                      <div className="p-4 rounded-lg bg-gray-50">
                        <p className="text-xs text-gray-500">Progress</p>
                        <p className="font-medium">{selectedProject.progress}%</p>
                      </div>
                      <div className="p-4 rounded-lg bg-gray-50">
                        <p className="text-xs text-gray-500">Type</p>
                        <p className="font-medium">{selectedProject.type}</p>
                      </div>
                    </div>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
