"use client"
import React, { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { PageHeader } from "@/components/layout/page-header"
import { useClientFilter } from "@/lib/use-client-filter"
import { FormModal } from "@/components/shared/form-modal"
import { formatCurrency, formatDate, getStatusColor } from "@/lib/utils"
import { CreditCard, IndianRupee, TrendingUp } from "lucide-react"

export default function PaymentsPage() {
  const { clientId, payments, invoices, milestones, addPayment } = useClientFilter()
  const [payOpen, setPayOpen] = useState(false)

  const totalPaid = payments.reduce((sum, p) => sum + p.amount, 0)
  const totalInvoiceAmount = invoices.reduce((sum, i) => sum + i.totalAmount, 0)
  const pendingAmount = totalInvoiceAmount - totalPaid
  const paymentProgress = totalInvoiceAmount > 0 ? Math.round((totalPaid / totalInvoiceAmount) * 100) : 0

  return (
    <div className="space-y-6">
      <PageHeader
        title="Payments Overview"
        description="Track all payments and dues"
        actions={<Button onClick={() => setPayOpen(true)}><CreditCard size={16} className="mr-2" /> Make Payment</Button>}
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-blue-100 flex items-center justify-center"><IndianRupee className="h-5 w-5 text-blue-600" /></div>
              <div><p className="text-xs text-gray-500">Total Invoiced</p><p className="text-lg font-bold">{formatCurrency(totalInvoiceAmount)}</p></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-green-100 flex items-center justify-center"><CreditCard className="h-5 w-5 text-green-600" /></div>
              <div><p className="text-xs text-gray-500">Paid Amount</p><p className="text-lg font-bold text-green-600">{formatCurrency(totalPaid)}</p></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-orange-100 flex items-center justify-center"><TrendingUp className="h-5 w-5 text-orange-600" /></div>
              <div><p className="text-xs text-gray-500">Pending Amount</p><p className="text-lg font-bold text-orange-600">{formatCurrency(pendingAmount)}</p></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-purple-100 flex items-center justify-center"><TrendingUp className="h-5 w-5 text-purple-600" /></div>
              <div><p className="text-xs text-gray-500">Payment Progress</p><p className="text-lg font-bold">{paymentProgress}%</p></div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-semibold">Payment Progress</h3>
            <span className="text-sm font-bold text-blue-600">{paymentProgress}%</span>
          </div>
          <Progress value={paymentProgress} className="h-3" />
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Milestone Payments</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-4">
            {milestones.map((milestone, i) => {
              const isPaid = milestone.status === "APPROVED"
              const isPartial = milestone.status === "IN_PROGRESS"
              return (
                <div key={milestone.id} className="flex items-center justify-between p-4 rounded-lg bg-gray-50 border">
                  <div>
                    <h4 className="font-medium text-gray-900">Milestone {i + 1}: {milestone.name}</h4>
                    <p className="text-xs text-gray-500 mt-1">Due: {formatDate(milestone.dueDate)}</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <Badge className={isPaid ? "bg-green-100 text-green-800" : isPartial ? "bg-yellow-100 text-yellow-800" : "bg-gray-100 text-gray-800"}>
                      {isPaid ? "Paid" : isPartial ? "Partial" : "Pending"}
                    </Badge>
                  </div>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Payment History</CardTitle></CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-gray-50">
                  <th className="text-left p-4 font-medium text-gray-500">Payment ID</th>
                  <th className="text-left p-4 font-medium text-gray-500">Date</th>
                  <th className="text-left p-4 font-medium text-gray-500">Amount</th>
                  <th className="text-left p-4 font-medium text-gray-500">Transaction ID</th>
                  <th className="text-left p-4 font-medium text-gray-500">Mode</th>
                  <th className="text-left p-4 font-medium text-gray-500">Status</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((payment) => (
                  <tr key={payment.id} className="border-b last:border-0">
                    <td className="p-4 font-mono text-xs text-gray-400">{payment.id}</td>
                    <td className="p-4">{formatDate(payment.date)}</td>
                    <td className="p-4 font-semibold">{formatCurrency(payment.amount)}</td>
                    <td className="p-4 text-gray-600 font-mono text-xs">{payment.transactionId}</td>
                    <td className="p-4 text-gray-600">{payment.mode}</td>
                    <td className="p-4"><Badge className={getStatusColor(payment.status)}>{payment.status}</Badge></td>
                  </tr>
                ))}
                {payments.length === 0 && (
                  <tr><td colSpan={6} className="p-4 text-center text-gray-500">No payments recorded</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <FormModal
        open={payOpen}
        onOpenChange={setPayOpen}
        title="Make Payment"
        description="Enter payment details below"
        fields={[
          { name: "amount", label: "Amount (₹)", type: "number", required: true, placeholder: "Enter amount" },
          { name: "mode", label: "Payment Mode", type: "select", required: true, options: [
            { label: "UPI", value: "UPI" }, { label: "Bank Transfer", value: "BANK_TRANSFER" },
            { label: "Credit Card", value: "CREDIT_CARD" }, { label: "Debit Card", value: "DEBIT_CARD" },
            { label: "Cash", value: "CASH" },
          ]},
          { name: "transactionId", label: "Transaction ID", required: true, placeholder: "Enter transaction reference" },
          { name: "invoiceId", label: "Invoice", type: "select", options: invoices.filter(i => i.status !== "PAID").map(i => ({ label: `${i.invoiceNumber} - ₹${i.totalAmount.toLocaleString()}`, value: i.id })) },
        ]}
        submitLabel="Submit Payment"
        onSubmit={async (data) => {
          if (!clientId) return
          await addPayment({
            amount: parseFloat(data.amount), mode: data.mode, transactionId: data.transactionId,
            invoiceId: data.invoiceId || "", clientId, date: new Date().toISOString().split("T")[0], status: "PAID",
          })
        }}
      />
    </div>
  )
}
