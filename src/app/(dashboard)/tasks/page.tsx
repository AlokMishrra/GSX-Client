"use client"
import React, { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { PageHeader } from "@/components/layout/page-header"
import { useClientFilter } from "@/lib/use-client-filter"
import { formatDate, getPriorityColor } from "@/lib/utils"
import type { TaskStatus } from "@/types"

export default function TasksPage() {
  const { tasks } = useClientFilter()
  const [filter, setFilter] = useState("all")

  const filteredTasks = filter === "all" ? tasks : tasks.filter(t => t.status === filter.toUpperCase().replace(" ", "_") as TaskStatus)

  return (
    <div className="space-y-6">
      <PageHeader
        title="Tasks"
        description="View and track all your tasks"
      />

      <Tabs value={filter} onValueChange={setFilter}>
        <TabsList>
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="in_progress">In Progress</TabsTrigger>
          <TabsTrigger value="completed">Completed</TabsTrigger>
          <TabsTrigger value="pending">Pending</TabsTrigger>
          <TabsTrigger value="review">Review</TabsTrigger>
        </TabsList>

        <TabsContent value={filter} className="mt-4">
          <Card>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b bg-gray-50">
                      <th className="text-left p-4 font-medium text-gray-500">Task</th>
                      <th className="text-left p-4 font-medium text-gray-500">Priority</th>
                      <th className="text-left p-4 font-medium text-gray-500">Status</th>
                      <th className="text-left p-4 font-medium text-gray-500">Due Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredTasks.map((task) => (
                      <tr key={task.id} className="border-b last:border-0 hover:bg-gray-50">
                        <td className="p-4">
                          <p className="font-mono text-xs text-gray-400">{task.id}</p>
                          <p className="font-medium text-gray-900">{task.name}</p>
                          <p className="text-xs text-gray-500 mt-1 line-clamp-1">{task.description}</p>
                        </td>
                        <td className="p-4"><Badge className={getPriorityColor(task.priority)}>{task.priority}</Badge></td>
                        <td className="p-4">
                          <Badge variant="outline">{task.status.replace("_", " ")}</Badge>
                        </td>
                        <td className="p-4 text-gray-600">{formatDate(task.dueDate)}</td>
                      </tr>
                    ))}
                    {filteredTasks.length === 0 && (
                      <tr><td colSpan={4} className="p-4 text-center text-gray-500">No tasks found</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
