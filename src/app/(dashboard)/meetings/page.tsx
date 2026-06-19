"use client"
import React, { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { PageHeader } from "@/components/layout/page-header"
import { useClientFilter } from "@/lib/use-client-filter"
import { FormModal, ConfirmDialog } from "@/components/shared/form-modal"
import { formatDate } from "@/lib/utils"
import { Video, Calendar, Clock, FileText, Plus, Play, Trash2 } from "lucide-react"

export default function MeetingsPage() {
  const { meetings, projects, addMeeting, deleteMeeting } = useClientFilter()
  const [addOpen, setAddOpen] = useState(false)
  const [deleteId, setDeleteId] = useState<string | null>(null)

  const getProjectName = (id: string) => projects.find(p => p.id === id)?.name || id

  return (
    <div className="space-y-6">
      <PageHeader
        title="Meetings"
        description="View all meetings and notes"
        actions={<Button onClick={() => setAddOpen(true)}><Plus size={16} className="mr-2" /> Schedule Meeting</Button>}
      />

      <div className="space-y-4">
        {meetings.map((meeting) => (
          <Card key={meeting.id}>
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-4">
                  <div className="h-12 w-12 rounded-lg bg-blue-100 flex items-center justify-center">
                    <Video className="h-6 w-6 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-400 font-mono">{meeting.id}</p>
                    <h3 className="font-semibold text-gray-900">{meeting.title}</h3>
                    <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                      <span className="flex items-center gap-1"><Calendar size={12} /> {formatDate(meeting.date)}</span>
                      <span className="flex items-center gap-1"><Clock size={12} /> {meeting.time}</span>
                      <Badge variant="outline" className="text-[10px]">{getProjectName(meeting.projectId)}</Badge>
                    </div>
                    {meeting.notes && <p className="text-sm text-gray-600 mt-3 p-3 bg-gray-50 rounded-lg">{meeting.notes}</p>}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {meeting.recording && (
                    <Button variant="outline" size="sm"><Play size={14} className="mr-1" /> Recording</Button>
                  )}
                  <Button variant="ghost" size="sm"><FileText size={14} className="mr-1" /> Notes</Button>
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-red-500" onClick={() => setDeleteId(meeting.id)}><Trash2 size={14} /></Button>
                </div>
              </div>

              {meeting.actionItems && meeting.actionItems.length > 0 && (
                <div className="mt-4 pt-4 border-t">
                  <h4 className="text-sm font-medium text-gray-900 mb-3">Action Items</h4>
                  <div className="space-y-2">
                    {meeting.actionItems.map((item) => (
                      <div key={item.id} className="flex items-center justify-between p-3 rounded-lg bg-gray-50">
                        <div className="flex items-center gap-3">
                          <div className={`h-2 w-2 rounded-full ${item.status === "COMPLETED" ? "bg-green-500" : "bg-yellow-500"}`} />
                          <div>
                            <p className="text-sm text-gray-900">{item.description}</p>
                            <p className="text-xs text-gray-500">Owner: {item.owner} | Due: {formatDate(item.dueDate)}</p>
                          </div>
                        </div>
                        <Badge className={item.status === "COMPLETED" ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"}>{item.status}</Badge>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
        {meetings.length === 0 && <p className="text-center py-12 text-gray-500">No meetings scheduled</p>}
      </div>

      <FormModal
        key="client-add-meeting"
        open={addOpen}
        onOpenChange={setAddOpen}
        title="Schedule Meeting"
        fields={[
          { name: "title", label: "Meeting Title", required: true, placeholder: "Enter meeting title" },
          { name: "date", label: "Date", type: "date", required: true },
          { name: "time", label: "Time", required: true, placeholder: "10:00 AM" },
          { name: "notes", label: "Notes", type: "textarea", placeholder: "Meeting agenda or notes" },
          { name: "projectId", label: "Project", type: "select", required: true, options: projects.map(p => ({ label: p.name, value: p.id })) },
        ]}
        onSubmit={(data) => addMeeting({
          title: data.title, date: data.date, time: data.time,
          notes: data.notes || "", projectId: data.projectId,
        })}
      />

      <ConfirmDialog
        open={!!deleteId}
        onOpenChange={(open) => { if (!open) setDeleteId(null) }}
        title="Delete Meeting"
        description="Are you sure you want to delete this meeting?"
        onConfirm={() => { if (deleteId) { deleteMeeting(deleteId); setDeleteId(null) } }}
      />
    </div>
  )
}
