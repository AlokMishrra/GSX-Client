"use client"
import React, { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { PageHeader } from "@/components/layout/page-header"
import { useApp } from "@/lib/app-context"
import { FormModal } from "@/components/shared/form-modal"
import { formatDate } from "@/lib/utils"
import { CheckCircle, XCircle, Plus } from "lucide-react"
import type { Approval } from "@/types"

const typeOptions = [
  { label: "UI", value: "UI" },
  { label: "Feature", value: "FEATURE" },
  { label: "Content", value: "CONTENT" },
  { label: "Budget", value: "BUDGET" },
  { label: "Scope", value: "SCOPE" },
]

export default function PMApprovalsPage() {
  const { approvals, projects, updateApproval, addApproval } = useApp()
  const [open, setOpen] = useState(false)

  const handleSubmit = (data: Record<string, string>) => {
    addApproval({
      type: data.type as Approval["type"],
      title: data.title,
      description: data.description,
      status: "PENDING",
      approverId: "USR-002",
      projectId: data.projectId,
    })
  }

  const handleApprove = (id: string) => {
    updateApproval(id, { status: "APPROVED", comments: "Approved by PM" })
  }

  const handleReject = (id: string) => {
    updateApproval(id, { status: "REJECTED", comments: "Rejected by PM" })
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Approvals"
        description="Review and manage approval requests"
        actions={
          <Button onClick={() => setOpen(true)}>
            <Plus size={16} className="mr-2" /> New Request
          </Button>
        }
      />
      <Tabs defaultValue="pending">
        <TabsList>
          <TabsTrigger value="pending">Pending ({approvals.filter(a => a.status === "PENDING").length})</TabsTrigger>
          <TabsTrigger value="approved">Approved ({approvals.filter(a => a.status === "APPROVED").length})</TabsTrigger>
          <TabsTrigger value="rejected">Rejected ({approvals.filter(a => a.status === "REJECTED").length})</TabsTrigger>
        </TabsList>
        <TabsContent value="pending" className="mt-4">
          <div className="space-y-4">
            {approvals.filter(a => a.status === "PENDING").length === 0 && (
              <p className="text-center text-gray-400 py-8">No pending approvals</p>
            )}
            {approvals.filter(a => a.status === "PENDING").map((approval) => (
              <Card key={approval.id}>
                <CardContent className="p-5">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline">{approval.type}</Badge>
                        <p className="font-mono text-xs text-gray-400">{approval.id}</p>
                        <h3 className="font-semibold text-gray-900">{approval.title}</h3>
                      </div>
                      <p className="text-sm text-gray-500 mt-2">{approval.description}</p>
                      <p className="text-xs text-gray-400 mt-2">Requested: {formatDate(approval.createdAt)}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button size="sm" variant="outline" className="text-red-600" onClick={() => handleReject(approval.id)}>
                        <XCircle size={14} className="mr-1" /> Reject
                      </Button>
                      <Button size="sm" className="bg-green-600 hover:bg-green-700" onClick={() => handleApprove(approval.id)}>
                        <CheckCircle size={14} className="mr-1" /> Approve
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
        <TabsContent value="approved" className="mt-4">
          <div className="space-y-4">
            {approvals.filter(a => a.status === "APPROVED").length === 0 && (
              <p className="text-center text-gray-400 py-8">No approved approvals</p>
            )}
            {approvals.filter(a => a.status === "APPROVED").map((approval) => (
              <Card key={approval.id}>
                <CardContent className="p-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline">{approval.type}</Badge>
                        <p className="font-mono text-xs text-gray-400">{approval.id}</p>
                        <h3 className="font-semibold text-gray-900">{approval.title}</h3>
                        <Badge className="bg-green-100 text-green-800">Approved</Badge>
                      </div>
                      {approval.comments && <p className="text-sm text-green-700 mt-2 bg-green-50 p-2 rounded">{approval.comments}</p>}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
        <TabsContent value="rejected" className="mt-4">
          <div className="space-y-4">
            {approvals.filter(a => a.status === "REJECTED").length === 0 && (
              <p className="text-center text-gray-400 py-8">No rejected approvals</p>
            )}
            {approvals.filter(a => a.status === "REJECTED").map((approval) => (
              <Card key={approval.id}>
                <CardContent className="p-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline">{approval.type}</Badge>
                        <p className="font-mono text-xs text-gray-400">{approval.id}</p>
                        <h3 className="font-semibold text-gray-900">{approval.title}</h3>
                        <Badge className="bg-red-100 text-red-800">Rejected</Badge>
                      </div>
                      {approval.comments && <p className="text-sm text-red-700 mt-2 bg-red-50 p-2 rounded">{approval.comments}</p>}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      <FormModal
        open={open}
        onOpenChange={setOpen}
        title="New Approval Request"
        description="Create a new approval request"
        onSubmit={handleSubmit}
        fields={[
          { name: "title", label: "Title", required: true, placeholder: "Enter approval title" },
          { name: "type", label: "Type", type: "select", required: true, options: typeOptions },
          { name: "description", label: "Description", type: "textarea", required: true, placeholder: "Describe what needs approval" },
          { name: "projectId", label: "Project", type: "select", required: true, options: projects.map(p => ({ label: p.name, value: p.id })) },
        ]}
      />
    </div>
  )
}
