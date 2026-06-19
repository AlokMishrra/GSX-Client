"use client"
import React, { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { PageHeader } from "@/components/layout/page-header"
import { useApp } from "@/lib/app-context"
import { FormModal, ConfirmDialog } from "@/components/shared/form-modal"
import { formatDate } from "@/lib/utils"
import { Plus, Video, Calendar, Clock, Trash2 } from "lucide-react"

export default function PMMeetingsPage() {
  const { meetings, projects, addMeeting, deleteMeeting } = useApp()
  const [open, setOpen] = useState(false)
  const [deleteId, setDeleteId] = useState<string | null>(null)

  const handleSubmit = (data: Record<string, string>) => {
    addMeeting({
      title: data.title,
      date: data.date,
      time: data.time,
      notes: data.notes || "",
      projectId: data.projectId,
    })
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Meetings"
        description="Schedule and manage meetings"
        actions={
          <Button onClick={() => setOpen(true)}>
            <Plus size={16} className="mr-2" /> Schedule Meeting
          </Button>
        }
      />
      <div className="space-y-4">
        {meetings.length === 0 && (
          <Card><CardContent className="p-8 text-center text-gray-400">No meetings scheduled yet.</CardContent></Card>
        )}
        {meetings.map((meeting) => (
          <Card key={meeting.id}>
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
                      <span className="flex items-center gap-1"><Calendar size={12} /> {formatDate(meeting.date)}</span>
                      <span className="flex items-center gap-1"><Clock size={12} /> {meeting.time}</span>
                      <Badge variant="outline" className="text-[10px]">{projects.find(p => p.id === meeting.projectId)?.name || meeting.projectId}</Badge>
                    </div>
                    {meeting.notes && <p className="text-sm text-gray-600 mt-3 p-3 bg-gray-50 rounded-lg">{meeting.notes}</p>}
                  </div>
                </div>
                <Button variant="ghost" size="sm" className="text-red-600" onClick={() => setDeleteId(meeting.id)}>
                  <Trash2 size={14} />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <FormModal
        key="pm-add-meeting"
        open={open}
        onOpenChange={setOpen}
        title="Schedule Meeting"
        description="Create a new meeting"
        onSubmit={handleSubmit}
        fields={[
          { name: "title", label: "Meeting Title", required: true, placeholder: "Enter meeting title" },
          { name: "date", label: "Date", type: "date", required: true },
          { name: "time", label: "Time", required: true, placeholder: "e.g. 10:00 AM" },
          { name: "projectId", label: "Project", type: "select", required: true, options: projects.map(p => ({ label: p.name, value: p.id })) },
          { name: "notes", label: "Notes", type: "textarea", placeholder: "Meeting agenda or notes" },
        ]}
      />

      <ConfirmDialog
        open={!!deleteId}
        onOpenChange={(v) => { if (!v) setDeleteId(null) }}
        title="Delete Meeting"
        description="Are you sure you want to delete this meeting?"
        onConfirm={() => { if (deleteId) { deleteMeeting(deleteId); setDeleteId(null) } }}
      />
    </div>
  )
}
