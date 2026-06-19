"use client"
import React, { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { PageHeader } from "@/components/layout/page-header"
import { useApp } from "@/lib/app-context"
import { FormModal, ConfirmDialog } from "@/components/shared/form-modal"
import { formatDate } from "@/lib/utils"
import { Plus, FileText, Download, Trash2 } from "lucide-react"

const categoryOptions = [
  { label: "Legal", value: "LEGAL" },
  { label: "Finance", value: "FINANCE" },
  { label: "Design", value: "DESIGN" },
  { label: "Development", value: "DEVELOPMENT" },
  { label: "Reports", value: "REPORTS" },
]

export default function PMDocumentsPage() {
  const { documents, projects, addDocument, deleteDocument } = useApp()
  const [open, setOpen] = useState(false)
  const [deleteId, setDeleteId] = useState<string | null>(null)

  const handleSubmit = (data: Record<string, string>) => {
    addDocument({
      name: data.name,
      category: (data.category || "DEVELOPMENT") as "LEGAL" | "FINANCE" | "DESIGN" | "DEVELOPMENT" | "REPORTS",
      fileUrl: `https://storage.example.com/${data.name.replace(/\s+/g, "-").toLowerCase()}.pdf`,
      version: 1,
      projectId: data.projectId,
      uploadedById: "USR-002",
    })
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Documents"
        description="Manage project documents"
        actions={
          <Button onClick={() => setOpen(true)}>
            <Plus size={16} className="mr-2" /> Upload Document
          </Button>
        }
      />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {documents.length === 0 && (
          <Card><CardContent className="p-8 text-center text-gray-400 col-span-3">No documents yet. Upload your first document.</CardContent></Card>
        )}
        {documents.map((doc) => (
          <Card key={doc.id} className="hover:shadow-md transition-shadow">
            <CardContent className="p-5">
              <div className="flex items-start gap-3">
                <div className="h-10 w-10 rounded-lg bg-blue-100 flex items-center justify-center flex-shrink-0">
                  <FileText className="h-5 w-5 text-blue-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-mono text-xs text-gray-400">{doc.id}</p>
                  <h3 className="font-medium text-gray-900 truncate">{doc.name}</h3>
                  <div className="flex items-center gap-1 text-xs text-gray-500 mt-1">
                    <Badge variant="outline" className="text-[10px]">{doc.category}</Badge>
                    <span>v{doc.version}</span>
                  </div>
                  <p className="text-xs text-gray-400 mt-1">{formatDate(doc.createdAt)}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 mt-4">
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

      <FormModal
        open={open}
        onOpenChange={setOpen}
        title="Upload Document"
        description="Add a new document"
        onSubmit={handleSubmit}
        fields={[
          { name: "name", label: "Document Name", required: true, placeholder: "Enter document name" },
          { name: "category", label: "Category", type: "select", required: true, options: categoryOptions },
          { name: "projectId", label: "Project", type: "select", required: true, options: projects.map(p => ({ label: p.name, value: p.id })) },
        ]}
      />

      <ConfirmDialog
        open={!!deleteId}
        onOpenChange={(v) => { if (!v) setDeleteId(null) }}
        title="Delete Document"
        description="Are you sure you want to delete this document?"
        onConfirm={() => { if (deleteId) { deleteDocument(deleteId); setDeleteId(null) } }}
      />
    </div>
  )
}
