"use client"
import React, { useState, useCallback, type ReactNode } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface FormField {
  name: string
  label: string
  type?: "text" | "textarea" | "select" | "number" | "date" | "email" | "password" | "file"
  placeholder?: string
  options?: { label: string; value: string }[]
  required?: boolean
  defaultValue?: string
  colSpan?: number
  accept?: string
}

interface FormModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description?: string
  fields: FormField[]
  onSubmit: (data: Record<string, string>) => void | Promise<void>
  submitLabel?: string
  children?: ReactNode
}

function getDefaults(fields: FormField[]): Record<string, string> {
  const defaults: Record<string, string> = {}
  fields.forEach(f => { if (f.defaultValue) defaults[f.name] = f.defaultValue })
  return defaults
}

export function FormModal({ open, onOpenChange, title, description, fields, onSubmit, submitLabel = "Save", children }: FormModalProps) {
  const [formData, setFormData] = useState<Record<string, string>>(() => getDefaults(fields))

  const handleOpenChange = useCallback((nextOpen: boolean) => {
    if (nextOpen) {
      setFormData(getDefaults(fields))
    }
    onOpenChange(nextOpen)
  }, [fields, onOpenChange])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    await onSubmit(formData)
    setFormData({})
    onOpenChange(false)
  }

  const handleChange = (name: string, value: string) => {
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            {fields.map((field) => (
              <div key={field.name} className={`space-y-2 ${field.colSpan === 2 ? "col-span-2" : ""}`}>
                <Label htmlFor={field.name}>{field.label} {field.required && <span className="text-red-500">*</span>}</Label>
                {field.type === "textarea" ? (
                  <Textarea
                    id={field.name}
                    placeholder={field.placeholder}
                    value={formData[field.name] ?? ""}
                    onChange={(e) => handleChange(field.name, e.target.value)}
                    required={field.required}
                  />
                ) : field.type === "select" ? (
                  <Select value={formData[field.name] ?? ""} onValueChange={(v) => handleChange(field.name, v)}>
                    <SelectTrigger><SelectValue placeholder={field.placeholder || "Select..."} /></SelectTrigger>
                    <SelectContent>
                      {field.options?.map(opt => (
                        <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : field.type === "file" ? (
                  <div className="flex items-center gap-3">
                    <Input
                      id={field.name}
                      type="file"
                      accept={field.accept || ".pdf,.jpg,.jpeg,.png,.gif,.doc,.docx"}
                      onChange={(e) => {
                        const file = e.target.files?.[0]
                        if (!file) return
                        const reader = new FileReader()
                        reader.onload = () => {
                          handleChange(field.name, reader.result as string)
                        }
                        reader.readAsDataURL(file)
                      }}
                      required={field.required}
                      className="flex-1"
                    />
                    {formData[field.name] && (
                      <span className="text-xs text-green-600 whitespace-nowrap">File selected</span>
                    )}
                  </div>
                ) : (
                  <Input
                    id={field.name}
                    type={field.type || "text"}
                    placeholder={field.placeholder}
                    value={formData[field.name] ?? ""}
                    onChange={(e) => handleChange(field.name, e.target.value)}
                    required={field.required}
                  />
                )}
              </div>
            ))}
          </div>
          {children}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit">{submitLabel}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

interface ConfirmDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description: string
  onConfirm: () => void | Promise<void>
  variant?: "default" | "destructive"
}

export function ConfirmDialog({ open, onOpenChange, title, description, onConfirm, variant = "destructive" }: ConfirmDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button variant={variant} onClick={async () => { await onConfirm(); onOpenChange(false) }}>Confirm</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export function EmptyState({ icon: Icon, title, description, action }: { icon: React.ElementType; title: string; description: string; action?: ReactNode }) {
  return (
    <div className="text-center py-12">
      <Icon size={48} className="mx-auto mb-4 text-gray-300" />
      <h3 className="text-lg font-medium text-gray-900 mb-1">{title}</h3>
      <p className="text-sm text-gray-500 mb-4">{description}</p>
      {action}
    </div>
  )
}
