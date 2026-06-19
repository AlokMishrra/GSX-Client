"use client"
import React, { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { PageHeader } from "@/components/layout/page-header"
import { useClientFilter } from "@/lib/use-client-filter"
import { formatDate } from "@/lib/utils"
import { CheckCircle, XCircle, Clock, MessageSquare } from "lucide-react"

export default function ApprovalsPage() {
  const { approvals, updateApproval } = useClientFilter()
  const [activeTab, setActiveTab] = useState("pending")
  const [commentModal, setCommentModal] = useState<{ id: string; action: "APPROVED" | "REJECTED" } | null>(null)
  const [comment, setComment] = useState("")

  const pending = approvals.filter(a => a.status === "PENDING")
  const approved = approvals.filter(a => a.status === "APPROVED")
  const rejected = approvals.filter(a => a.status === "REJECTED")

  const handleDecision = () => {
    if (!commentModal) return
    updateApproval(commentModal.id, { status: commentModal.action, comments: comment })
    setCommentModal(null)
    setComment("")
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Approvals" description="Review and approve pending requests" />

      <div className="grid grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-yellow-100 flex items-center justify-center"><Clock className="h-5 w-5 text-yellow-600" /></div>
              <div><p className="text-xs text-gray-500">Pending</p><p className="text-lg font-bold">{pending.length}</p></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-green-100 flex items-center justify-center"><CheckCircle className="h-5 w-5 text-green-600" /></div>
              <div><p className="text-xs text-gray-500">Approved</p><p className="text-lg font-bold">{approved.length}</p></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-red-100 flex items-center justify-center"><XCircle className="h-5 w-5 text-red-600" /></div>
              <div><p className="text-xs text-gray-500">Rejected</p><p className="text-lg font-bold">{rejected.length}</p></div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="pending">Pending</TabsTrigger>
          <TabsTrigger value="approved">Approved</TabsTrigger>
          <TabsTrigger value="rejected">Rejected</TabsTrigger>
        </TabsList>

        <TabsContent value="pending" className="mt-4">
          <div className="space-y-4">
            {pending.map((approval) => (
              <Card key={approval.id}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline">{approval.type}</Badge>
                        <span className="text-xs text-gray-400 font-mono">{approval.id}</span>
                        <h3 className="font-semibold text-gray-900">{approval.title}</h3>
                      </div>
                      <p className="text-sm text-gray-500 mt-2">{approval.description}</p>
                      <p className="text-xs text-gray-400 mt-2">Requested on {formatDate(approval.createdAt)}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button size="sm" variant="outline" className="text-red-600 border-red-200 hover:bg-red-50"
                        onClick={() => setCommentModal({ id: approval.id, action: "REJECTED" })}>
                        <XCircle size={14} className="mr-1" /> Reject
                      </Button>
                      <Button size="sm" className="bg-green-600 hover:bg-green-700"
                        onClick={() => setCommentModal({ id: approval.id, action: "APPROVED" })}>
                        <CheckCircle size={14} className="mr-1" /> Approve
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
            {pending.length === 0 && <p className="text-center py-12 text-gray-500">No pending approvals</p>}
          </div>
        </TabsContent>

        <TabsContent value="approved" className="mt-4">
          <div className="space-y-4">
            {approved.map((approval) => (
              <Card key={approval.id}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline">{approval.type}</Badge>
                        <span className="text-xs text-gray-400 font-mono">{approval.id}</span>
                        <h3 className="font-semibold text-gray-900">{approval.title}</h3>
                        <Badge className="bg-green-100 text-green-800">Approved</Badge>
                      </div>
                      <p className="text-sm text-gray-500 mt-2">{approval.description}</p>
                      {approval.comments && (
                        <div className="flex items-center gap-2 mt-3 p-3 bg-green-50 rounded-lg">
                          <MessageSquare size={14} className="text-green-600" />
                          <p className="text-sm text-green-700">{approval.comments}</p>
                        </div>
                      )}
                      <p className="text-xs text-gray-400 mt-2">Approved on {approval.decidedAt ? formatDate(approval.decidedAt) : "N/A"}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
            {approved.length === 0 && <p className="text-center py-12 text-gray-500">No approved requests</p>}
          </div>
        </TabsContent>

        <TabsContent value="rejected" className="mt-4">
          <div className="space-y-4">
            {rejected.map((approval) => (
              <Card key={approval.id}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline">{approval.type}</Badge>
                        <span className="text-xs text-gray-400 font-mono">{approval.id}</span>
                        <h3 className="font-semibold text-gray-900">{approval.title}</h3>
                        <Badge className="bg-red-100 text-red-800">Rejected</Badge>
                      </div>
                      <p className="text-sm text-gray-500 mt-2">{approval.description}</p>
                      {approval.comments && (
                        <div className="flex items-center gap-2 mt-3 p-3 bg-red-50 rounded-lg">
                          <MessageSquare size={14} className="text-red-600" />
                          <p className="text-sm text-red-700">{approval.comments}</p>
                        </div>
                      )}
                      <p className="text-xs text-gray-400 mt-2">Rejected on {approval.decidedAt ? formatDate(approval.decidedAt) : "N/A"}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
            {rejected.length === 0 && <p className="text-center py-12 text-gray-500">No rejected requests</p>}
          </div>
        </TabsContent>
      </Tabs>

      <Dialog open={!!commentModal} onOpenChange={(open) => { if (!open) { setCommentModal(null); setComment("") } }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{commentModal?.action === "APPROVED" ? "Approve" : "Reject"} Request</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Comments {commentModal?.action === "REJECTED" && <span className="text-red-500">*</span>}</Label>
              <Textarea placeholder="Add your comments..." value={comment} onChange={(e) => setComment(e.target.value)} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setCommentModal(null); setComment("") }}>Cancel</Button>
            <Button variant={commentModal?.action === "REJECTED" ? "destructive" : "default"} onClick={handleDecision}
              disabled={commentModal?.action === "REJECTED" && !comment.trim()}>
              {commentModal?.action === "APPROVED" ? "Approve" : "Reject"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
