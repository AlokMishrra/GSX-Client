"use client"
import React from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { formatDate, formatCurrency, getStatusColor, getPriorityColor } from "@/lib/utils"

interface DetailField {
  label: string
  value: string | number | undefined | null
  type?: "text" | "badge" | "status" | "priority" | "currency" | "date" | "textarea"
}

interface ViewModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  subtitle?: string
  fields: DetailField[]
  actions?: React.ReactNode
  children?: React.ReactNode
}

export function ViewModal({ open, onOpenChange, title, subtitle, fields, actions, children }: ViewModalProps) {
  const renderValue = (field: DetailField) => {
    if (field.value === undefined || field.value === null || field.value === "") return <span className="text-gray-400">N/A</span>
    switch (field.type) {
      case "status":
        return <Badge className={getStatusColor(String(field.value))}>{String(field.value).replace(/_/g, " ")}</Badge>
      case "priority":
        return <Badge className={getPriorityColor(String(field.value))}>{String(field.value)}</Badge>
      case "currency":
        return <span className="font-semibold">{formatCurrency(Number(field.value))}</span>
      case "date":
        return <span>{formatDate(String(field.value))}</span>
      case "textarea":
        return <p className="text-sm text-gray-700 whitespace-pre-wrap">{String(field.value)}</p>
      default:
        return <span>{String(field.value)}</span>
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-start justify-between">
            <div>
              <DialogTitle className="text-xl">{title}</DialogTitle>
              {subtitle && <p className="text-sm text-gray-500 mt-1">{subtitle}</p>}
            </div>
          </div>
        </DialogHeader>
        <Separator />
        <div className="grid grid-cols-2 gap-4 py-2">
          {fields.map((field) => (
            <div key={field.label} className={field.type === "textarea" ? "col-span-2" : ""}>
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">{field.label}</p>
              <div className="text-sm">{renderValue(field)}</div>
            </div>
          ))}
        </div>
        {children && <div className="py-2">{children}</div>}
        {actions && (
          <>
            <Separator />
            <div className="flex items-center justify-end gap-2 pt-2">
              {actions}
              <Button variant="outline" onClick={() => onOpenChange(false)}>Close</Button>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}

interface ViewDetailRowProps {
  label: string
  value: React.ReactNode
}

export function ViewDetailRow({ label, value }: ViewDetailRowProps) {
  return (
    <div className="flex items-start justify-between py-2">
      <span className="text-sm text-gray-500">{label}</span>
      <span className="text-sm font-medium text-gray-900 text-right">{value || <span className="text-gray-400">N/A</span>}</span>
    </div>
  )
}
