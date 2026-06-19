"use client"
import React, { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { PageHeader } from "@/components/layout/page-header"
import { useApp } from "@/lib/app-context"
import { FormModal, ConfirmDialog } from "@/components/shared/form-modal"
import { ViewModal } from "@/components/shared/view-modal"
import { formatCurrency, formatDate, getStatusColor } from "@/lib/utils"
import { Plus, Pencil, Trash2, FileText, Eye, Search } from "lucide-react"
import type { Invoice } from "@/types"

const invoiceTypeOptions = [
  { label: "GST", value: "GST" },
  { label: "Proforma", value: "PROFORMA" },
  { label: "Receipt", value: "RECEIPT" },
]

const invoiceStatusOptions = [
  { label: "Draft", value: "DRAFT" },
  { label: "Sent", value: "SENT" },
  { label: "Paid", value: "PAID" },
  { label: "Overdue", value: "OVERDUE" },
]

const getInvoiceFields = (
  clients: { id: string; companyName: string }[],
  projects: { id: string; name: string }[]
) => [
  { name: "invoiceNumber", label: "Invoice Number", required: true, placeholder: "GSX-2025-005" },
  { name: "type", label: "Type", type: "select" as const, required: true, options: invoiceTypeOptions, defaultValue: "GST" },
  { name: "amount", label: "Amount", type: "number" as const, required: true, placeholder: "0" },
  { name: "gstAmount", label: "GST Amount", type: "number" as const, placeholder: "0" },
  { name: "totalAmount", label: "Total Amount", type: "number" as const, required: true, placeholder: "0" },
  { name: "dueDate", label: "Due Date", type: "date" as const, required: true },
  { name: "clientId", label: "Client", type: "select" as const, required: true, options: clients.map(c => ({ label: c.companyName, value: c.id })) },
  { name: "projectId", label: "Project", type: "select" as const, required: true, options: projects.map(p => ({ label: p.name, value: p.id })) },
  { name: "status", label: "Status", type: "select" as const, options: invoiceStatusOptions, defaultValue: "DRAFT" },
]

function getFieldValue(obj: unknown, key: string): string {
  if (obj && typeof obj === "object" && key in obj) {
    const val = (obj as Record<string, unknown>)[key]
    return val == null ? "" : String(val)
  }
  return ""
}

export default function AdminInvoicesPage() {
  const { invoices, clients, projects, addInvoice, updateInvoice, deleteInvoice } = useApp()
  const [search, setSearch] = useState("")
  const [addOpen, setAddOpen] = useState(false)
  const [editOpen, setEditOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [viewOpen, setViewOpen] = useState(false)
  const [selected, setSelected] = useState<Invoice | null>(null)

  const filtered = invoices.filter(inv =>
    inv.invoiceNumber.toLowerCase().includes(search.toLowerCase()) ||
    inv.status.toLowerCase().includes(search.toLowerCase()) ||
    inv.type.toLowerCase().includes(search.toLowerCase())
  )

  const getClientName = (clientId: string) => {
    const client = clients.find(c => c.id === clientId)
    return client?.companyName || clientId
  }

  const getProjectName = (projectId: string) => {
    const project = projects.find(p => p.id === projectId)
    return project?.name || projectId
  }

  const handleAdd = (data: Record<string, string>) => {
    addInvoice({
      invoiceNumber: data.invoiceNumber,
      type: data.type as Invoice["type"],
      amount: parseFloat(data.amount || "0"),
      gstAmount: parseFloat(data.gstAmount || "0"),
      totalAmount: parseFloat(data.totalAmount || "0"),
      dueDate: data.dueDate ? new Date(data.dueDate).toISOString() : new Date().toISOString(),
      status: (data.status as Invoice["status"]) || "DRAFT",
      clientId: data.clientId,
      projectId: data.projectId,
    })
  }

  const handleEdit = (data: Record<string, string>) => {
    if (!selected) return
    updateInvoice(selected.id, {
      invoiceNumber: data.invoiceNumber,
      type: data.type as Invoice["type"],
      amount: parseFloat(data.amount || "0"),
      gstAmount: parseFloat(data.gstAmount || "0"),
      totalAmount: parseFloat(data.totalAmount || "0"),
      dueDate: data.dueDate ? new Date(data.dueDate).toISOString() : selected.dueDate,
      status: (data.status as Invoice["status"]) || selected.status,
      clientId: data.clientId,
      projectId: data.projectId,
    })
  }

  const handleDelete = () => {
    if (!selected) return
    deleteInvoice(selected.id)
    setSelected(null)
  }

  const formatDateVal = (v: string | undefined) => {
    if (!v) return ""
    return v.split("T")[0]
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Invoices"
        description="Manage all invoices"
        actions={
          <Button onClick={() => setAddOpen(true)}>
            <Plus size={16} className="mr-2" /> Create Invoice
          </Button>
        }
      />

      <div className="flex items-center gap-2">
        <div className="relative flex-1 max-w-sm">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <Input
            placeholder="Search invoices..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-gray-50">
                  <th className="text-left p-4 font-medium text-gray-500">Invoice #</th>
                  <th className="text-left p-4 font-medium text-gray-500">Client</th>
                  <th className="text-left p-4 font-medium text-gray-500">Project</th>
                  <th className="text-left p-4 font-medium text-gray-500">Type</th>
                  <th className="text-left p-4 font-medium text-gray-500">Amount</th>
                  <th className="text-left p-4 font-medium text-gray-500">Due Date</th>
                  <th className="text-left p-4 font-medium text-gray-500">Status</th>
                  <th className="text-left p-4 font-medium text-gray-500">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((inv) => (
                  <tr key={inv.id} className="border-b last:border-0 hover:bg-gray-50">
                    <td className="p-4">
                      <p className="font-mono text-xs text-gray-400">{inv.id}</p>
                      <div className="flex items-center gap-2">
                        <FileText size={16} className="text-gray-400" />
                        <span className="font-medium">{inv.invoiceNumber}</span>
                      </div>
                    </td>
                    <td className="p-4 text-gray-600">{getClientName(inv.clientId)}</td>
                    <td className="p-4 text-gray-600">{getProjectName(inv.projectId)}</td>
                    <td className="p-4 text-gray-600">{inv.type}</td>
                    <td className="p-4 font-semibold">{formatCurrency(inv.totalAmount)}</td>
                    <td className="p-4 text-gray-600">{formatDate(inv.dueDate)}</td>
                    <td className="p-4">
                      <Badge className={getStatusColor(inv.status)}>{inv.status}</Badge>
                    </td>
                    <td className="p-4">
                      <div className="flex gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => { setSelected(inv); setViewOpen(true) }}
                        >
                          <Eye size={14} />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => { setSelected(inv); setEditOpen(true) }}
                        >
                          <Pencil size={14} />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => { setSelected(inv); setDeleteOpen(true) }}
                        >
                          <Trash2 size={14} className="text-red-500" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={8} className="p-8 text-center text-gray-500">
                      No invoices found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <FormModal
        open={addOpen}
        onOpenChange={setAddOpen}
        title="Create Invoice"
        description="Generate a new invoice"
        fields={getInvoiceFields(clients, projects)}
        onSubmit={handleAdd}
        submitLabel="Create Invoice"
      />

      <FormModal
        key={`edit-invoice-${selected?.id || "none"}`}
        open={editOpen}
        onOpenChange={setEditOpen}
        title="Edit Invoice"
        description="Update invoice details"
        fields={getInvoiceFields(clients, projects).map(f => ({
          ...f,
          defaultValue: selected
            ? f.name === "dueDate"
              ? formatDateVal(selected.dueDate)
              : getFieldValue(selected, f.name)
            : "",
        }))}
        onSubmit={handleEdit}
        submitLabel="Update Invoice"
      />

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete Invoice"
        description={`Are you sure you want to delete invoice "${selected?.invoiceNumber}"? This action cannot be undone.`}
        onConfirm={handleDelete}
      />

      <ViewModal
        open={viewOpen}
        onOpenChange={setViewOpen}
        title={selected?.invoiceNumber || ""}
        subtitle={selected?.type}
        fields={[
          { label: "Invoice Number", value: selected?.invoiceNumber },
          { label: "Type", value: selected?.type },
          { label: "Client", value: selected ? getClientName(selected.clientId) : "" },
          { label: "Project", value: selected ? getProjectName(selected.projectId) : "" },
          { label: "Amount", value: selected?.amount, type: "currency" },
          { label: "GST Amount", value: selected?.gstAmount, type: "currency" },
          { label: "Total Amount", value: selected?.totalAmount, type: "currency" },
          { label: "Due Date", value: selected?.dueDate, type: "date" },
          { label: "Status", value: selected?.status, type: "status" },
          { label: "Created", value: selected?.createdAt, type: "date" },
        ]}
      />
    </div>
  )
}
