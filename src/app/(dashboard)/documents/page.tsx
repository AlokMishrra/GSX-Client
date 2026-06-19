"use client"
/* eslint-disable @next/next/no-img-element */
import React, { useState, useRef } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { PageHeader } from "@/components/layout/page-header"
import { useClientFilter } from "@/lib/use-client-filter"
import { useAuth } from "@/lib/auth-context"
import { ConfirmDialog } from "@/components/shared/form-modal"
import { formatDate } from "@/lib/utils"
import type { DocumentCategory, Document } from "@/types"
import { FileText, Download, Eye, Search, Plus, Trash2, Image, File, Upload, X } from "lucide-react"

const categories = ["All", "LEGAL", "FINANCE", "DESIGN", "DEVELOPMENT", "REPORTS"]

function getFileIcon(url: string) {
  if (!url) return FileText
  if (url.startsWith("data:image")) return Image
  const ext = url.split(".").pop()?.toLowerCase() || ""
  if (["jpg", "jpeg", "png", "gif", "webp", "svg"].includes(ext)) return Image
  if (ext === "pdf") return FileText
  if (["doc", "docx"].includes(ext)) return File
  return FileText
}

function getFileTypeLabel(url: string) {
  if (!url) return "File"
  if (url.startsWith("data:image")) return "Image"
  if (url.startsWith("data:application/pdf")) return "PDF"
  if (url.startsWith("data:application/vnd")) return "Document"
  const ext = url.split(".").pop()?.toLowerCase() || ""
  if (["jpg", "jpeg", "png", "gif", "webp", "svg"].includes(ext)) return "Image"
  if (ext === "pdf") return "PDF"
  if (["doc", "docx"].includes(ext)) return "Document"
  return ext.toUpperCase() || "File"
}

export default function DocumentsPage() {
  const { documents, projects, addDocument, updateDocument, deleteDocument } = useClientFilter()
  const { user } = useAuth()
  const [search, setSearch] = useState("")
  const [activeCategory, setActiveCategory] = useState("All")
  const [addOpen, setAddOpen] = useState(false)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [previewDoc, setPreviewDoc] = useState<Document | null>(null)
  const [fulfillDoc, setFulfillDoc] = useState<Document | null>(null)

  const [formData, setFormData] = useState({
    name: "", category: "", projectId: "", version: "1",
  })
  const [selectedFile, setSelectedFile] = useState<string | null>(null)
  const [selectedFileName, setSelectedFileName] = useState("")
  const [isDragging, setIsDragging] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const filteredDocs = documents.filter((doc) => {
    const matchesSearch = doc.name.toLowerCase().includes(search.toLowerCase())
    const matchesCategory = activeCategory === "All" || doc.category === activeCategory
    return matchesSearch && matchesCategory
  })

  const requestedDocs = filteredDocs.filter(d => d.status === "REQUESTED")
  const rejectedDocs = filteredDocs.filter(d => d.status === "REJECTED")
  const uploadedDocs = filteredDocs.filter(d => d.status !== "REQUESTED" && d.status !== "REJECTED")

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    processFile(file)
  }

  const processFile = (file: File) => {
    const validTypes = ["application/pdf", "image/jpeg", "image/jpg", "image/png", "image/gif", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"]
    if (!validTypes.includes(file.type)) {
      alert("Only PDF, Image (JPG, PNG, GIF), and Word (DOCX) files are accepted.")
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      setSelectedFile(reader.result as string)
      setSelectedFileName(file.name)
      if (!formData.name) {
        setFormData(prev => ({ ...prev, name: file.name.replace(/\.[^/.]+$/, "") }))
      }
    }
    reader.readAsDataURL(file)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files?.[0]
    if (file) processFile(file)
  }

  const handleSubmit = () => {
    if (!formData.name || !formData.category || !formData.projectId || !selectedFile) {
      alert("Please fill all required fields and select a file.")
      return
    }
    addDocument({
      name: formData.name,
      category: formData.category as DocumentCategory,
      fileUrl: selectedFile,
      version: parseInt(formData.version || "1"),
      projectId: formData.projectId,
      uploadedById: user?.id || "",
    })
    resetUploadForm()
    setAddOpen(false)
  }

  const handleFulfill = () => {
    if (!fulfillDoc || !selectedFile) return
    updateDocument(fulfillDoc.id, {
      fileUrl: selectedFile,
      status: "UPLOADED",
      uploadedById: user?.id || "",
    })
    resetUploadForm()
    setFulfillDoc(null)
  }

  const openFulfill = (doc: Document) => {
    resetUploadForm()
    setFormData(prev => ({ ...prev, name: doc.name, category: doc.category, projectId: doc.projectId }))
    setFulfillDoc(doc)
  }

  const handleDownload = (doc: Document) => {
    const link = window.document.createElement("a")
    link.href = doc.fileUrl
    const ext = doc.fileUrl.startsWith("data:image") ? ".png"
      : doc.fileUrl.startsWith("data:application/pdf") ? ".pdf"
      : doc.fileUrl.startsWith("data:application/vnd") ? ".docx"
      : "." + (doc.fileUrl.split(".").pop() || "file")
    link.download = `${doc.name}${ext}`
    link.click()
  }

  const resetUploadForm = () => {
    setFormData({ name: "", category: "", projectId: "", version: "1" })
    setSelectedFile(null)
    setSelectedFileName("")
    if (fileInputRef.current) fileInputRef.current.value = ""
  }

  const getProjectName = (id: string) => projects.find(p => p.id === id)?.name || id

  return (
    <div className="space-y-6">
      <PageHeader
        title="Documents"
        description="Access and upload project documents"
        actions={<Button onClick={() => { resetUploadForm(); setAddOpen(true) }}><Plus size={16} className="mr-2" /> Upload Document</Button>}
      />

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm text-blue-800">
        <p className="font-medium">Accepted file types: PDF, Images (JPG, PNG, GIF), and Word Documents (DOCX)</p>
        <p className="text-blue-600 mt-1">Upload documents requested by your project manager or admin team.</p>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
        <Input placeholder="Search documents..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10" />
      </div>

      <Tabs value={activeCategory} onValueChange={setActiveCategory}>
        <TabsList>
          {categories.map((cat) => (
            <TabsTrigger key={cat} value={cat}>{cat === "All" ? "All" : cat.charAt(0) + cat.slice(1).toLowerCase()}</TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value={activeCategory} className="mt-4">
          {requestedDocs.length > 0 && (
            <div className="mb-6 space-y-3">
              <h3 className="text-sm font-semibold text-orange-700">Documents Needed — Please Upload</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {requestedDocs.map((doc) => (
                  <Card key={doc.id} className="border-orange-200 bg-orange-50/50">
                    <CardContent className="p-5">
                      <div className="flex items-start gap-3">
                        <div className="h-10 w-10 rounded-lg bg-orange-100 flex items-center justify-center flex-shrink-0">
                          <Upload className="h-5 w-5 text-orange-600" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <h3 className="font-medium text-gray-900 truncate">{doc.name}</h3>
                            <Badge className="bg-orange-100 text-orange-800 text-[10px]">Requested</Badge>
                          </div>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge variant="outline" className="text-[10px]">{doc.category}</Badge>
                            <span className="text-xs text-gray-500">{getProjectName(doc.projectId)}</span>
                          </div>
                          {doc.description && <p className="text-xs text-gray-600 mt-2">{doc.description}</p>}
                          <p className="text-xs text-gray-400 mt-1">Requested {formatDate(doc.createdAt)}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 mt-4">
                        <Button size="sm" className="flex-1 bg-orange-600 hover:bg-orange-700 text-white" onClick={() => openFulfill(doc)}>
                          <Upload size={14} className="mr-1" /> Upload File
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {rejectedDocs.length > 0 && (
            <div className="mb-6 space-y-3">
              <h3 className="text-sm font-semibold text-red-700">Rejected — Please Reupload</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {rejectedDocs.map((doc) => (
                  <Card key={doc.id} className="border-red-200 bg-red-50/50">
                    <CardContent className="p-5">
                      <div className="flex items-start gap-3">
                        <div className="h-10 w-10 rounded-lg bg-red-100 flex items-center justify-center flex-shrink-0">
                          <X size={20} className="text-red-600" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <h3 className="font-medium text-gray-900 truncate">{doc.name}</h3>
                            <Badge className="bg-red-100 text-red-800 text-[10px]">Rejected</Badge>
                          </div>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge variant="outline" className="text-[10px]">{doc.category}</Badge>
                            <span className="text-xs text-gray-500">{getProjectName(doc.projectId)}</span>
                          </div>
                          {doc.rejectionReason && (
                            <p className="text-xs text-red-600 mt-2 italic">Reason: {doc.rejectionReason}</p>
                          )}
                          <p className="text-xs text-gray-400 mt-1">Rejected {formatDate(doc.createdAt)}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 mt-4">
                        <Button size="sm" className="flex-1 bg-red-600 hover:bg-red-700 text-white" onClick={() => openFulfill(doc)}>
                          <Upload size={14} className="mr-1" /> Reupload File
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {uploadedDocs.map((doc) => {
              const FileIcon = getFileIcon(doc.fileUrl)
              return (
                <Card key={doc.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-5">
                    <div className="flex items-start gap-3">
                      {doc.fileUrl.startsWith("data:image") ? (
                        <div className="h-10 w-10 rounded-lg overflow-hidden flex-shrink-0 bg-gray-100">
                          <img src={doc.fileUrl} alt={doc.name} className="h-full w-full object-cover" />
                        </div>
                      ) : (
                        <div className="h-10 w-10 rounded-lg bg-blue-100 flex items-center justify-center flex-shrink-0">
                          <FileIcon className="h-5 w-5 text-blue-600" />
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-xs text-gray-400 font-mono">{doc.id}</p>
                        <h3 className="font-medium text-gray-900 truncate">{doc.name}</h3>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="outline" className="text-[10px]">{doc.category}</Badge>
                          <Badge variant="secondary" className="text-[10px]">{getFileTypeLabel(doc.fileUrl)}</Badge>
                          <span className="text-xs text-gray-500">v{doc.version}</span>
                        </div>
                        <p className="text-xs text-gray-400 mt-1">{formatDate(doc.createdAt)}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 mt-4">
                      <Button variant="ghost" size="sm" className="flex-1" onClick={() => setPreviewDoc(doc)}>
                        <Eye size={14} className="mr-1" /> View
                      </Button>
                      <Button variant="ghost" size="sm" className="flex-1" onClick={() => handleDownload(doc)}>
                        <Download size={14} className="mr-1" /> Download
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-red-500" onClick={() => setDeleteId(doc.id)}><Trash2 size={14} /></Button>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
            {uploadedDocs.length === 0 && requestedDocs.length === 0 && rejectedDocs.length === 0 && <p className="col-span-3 text-center py-12 text-gray-500">No documents found</p>}
            {uploadedDocs.length === 0 && (requestedDocs.length > 0 || rejectedDocs.length > 0) && <p className="col-span-3 text-center py-8 text-gray-400">No uploaded documents yet.</p>}
          </div>
        </TabsContent>
      </Tabs>

      {/* Upload Document Modal */}
      <Dialog open={addOpen} onOpenChange={(v) => { if (!v) resetUploadForm(); setAddOpen(v) }}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Upload Document</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Document Name <span className="text-red-500">*</span></Label>
                <Input placeholder="Enter document name" value={formData.name} onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))} />
              </div>
              <div className="space-y-2">
                <Label>Category <span className="text-red-500">*</span></Label>
                <select className="w-full border rounded-md px-3 py-2 text-sm" value={formData.category} onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}>
                  <option value="">Select category</option>
                  <option value="LEGAL">Legal</option>
                  <option value="FINANCE">Finance</option>
                  <option value="DESIGN">Design</option>
                  <option value="DEVELOPMENT">Development</option>
                  <option value="REPORTS">Reports</option>
                </select>
              </div>
              <div className="space-y-2">
                <Label>Project <span className="text-red-500">*</span></Label>
                <select className="w-full border rounded-md px-3 py-2 text-sm" value={formData.projectId} onChange={(e) => setFormData(prev => ({ ...prev, projectId: e.target.value }))}>
                  <option value="">Select project</option>
                  {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>
              <div className="space-y-2">
                <Label>Version</Label>
                <Input type="number" value={formData.version} onChange={(e) => setFormData(prev => ({ ...prev, version: e.target.value }))} />
              </div>
            </div>

            <div className="space-y-2">
              <Label>File <span className="text-red-500">*</span></Label>
              <div
                className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors ${isDragging ? "border-blue-500 bg-blue-50" : "border-gray-300 hover:border-gray-400"}`}
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => { e.preventDefault(); setIsDragging(true) }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  className="hidden"
                  accept=".pdf,.jpg,.jpeg,.png,.gif,.doc,.docx"
                  onChange={handleFileSelect}
                />
                {selectedFile ? (
                  <div className="space-y-2">
                    {selectedFile.startsWith("data:image") ? (
                      <img src={selectedFile} alt="Preview" className="h-20 mx-auto rounded object-contain" />
                    ) : (
                      <FileText size={32} className="mx-auto text-blue-600" />
                    )}
                    <p className="text-sm font-medium text-gray-900">{selectedFileName}</p>
                    <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); setSelectedFile(null); setSelectedFileName("") }}>
                      <X size={14} className="mr-1" /> Remove
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <Upload size={32} className="mx-auto text-gray-400" />
                    <p className="text-sm text-gray-600">Click to browse or drag and drop</p>
                    <p className="text-xs text-gray-400">PDF, JPG, PNG, GIF, DOCX (max 10MB)</p>
                  </div>
                )}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => { resetUploadForm(); setAddOpen(false) }}>Cancel</Button>
              <Button onClick={handleSubmit} disabled={!selectedFile || !formData.name || !formData.category || !formData.projectId}>
                <Upload size={14} className="mr-2" /> Upload Document
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Fulfill/Reupload Modal */}
      <Dialog open={!!fulfillDoc} onOpenChange={(v) => { if (!v) { resetUploadForm(); setFulfillDoc(null) } }}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{fulfillDoc?.status === "REJECTED" ? "Reupload" : "Upload"}: {fulfillDoc?.name}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {fulfillDoc?.status === "REJECTED" ? (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-800">
                <p className="font-medium">Document Was Rejected</p>
                {fulfillDoc.rejectionReason && <p className="text-red-600 mt-1">Reason: {fulfillDoc.rejectionReason}</p>}
                {fulfillDoc.description && <p className="text-red-600 mt-1">Original instructions: {fulfillDoc.description}</p>}
              </div>
            ) : (
              <div className="bg-orange-50 border border-orange-200 rounded-lg p-3 text-sm text-orange-800">
                <p className="font-medium">Document Requested</p>
                {fulfillDoc?.description && <p className="text-orange-600 mt-1">{fulfillDoc.description}</p>}
              </div>
            )}

            <div className="space-y-2">
              <Label>File <span className="text-red-500">*</span></Label>
              <div
                className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors ${isDragging ? "border-blue-500 bg-blue-50" : "border-gray-300 hover:border-gray-400"}`}
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => { e.preventDefault(); setIsDragging(true) }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  className="hidden"
                  accept=".pdf,.jpg,.jpeg,.png,.gif,.doc,.docx"
                  onChange={handleFileSelect}
                />
                {selectedFile ? (
                  <div className="space-y-2">
                    {selectedFile.startsWith("data:image") ? (
                      <img src={selectedFile} alt="Preview" className="h-20 mx-auto rounded object-contain" />
                    ) : (
                      <FileText size={32} className="mx-auto text-blue-600" />
                    )}
                    <p className="text-sm font-medium text-gray-900">{selectedFileName}</p>
                    <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); setSelectedFile(null); setSelectedFileName("") }}>
                      <X size={14} className="mr-1" /> Remove
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <Upload size={32} className="mx-auto text-gray-400" />
                    <p className="text-sm text-gray-600">Click to browse or drag and drop</p>
                    <p className="text-xs text-gray-400">PDF, JPG, PNG, GIF, DOCX</p>
                  </div>
                )}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => { resetUploadForm(); setFulfillDoc(null) }}>Cancel</Button>
              <Button onClick={handleFulfill} disabled={!selectedFile}>
                <Upload size={14} className="mr-2" /> {fulfillDoc?.status === "REJECTED" ? "Reupload" : "Upload & Fulfill"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Preview Modal */}
      <Dialog open={!!previewDoc} onOpenChange={(v) => { if (!v) setPreviewDoc(null) }}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{previewDoc?.name || "Document Preview"}</DialogTitle>
          </DialogHeader>
          {previewDoc && (
            <div className="space-y-4">
              <div className="flex items-center gap-4 text-sm text-gray-500">
                <Badge variant="outline">{previewDoc.category}</Badge>
                <span>v{previewDoc.version}</span>
                <span>{getFileTypeLabel(previewDoc.fileUrl)}</span>
                <span>{getProjectName(previewDoc.projectId)}</span>
              </div>
              <div className="border rounded-lg overflow-hidden bg-gray-50 min-h-[400px]">
                {previewDoc.fileUrl.startsWith("data:image") ? (
                  <img src={previewDoc.fileUrl} alt={previewDoc.name} className="w-full h-auto max-h-[70vh] object-contain" />
                ) : previewDoc.fileUrl.startsWith("data:application/pdf") ? (
                  <iframe src={previewDoc.fileUrl} className="w-full h-[70vh]" title={previewDoc.name} />
                ) : (
                  <div className="flex flex-col items-center justify-center py-20">
                    <FileText size={48} className="text-gray-400 mb-4" />
                    <p className="text-gray-600 font-medium">{previewDoc.name}</p>
                    <p className="text-sm text-gray-400 mt-1">Preview not available for this file type</p>
                    <Button className="mt-4" onClick={() => handleDownload(previewDoc)}>
                      <Download size={14} className="mr-2" /> Download to View
                    </Button>
                  </div>
                )}
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => handleDownload(previewDoc)}>
                  <Download size={14} className="mr-2" /> Download
                </Button>
                <Button variant="outline" onClick={() => setPreviewDoc(null)}>Close</Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!deleteId}
        onOpenChange={(open) => { if (!open) setDeleteId(null) }}
        title="Delete Document"
        description="Are you sure you want to delete this document?"
        onConfirm={() => { if (deleteId) { deleteDocument(deleteId); setDeleteId(null) } }}
      />
    </div>
  )
}
