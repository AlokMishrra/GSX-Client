"use client"
import React, { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { PageHeader } from "@/components/layout/page-header"
import { useApp } from "@/lib/app-context"
import { FormModal, ConfirmDialog } from "@/components/shared/form-modal"
import { ViewModal } from "@/components/shared/view-modal"
import { formatDate } from "@/lib/utils"
import { Plus, Video, Calendar, Clock, Trash2, Eye, CheckCircle2 } from "lucide-react"
import type { Meeting } from "@/types"

export default function AdminMeetingsPage() {
  const { meetings, projects, addMeeting, deleteMeeting } = useApp()
  const [open, setOpen] = useState(false)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [viewMeeting, setViewMeeting] = useState<Meeting | null>(null)

  const handleSubmit = (data: Record<string, string>) => {
    addMeeting({
      title: data.title,
      date: data.date,
      time: data.time,
      notes: data.notes || "",
      projectId: data.projectId,
    })
  }

  const getProjectName = (id: string) => projects.find((p) => p.id === id)?.name || id

  return (
    <div className="space-y-6">
      <PageHeader
        title="Meetings"
        description="Schedule and manage all meetings"
        actions={
          <Button onClick={() => setOpen(true)}>
            <Plus size={16} className="mr-2" /> Schedule Meeting
          </Button>
        }
      />
      <div className="space-y-4">
        {meetings.length === 0 && (
          <Card>
            <CardContent className="p-8 text-center text-gray-400">No meetings scheduled yet.</CardContent>
          </Card>
        )}
        {meetings.map((meeting) => (
          <Card key={meeting.id} className="hover:shadow-md transition-shadow">
            <CardContent className="p-5">
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-4">
                  <div className="h-12 w-12 rounded-lg bg-blue-100 flex items-center justify-center">
                    <Video className="h-6 w-6 text-blue-600" />
                  </div>
                  <div>
                    <p className="font-mono text-xs text-gray-400">{meeting.id}</p>
                    <h3 className="font-semibold text-gray-900">{meeting.title}</h3>
                    <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                      <span className="flex items-center gap-1">
                        <Calendar size={12} /> {formatDate(meeting.date)}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock size={12} /> {meeting.time}
                      </span>
                      <Badge variant="outline" className="text-[10px]">
                        {getProjectName(meeting.projectId)}
                      </Badge>
                    </div>
                    {meeting.notes && (
                      <p className="text-sm text-gray-600 mt-3 p-3 bg-gray-50 rounded-lg">{meeting.notes}</p>
                    )}
                    {meeting.actionItems && meeting.actionItems.length > 0 && (
                      <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                        <p className="text-xs font-medium text-gray-500 mb-2">Action Items</p>
                        {meeting.actionItems.map((item) => (
                          <div key={item.id} className="flex items-center gap-2 text-sm text-gray-600">
                            <CheckCircle2
                              size={14}
                              className={
                                item.status === "COMPLETED"
                                  ? "text-green-500"
                                  : item.status === "IN_PROGRESS"
                                    ? "text-yellow-500"
                                    : "text-gray-400"
                              }
                            />
                            <span>{item.description}</span>
                            <span className="text-xs text-gray-400">({item.owner})</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="ghost" size="sm" onClick={() => setViewMeeting(meeting)}>
                    <Eye size={14} />
                  </Button>
                  <Button variant="ghost" size="sm" className="text-red-600" onClick={() => setDeleteId(meeting.id)}>
                    <Trash2 size={14} />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <FormModal
        key="add-meeting"
        open={open}
        onOpenChange={setOpen}
        title="Schedule Meeting"
        description="Create a new meeting"
        onSubmit={handleSubmit}
        fields={[
          { name: "title", label: "Meeting Title", required: true, placeholder: "Enter meeting title" },
          { name: "date", label: "Date", type: "date", required: true },
          { name: "time", label: "Time", required: true, placeholder: "e.g. 10:00 AM" },
          {
            name: "projectId",
            label: "Project",
            type: "select",
            required: true,
            options: projects.map((p) => ({ label: p.name, value: p.id })),
          },
          { name: "notes", label: "Notes", type: "textarea", placeholder: "Meeting agenda or notes" },
        ]}
      />

      <ConfirmDialog
        open={!!deleteId}
        onOpenChange={(v) => {
          if (!v) setDeleteId(null)
        }}
        title="Delete Meeting"
        description="Are you sure you want to delete this meeting?"
        onConfirm={() => {
          if (deleteId) {
            deleteMeeting(deleteId)
            setDeleteId(null)
          }
        }}
      />

      <ViewModal
        open={!!viewMeeting}
        onOpenChange={(v) => {
          if (!v) setViewMeeting(null)
        }}
        title={viewMeeting?.title || "Meeting Details"}
        fields={[
          { label: "Title", value: viewMeeting?.title },
          { label: "Date", value: viewMeeting?.date, type: "date" },
          { label: "Time", value: viewMeeting?.time },
          { label: "Project", value: viewMeeting ? getProjectName(viewMeeting.projectId) : "" },
          { label: "Notes", value: viewMeeting?.notes, type: "textarea" },
          ...(viewMeeting?.actionItems && viewMeeting.actionItems.length > 0
            ? [
                {
                  label: "Action Items",
                  value: viewMeeting.actionItems
                    .map(
                      (item) =>
                        `• ${item.description} (${item.owner} - ${item.status})`
                    )
                    .join("\n"),
                  type: "textarea" as const,
                },
              ]
            : []),
        ]}
      />
    </div>
  )
}
