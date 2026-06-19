"use client"
import React, { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { PageHeader } from "@/components/layout/page-header"
import { useClientFilter } from "@/lib/use-client-filter"
import { ViewModal } from "@/components/shared/view-modal"
import { ConfirmDialog } from "@/components/shared/form-modal"
import { formatCurrency, formatDate, getStatusColor } from "@/lib/utils"
import { FileText, Download, Eye, CheckCircle } from "lucide-react"
import type { Invoice } from "@/types"

export default function InvoicesPage() {
  const { invoices, projects, updateInvoice } = useClientFilter()
  const [viewInvoice, setViewInvoice] = useState<Invoice | null>(null)
  const [payInvoice, setPayInvoice] = useState<Invoice | null>(null)

  const getProjectName = (id: string) => projects.find(p => p.id === id)?.name || id

  return (
    <div className="space-y-6">
      <PageHeader
        title="Invoices"
        description="View, download, and manage your invoices"
      />

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-gray-50">
                  <th className="text-left p-4 font-medium text-gray-500">ID</th>
                  <th className="text-left p-4 font-medium text-gray-500">Invoice #</th>
                  <th className="text-left p-4 font-medium text-gray-500">Date</th>
                  <th className="text-left p-4 font-medium text-gray-500">Amount</th>
                  <th className="text-left p-4 font-medium text-gray-500">GST</th>
                  <th className="text-left p-4 font-medium text-gray-500">Total</th>
                  <th className="text-left p-4 font-medium text-gray-500">Status</th>
                  <th className="text-left p-4 font-medium text-gray-500">Actions</th>
                </tr>
              </thead>
              <tbody>
                {invoices.map((invoice) => (
                  <tr key={invoice.id} className="border-b last:border-0 hover:bg-gray-50">
                    <td className="p-4 font-mono text-xs text-gray-400">{invoice.id}</td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <FileText size={16} className="text-gray-400" />
                        <span className="font-medium">{invoice.invoiceNumber}</span>
                      </div>
                    </td>
                    <td className="p-4 text-gray-600">{formatDate(invoice.createdAt)}</td>
                    <td className="p-4">{formatCurrency(invoice.amount)}</td>
                    <td className="p-4 text-gray-600">{formatCurrency(invoice.gstAmount)}</td>
                    <td className="p-4 font-semibold">{formatCurrency(invoice.totalAmount)}</td>
                    <td className="p-4"><Badge className={getStatusColor(invoice.status)}>{invoice.status}</Badge></td>
                    <td className="p-4">
                      <div className="flex items-center gap-1">
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setViewInvoice(invoice)} title="View Details">
                          <Eye size={14} />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => window.open(`/api/invoice/${invoice.id}`, "_blank")} title="Download PDF">
                          <Download size={14} />
                        </Button>
                        {invoice.status !== "PAID" && (
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-green-600" onClick={() => setPayInvoice(invoice)} title="Mark as Paid">
                            <CheckCircle size={14} />
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {invoices.length === 0 && (
                  <tr><td colSpan={8} className="p-4 text-center text-gray-500">No invoices found</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <ViewModal
        open={!!viewInvoice}
        onOpenChange={(v) => { if (!v) setViewInvoice(null) }}
        title={`Invoice ${viewInvoice?.invoiceNumber || ""}`}
        fields={[
          { label: "Invoice Number", value: viewInvoice?.invoiceNumber },
          { label: "Type", value: viewInvoice?.type },
          { label: "Status", value: viewInvoice?.status, type: "status" },
          { label: "Amount", value: viewInvoice ? formatCurrency(viewInvoice.amount) : "" },
          { label: "GST Amount", value: viewInvoice ? formatCurrency(viewInvoice.gstAmount) : "" },
          { label: "Total Amount", value: viewInvoice ? formatCurrency(viewInvoice.totalAmount) : "" },
          { label: "Due Date", value: viewInvoice?.dueDate, type: "date" },
          { label: "Project", value: viewInvoice ? getProjectName(viewInvoice.projectId) : "" },
          { label: "Created", value: viewInvoice?.createdAt, type: "date" },
        ]}
      />

      <ConfirmDialog
        open={!!payInvoice}
        onOpenChange={(v) => { if (!v) setPayInvoice(null) }}
        title="Mark Invoice as Paid"
        description={`Are you sure you want to mark invoice "${payInvoice?.invoiceNumber}" as paid? This will update the status to PAID.`}
        onConfirm={() => {
          if (payInvoice) {
            updateInvoice(payInvoice.id, { status: "PAID" })
            setPayInvoice(null)
          }
        }}
      />
    </div>
  )
}
