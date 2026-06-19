"use client"
import React, { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { PageHeader } from "@/components/layout/page-header"
import { useApp } from "@/lib/app-context"
import { FormModal, ConfirmDialog } from "@/components/shared/form-modal"
import { formatCurrency, getStatusColor } from "@/lib/utils"
import { Plus, FileText, Trash2 } from "lucide-react"

const typeOptions = [
  { label: "GST", value: "GST" },
  { label: "Proforma", value: "PROFORMA" },
  { label: "Receipt", value: "RECEIPT" },
]

export default function PMInvoicesPage() {
  const { invoices, projects, clients, addInvoice, deleteInvoice } = useApp()
  const [open, setOpen] = useState(false)
  const [deleteId, setDeleteId] = useState<string | null>(null)

  const handleSubmit = (data: Record<string, string>) => {
    const amount = parseFloat(data.amount || "0")
    const gstAmount = amount * 0.18
    addInvoice({
      invoiceNumber: `INV-${String(invoices.length + 1).padStart(4, "0")}`,
      type: (data.type || "GST") as "GST" | "PROFORMA" | "RECEIPT",
      amount,
      gstAmount,
      totalAmount: amount + gstAmount,
      dueDate: data.dueDate,
      status: "DRAFT",
      clientId: data.clientId,
      projectId: data.projectId,
    })
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Invoices"
        description="Create and manage invoices"
        actions={
          <Button onClick={() => setOpen(true)}>
            <Plus size={16} className="mr-2" /> Create Invoice
          </Button>
        }
      />
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-gray-50">
                  <th className="text-left p-4 font-medium text-gray-500">Invoice #</th>
                  <th className="text-left p-4 font-medium text-gray-500">Type</th>
                  <th className="text-left p-4 font-medium text-gray-500">Amount</th>
                  <th className="text-left p-4 font-medium text-gray-500">GST</th>
                  <th className="text-left p-4 font-medium text-gray-500">Total</th>
                  <th className="text-left p-4 font-medium text-gray-500">Status</th>
                  <th className="text-left p-4 font-medium text-gray-500">Actions</th>
                </tr>
              </thead>
              <tbody>
                {invoices.length === 0 && (
                  <tr><td colSpan={7} className="p-8 text-center text-gray-400">No invoices yet</td></tr>
                )}
                {invoices.map((inv) => (
                  <tr key={inv.id} className="border-b last:border-0 hover:bg-gray-50">
                    <td className="p-4 flex items-center gap-2">
                      <FileText size={16} className="text-gray-400" />
                      <p className="font-mono text-xs text-gray-400">{inv.id}</p>
                      <span className="font-medium">{inv.invoiceNumber}</span>
                    </td>
                    <td className="p-4"><Badge variant="outline">{inv.type}</Badge></td>
                    <td className="p-4">{formatCurrency(inv.amount)}</td>
                    <td className="p-4 text-gray-500">{formatCurrency(inv.gstAmount)}</td>
                    <td className="p-4 font-semibold">{formatCurrency(inv.totalAmount)}</td>
                    <td className="p-4"><Badge className={getStatusColor(inv.status)}>{inv.status}</Badge></td>
                    <td className="p-4">
                      <Button variant="ghost" size="sm" className="text-red-600" onClick={() => setDeleteId(inv.id)}>
                        <Trash2 size={14} />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <FormModal
        open={open}
        onOpenChange={setOpen}
        title="Create Invoice"
        description="Generate a new invoice"
        onSubmit={handleSubmit}
        fields={[
          { name: "type", label: "Invoice Type", type: "select", required: true, options: typeOptions },
          { name: "amount", label: "Amount", type: "number", required: true, placeholder: "Enter amount" },
          { name: "dueDate", label: "Due Date", type: "date", required: true },
          { name: "clientId", label: "Client", type: "select", required: true, options: clients.map(c => ({ label: c.companyName, value: c.id })) },
          { name: "projectId", label: "Project", type: "select", required: true, options: projects.map(p => ({ label: p.name, value: p.id })) },
        ]}
      />

      <ConfirmDialog
        open={!!deleteId}
        onOpenChange={(v) => { if (!v) setDeleteId(null) }}
        title="Delete Invoice"
        description="Are you sure you want to delete this invoice?"
        onConfirm={() => { if (deleteId) { deleteInvoice(deleteId); setDeleteId(null) } }}
      />
    </div>
  )
}
