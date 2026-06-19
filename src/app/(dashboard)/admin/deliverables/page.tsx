"use client"
import React, { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { PageHeader } from "@/components/layout/page-header"
import { useApp } from "@/lib/app-context"
import { ViewModal } from "@/components/shared/view-modal"
import { Eye, CheckCircle, XCircle } from "lucide-react"
import { formatDate } from "@/lib/utils"
import type { Deliverable } from "@/types"

const statusTabs: { label: string; value: string }[] = [
  { label: "All", value: "ALL" },
  { label: "Pending", value: "PENDING" },
  { label: "Approved", value: "APPROVED" },
  { label: "Rejected", value: "REJECTED" },
]

export default function AdminDeliverablesPage() {
  const { deliverables, updateDeliverable, projects, teamMembers } = useApp()
  const [activeTab, setActiveTab] = useState("ALL")
  const [viewOpen, setViewOpen] = useState(false)
  const [selected, setSelected] = useState<Deliverable | null>(null)

  const filtered = deliverables.filter(d => {
    return activeTab === "ALL" || d.status === activeTab
  })

  const tabCounts = (tab: string) => {
    if (tab === "ALL") return deliverables.length
    return deliverables.filter(d => d.status === tab).length
  }

  const getProjectName = (projectId: string) => {
    return projects.find(p => p.id === projectId)?.name || "N/A"
  }

  const getUploaderName = (userId: string) => {
    return teamMembers.find(u => u.id === userId)?.name || "N/A"
  }

  const handleApprove = (id: string) => {
    updateDeliverable(id, { status: "APPROVED" })
  }

  const handleReject = (id: string) => {
    updateDeliverable(id, { status: "REJECTED" })
  }

  const getStatusBadge = (status: string) => {
    const colors: Record<string, string> = {
      PENDING: "bg-yellow-100 text-yellow-800",
      APPROVED: "bg-green-100 text-green-800",
      REJECTED: "bg-red-100 text-red-800",
    }
    return colors[status] || "bg-gray-100 text-gray-800"
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Deliverables"
        description="View and manage project deliverables"
      />

      <div className="flex gap-2 flex-wrap">
        {statusTabs.map(tab => (
          <button
            key={tab.value}
            onClick={() => setActiveTab(tab.value)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              activeTab === tab.value
                ? "bg-blue-600 text-white"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            {tab.label} ({tabCounts(tab.value)})
          </button>
        ))}
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-gray-50">
                  <th className="text-left p-4 font-medium text-gray-500">Name</th>
                  <th className="text-left p-4 font-medium text-gray-500">Version</th>
                  <th className="text-left p-4 font-medium text-gray-500">Status</th>
                  <th className="text-left p-4 font-medium text-gray-500">Project</th>
                  <th className="text-left p-4 font-medium text-gray-500">Uploaded By</th>
                  <th className="text-left p-4 font-medium text-gray-500">Date</th>
                  <th className="text-left p-4 font-medium text-gray-500">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((d) => (
                  <tr key={d.id} className="border-b last:border-0 hover:bg-gray-50">
                    <td className="p-4">
                      <p className="font-mono text-xs text-gray-400">{d.id}</p>
                      <p className="font-medium">{d.name}</p>
                    </td>
                    <td className="p-4 text-gray-600">{d.version}</td>
                    <td className="p-4">
                      <Badge className={getStatusBadge(d.status)}>{d.status}</Badge>
                    </td>
                    <td className="p-4 text-gray-600">{getProjectName(d.projectId)}</td>
                    <td className="p-4 text-gray-600">{getUploaderName(d.uploadedById)}</td>
                    <td className="p-4 text-gray-600">{formatDate(d.createdAt)}</td>
                    <td className="p-4">
                      <div className="flex gap-2">
                        <Button variant="ghost" size="sm" onClick={() => { setSelected(d); setViewOpen(true) }}>
                          <Eye size={14} />
                        </Button>
                        {d.status === "PENDING" && (
                          <>
                            <Button variant="ghost" size="sm" onClick={() => handleApprove(d.id)}>
                              <CheckCircle size={14} className="text-green-600" />
                            </Button>
                            <Button variant="ghost" size="sm" onClick={() => handleReject(d.id)}>
                              <XCircle size={14} className="text-red-500" />
                            </Button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-gray-500">No deliverables found</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <ViewModal
        open={viewOpen}
        onOpenChange={setViewOpen}
        title={selected?.name || ""}
        subtitle={selected?.version}
        fields={[
          { label: "Name", value: selected?.name },
          { label: "Version", value: selected?.version },
          { label: "Status", value: selected?.status, type: "status" },
          { label: "Project", value: selected ? getProjectName(selected.projectId) : "" },
          { label: "Uploaded By", value: selected ? getUploaderName(selected.uploadedById) : "" },
          { label: "Upload Date", value: selected?.createdAt, type: "date" },
        ]}
        actions={
          selected?.status === "PENDING" ? (
            <>
              <Button size="sm" onClick={() => { handleApprove(selected.id); setViewOpen(false) }}>
                <CheckCircle size={14} className="mr-1" /> Approve
              </Button>
              <Button size="sm" variant="destructive" onClick={() => { handleReject(selected.id); setViewOpen(false) }}>
                <XCircle size={14} className="mr-1" /> Reject
              </Button>
            </>
          ) : undefined
        }
      />
    </div>
  )
}
