"use client"
import React, { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { PageHeader } from "@/components/layout/page-header"
import { useClientFilter } from "@/lib/use-client-filter"
import { formatDate, getStatusColor } from "@/lib/utils"
import { Download, Eye, FileArchive, FileText, Shield, Book, Code2, CheckCircle, XCircle } from "lucide-react"

const deliverableIcons: Record<string, React.ElementType> = {
  "Source Code (ZIP)": FileArchive,
  "Admin Panel Credentials": Shield,
  "Deployment Guide": Book,
  "API Documentation": Code2,
  "User Manual": Book,
}

export default function DeliverablesPage() {
  const { deliverables, updateDeliverable } = useClientFilter()
  const [reviewModal, setReviewModal] = useState<{ id: string; action: "APPROVED" | "REJECTED" } | null>(null)
  const [comment, setComment] = useState("")

  const handleReview = () => {
    if (!reviewModal) return
    updateDeliverable(reviewModal.id, { status: reviewModal.action })
    setReviewModal(null)
    setComment("")
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Final Delivery"
        description="Review and download your final deliverables"
        actions={<Button><Download size={16} className="mr-2" /> Download All Files</Button>}
      />

      <div className="space-y-4">
        {deliverables.map((deliverable) => {
          const Icon = deliverableIcons[deliverable.name] || FileText
          return (
            <Card key={deliverable.id}>
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-lg bg-blue-100 flex items-center justify-center">
                      <Icon className="h-6 w-6 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-400 font-mono">{deliverable.id}</p>
                      <h3 className="font-semibold text-gray-900">{deliverable.name}</h3>
                      <div className="flex items-center gap-3 mt-1 text-xs text-gray-500">
                        <span>Version: {deliverable.version}</span>
                        <span>Uploaded: {formatDate(deliverable.createdAt)}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge className={getStatusColor(deliverable.status)}>{deliverable.status}</Badge>
                    <Button variant="outline" size="sm"><Eye size={14} className="mr-1" /> View</Button>
                    <Button variant="outline" size="sm"><Download size={14} className="mr-1" /> Download</Button>
                    {deliverable.status === "PENDING" && (
                      <>
                        <Button size="sm" className="bg-green-600 hover:bg-green-700"
                          onClick={() => setReviewModal({ id: deliverable.id, action: "APPROVED" })}>
                          <CheckCircle size={14} className="mr-1" /> Approve
                        </Button>
                        <Button size="sm" variant="outline" className="text-red-600 border-red-200 hover:bg-red-50"
                          onClick={() => setReviewModal({ id: deliverable.id, action: "REJECTED" })}>
                          <XCircle size={14} className="mr-1" /> Reject
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
        {deliverables.length === 0 && <p className="text-center py-12 text-gray-500">No deliverables found</p>}
      </div>

      <Dialog open={!!reviewModal} onOpenChange={(open) => { if (!open) { setReviewModal(null); setComment("") } }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{reviewModal?.action === "APPROVED" ? "Approve" : "Reject"} Deliverable</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Comments</Label>
              <Textarea placeholder="Add your comments..." value={comment} onChange={(e) => setComment(e.target.value)} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setReviewModal(null); setComment("") }}>Cancel</Button>
            <Button variant={reviewModal?.action === "REJECTED" ? "destructive" : "default"} onClick={handleReview}>
              {reviewModal?.action === "APPROVED" ? "Approve" : "Reject"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
