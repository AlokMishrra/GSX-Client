"use client"
/* eslint-disable @next/next/no-img-element */
import React, { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { PageHeader } from "@/components/layout/page-header"
import { useApp } from "@/lib/app-context"
import { FormModal, ConfirmDialog } from "@/components/shared/form-modal"
import { ViewModal } from "@/components/shared/view-modal"
import { formatDate } from "@/lib/utils"
import { Plus, FileText, Download, Trash2, Search, Eye, Send, CheckCircle, XCircle } from "lucide-react"
import type { Document } from "@/types"

const categories = ["All", "Legal", "Finance", "Design", "Development", "Reports"] as const
type CategoryFilter = (typeof categories)[number]

const categoryOptions = [
  { label: "Legal", value: "LEGAL" },
  { label: "Finance", value: "FINANCE" },
  { label: "Design", value: "DESIGN" },
  { label: "Development", value: "DEVELOPMENT" },
  { label: "Reports", value: "REPORTS" },
]

export default function AdminDocumentsPage() {
  const { documents, projects, teamMembers, addDocument, updateDocument, deleteDocument } = useApp()
  const [search, setSearch] = useState("")
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>("All")
  const [uploadOpen, setUploadOpen] = useState(false)
  const [requestOpen, setRequestOpen] = useState(false)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [viewDoc, setViewDoc] = useState<Document | null>(null)
  const [rejectDoc, setRejectDoc] = useState<Document | null>(null)
  const [rejectReason, setRejectReason] = useState("")

  const filtered = documents.filter((doc) => {
    const matchesSearch = doc.name.toLowerCase().includes(search.toLowerCase())
    const matchesCategory = activeCategory === "All" || doc.category === activeCategory.toUpperCase()
    return matchesSearch && matchesCategory
  })

  const requestedDocs = filtered.filter(d => d.status === "REQUESTED")
  const pendingReviewDocs = filtered.filter(d => d.status === "UPLOADED")
  const approvedDocs = filtered.filter(d => d.status === "APPROVED")
  const rejectedDocs = filtered.filter(d => d.status === "REJECTED")

  const handleUpload = (data: Record<string, string>) => {
    addDocument({
      name: data.name,
      category: (data.category || "DEVELOPMENT") as Document["category"],
      fileUrl: `https://storage.example.com/${data.name.replace(/\s+/g, "-").toLowerCase()}.pdf`,
      version: 1,
      projectId: data.projectId,
      uploadedById: "USR-010",
    })
  }

  const handleRequest = (data: Record<string, string>) => {
    addDocument({
      name: data.name,
      category: (data.category || "DEVELOPMENT") as Document["category"],
      fileUrl: "",
      version: 1,
      projectId: data.projectId,
      uploadedById: "",
      status: "REQUESTED",
      requestedBy: "USR-010",
      description: data.description || "",
    })
  }

  const handleAccept = (doc: Document) => {
    updateDocument(doc.id, { status: "APPROVED" })
  }

  const handleReject = () => {
    if (!rejectDoc) return
    updateDocument(rejectDoc.id, { status: "REJECTED", rejectionReason: rejectReason })
    setRejectDoc(null)
    setRejectReason("")
  }

  const getProjectName = (id: string) => projects.find((p) => p.id === id)?.name || id
  const getUserName = (id: string) => teamMembers.find((m) => m.id === id)?.name || id

  const getStatusBadge = (doc: Document) => {
    if (doc.status === "REQUESTED") return <Badge className="bg-orange-100 text-orange-800">Requested</Badge>
    if (doc.status === "UPLOADED") return <Badge className="bg-blue-100 text-blue-800">Pending Review</Badge>
    if (doc.status === "APPROVED") return <Badge className="bg-green-100 text-green-800">Approved</Badge>
    if (doc.status === "REJECTED") return <Badge className="bg-red-100 text-red-800">Rejected</Badge>
    return null
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Documents"
        description="Manage and request project documents"
        actions={
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setRequestOpen(true)}>
              <Send size={16} className="mr-2" /> Request Document
            </Button>
            <Button onClick={() => setUploadOpen(true)}>
              <Plus size={16} className="mr-2" /> Upload Document
            </Button>
          </div>
        }
      />

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <Input
            placeholder="Search documents..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <div className="flex gap-1 bg-gray-100 rounded-lg p-1">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                activeCategory === cat
                  ? "bg-white text-gray-900 shadow-sm"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {requestedDocs.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-orange-700 flex items-center gap-2">
            <Send size={14} /> Pending Requests ({requestedDocs.length})
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {requestedDocs.map((doc) => (
              <Card key={doc.id} className="border-orange-200 bg-orange-50/50">
                <CardContent className="p-5">
                  <div className="flex items-start gap-3">
                    <div className="h-10 w-10 rounded-lg bg-orange-100 flex items-center justify-center flex-shrink-0">
                      <Send className="h-5 w-5 text-orange-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="font-medium text-gray-900 truncate">{doc.name}</h3>
                        {getStatusBadge(doc)}
                      </div>
                      <div className="flex items-center gap-1 text-xs text-gray-500 mt-1">
                        <Badge variant="outline" className="text-[10px]">{doc.category}</Badge>
                        <span>{getProjectName(doc.projectId)}</span>
                      </div>
                      {doc.description && <p className="text-xs text-gray-600 mt-2">{doc.description}</p>}
                      <p className="text-xs text-gray-400 mt-1">Requested {formatDate(doc.createdAt)}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 mt-4">
                    <Button variant="ghost" size="sm" className="flex-1" onClick={() => setViewDoc(doc)}>
                      <Eye size={14} className="mr-1" /> View
                    </Button>
                    <Button variant="ghost" size="sm" className="text-red-600" onClick={() => setDeleteId(doc.id)}>
                      <Trash2 size={14} />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {pendingReviewDocs.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-blue-700 flex items-center gap-2">
            <Eye size={14} /> Pending Review ({pendingReviewDocs.length})
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {pendingReviewDocs.map((doc) => (
              <Card key={doc.id} className="border-blue-200 bg-blue-50/50">
                <CardContent className="p-5">
                  <div className="flex items-start gap-3">
                    <div className="h-10 w-10 rounded-lg bg-blue-100 flex items-center justify-center flex-shrink-0">
                      <FileText className="h-5 w-5 text-blue-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="font-medium text-gray-900 truncate">{doc.name}</h3>
                        {getStatusBadge(doc)}
                      </div>
                      <div className="flex items-center gap-1 text-xs text-gray-500 mt-1">
                        <Badge variant="outline" className="text-[10px]">{doc.category}</Badge>
                        <span>{getProjectName(doc.projectId)}</span>
                      </div>
                      <p className="text-xs text-gray-400 mt-1">Uploaded {formatDate(doc.createdAt)}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 mt-4">
                    <Button variant="ghost" size="sm" className="flex-1" onClick={() => setViewDoc(doc)}>
                      <Eye size={14} className="mr-1" /> View
                    </Button>
                    <Button variant="ghost" size="sm" className="flex-1" onClick={() => window.open(doc.fileUrl, "_blank")}>
                      <Download size={14} className="mr-1" /> Download
                    </Button>
                    <Button size="sm" className="bg-green-600 hover:bg-green-700 text-white" onClick={() => handleAccept(doc)} title="Accept">
                      <CheckCircle size={14} />
                    </Button>
                    <Button size="sm" variant="destructive" onClick={() => setRejectDoc(doc)} title="Reject">
                      <XCircle size={14} />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {rejectedDocs.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-red-700 flex items-center gap-2">
            <XCircle size={14} /> Rejected ({rejectedDocs.length})
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {rejectedDocs.map((doc) => (
              <Card key={doc.id} className="border-red-200 bg-red-50/50">
                <CardContent className="p-5">
                  <div className="flex items-start gap-3">
                    <div className="h-10 w-10 rounded-lg bg-red-100 flex items-center justify-center flex-shrink-0">
                      <XCircle className="h-5 w-5 text-red-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="font-medium text-gray-900 truncate">{doc.name}</h3>
                        {getStatusBadge(doc)}
                      </div>
                      <div className="flex items-center gap-1 text-xs text-gray-500 mt-1">
                        <Badge variant="outline" className="text-[10px]">{doc.category}</Badge>
                        <span>{getProjectName(doc.projectId)}</span>
                      </div>
                      {doc.rejectionReason && (
                        <p className="text-xs text-red-600 mt-2 italic">Reason: {doc.rejectionReason}</p>
                      )}
                      <p className="text-xs text-gray-400 mt-1">Rejected {formatDate(doc.createdAt)}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 mt-4">
                    <Button variant="ghost" size="sm" className="flex-1" onClick={() => setViewDoc(doc)}>
                      <Eye size={14} className="mr-1" /> View
                    </Button>
                    <Button variant="ghost" size="sm" className="text-red-600" onClick={() => setDeleteId(doc.id)}>
                      <Trash2 size={14} />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {requestedDocs.length === 0 && pendingReviewDocs.length === 0 && approvedDocs.length === 0 && rejectedDocs.length === 0 && (
        <Card>
          <CardContent className="p-8 text-center text-gray-400">
            No documents yet. Upload or request your first document.
          </CardContent>
        </Card>
      )}

      {approvedDocs.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-green-700 flex items-center gap-2">
            <CheckCircle size={14} /> Approved ({approvedDocs.length})
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {approvedDocs.map((doc) => (
              <Card key={doc.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-5">
                  <div className="flex items-start gap-3">
                    <div className="h-10 w-10 rounded-lg bg-green-100 flex items-center justify-center flex-shrink-0">
                      <FileText className="h-5 w-5 text-green-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="font-medium text-gray-900 truncate">{doc.name}</h3>
                        {getStatusBadge(doc)}
                      </div>
                      <div className="flex items-center gap-1 text-xs text-gray-500 mt-1">
                        <Badge variant="outline" className="text-[10px]">{doc.category}</Badge>
                        <span>v{doc.version}</span>
                      </div>
                      <p className="text-xs text-gray-400 mt-1">{formatDate(doc.createdAt)}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 mt-4">
                    <Button variant="ghost" size="sm" className="flex-1" onClick={() => setViewDoc(doc)}>
                      <Eye size={14} className="mr-1" /> View
                    </Button>
                    <Button variant="ghost" size="sm" className="flex-1">
                      <Download size={14} className="mr-1" /> Download
                    </Button>
                    <Button variant="ghost" size="sm" className="text-red-600" onClick={() => setDeleteId(doc.id)}>
                      <Trash2 size={14} />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Upload Document Modal */}
      <FormModal
        key="admin-upload-doc"
        open={uploadOpen}
        onOpenChange={setUploadOpen}
        title="Upload Document"
        description="Add a new document"
        onSubmit={handleUpload}
        fields={[
          { name: "name", label: "Document Name", required: true, placeholder: "Enter document name" },
          { name: "category", label: "Category", type: "select", required: true, options: categoryOptions },
          { name: "projectId", label: "Project", type: "select", required: true, options: projects.map((p) => ({ label: p.name, value: p.id })) },
          { name: "version", label: "Version", type: "number", defaultValue: "1" },
          { name: "uploadedById", label: "Uploaded By", type: "select", required: true, options: teamMembers.map((m) => ({ label: m.name, value: m.id })) },
        ]}
      />

      {/* Request Document Modal */}
      <FormModal
        key="admin-request-doc"
        open={requestOpen}
        onOpenChange={setRequestOpen}
        title="Request Document"
        description="Request a document from client or team member"
        onSubmit={handleRequest}
        submitLabel="Send Request"
        fields={[
          { name: "name", label: "Document Name", required: true, placeholder: "e.g. Signed NDA, Tax Certificate" },
          { name: "category", label: "Category", type: "select", required: true, options: categoryOptions },
          { name: "projectId", label: "Project", type: "select", required: true, options: projects.map((p) => ({ label: p.name, value: p.id })) },
          { name: "description", label: "Instructions", type: "textarea", placeholder: "Describe what document is needed and any requirements..." },
        ]}
      />

      {/* Reject Document Modal */}
      <Dialog open={!!rejectDoc} onOpenChange={(v) => { if (!v) { setRejectDoc(null); setRejectReason("") } }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Reject Document</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-gray-600">Rejecting <strong>{rejectDoc?.name}</strong>. Please provide a reason so the client can reupload.</p>
            <div className="space-y-2">
              <Label>Rejection Reason <span className="text-red-500">*</span></Label>
              <Textarea placeholder="e.g. Document is blurry, wrong format, missing signature..." value={rejectReason} onChange={(e) => setRejectReason(e.target.value)} rows={3} />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => { setRejectDoc(null); setRejectReason("") }}>Cancel</Button>
              <Button variant="destructive" onClick={handleReject} disabled={!rejectReason.trim()}>Reject Document</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!deleteId}
        onOpenChange={(v) => { if (!v) setDeleteId(null) }}
        title="Delete Document"
        description="Are you sure you want to delete this document?"
        onConfirm={() => { if (deleteId) { deleteDocument(deleteId); setDeleteId(null) } }}
      />

      <ViewModal
        open={!!viewDoc}
        onOpenChange={(v) => { if (!v) setViewDoc(null) }}
        title={viewDoc?.name || "Document Details"}
        subtitle={viewDoc?.category}
        fields={[
          { label: "Name", value: viewDoc?.name },
          { label: "Category", value: viewDoc?.category, type: "badge" },
          { label: "Status", value: viewDoc?.status || "UPLOADED", type: "status" },
          { label: "Version", value: viewDoc ? `v${viewDoc.version}` : "" },
          { label: "Project", value: viewDoc ? getProjectName(viewDoc.projectId) : "" },
          { label: "Uploaded By", value: viewDoc?.uploadedById ? getUserName(viewDoc.uploadedById) : "Not uploaded yet" },
          ...(viewDoc?.description ? [{ label: "Instructions", value: viewDoc.description, type: "textarea" as const }] : []),
          ...(viewDoc?.rejectionReason ? [{ label: "Rejection Reason", value: viewDoc.rejectionReason, type: "textarea" as const }] : []),
          { label: "Date", value: viewDoc?.createdAt, type: "date" },
        ]}
      >
        {viewDoc?.fileUrl && viewDoc.fileUrl.trim() !== "" && (
          <div className="border rounded-lg overflow-hidden bg-gray-50">
            {viewDoc.fileUrl.startsWith("data:image") ? (
              <img src={viewDoc.fileUrl} alt={viewDoc.name} className="w-full max-h-[50vh] object-contain" />
            ) : viewDoc.fileUrl.startsWith("data:application/pdf") ? (
              <iframe src={viewDoc.fileUrl} className="w-full h-[50vh]" title={viewDoc.name} />
            ) : (
              <div className="flex flex-col items-center justify-center py-10">
                <FileText size={40} className="text-gray-400 mb-2" />
                <p className="text-sm text-gray-500">Preview not available for this file type</p>
              </div>
            )}
          </div>
        )}
        {(!viewDoc?.fileUrl || viewDoc.fileUrl.trim() === "") && (
          <div className="border border-dashed rounded-lg py-8 text-center text-gray-400">
            <p className="text-sm">No file uploaded yet</p>
          </div>
        )}
      </ViewModal>
    </div>
  )
}
