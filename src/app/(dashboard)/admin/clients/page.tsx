"use client"
import React, { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { PageHeader } from "@/components/layout/page-header"
import { useApp } from "@/lib/app-context"
import { useAuth } from "@/lib/auth-context"
import { supabase } from "@/lib/supabase"
import { FormModal, ConfirmDialog } from "@/components/shared/form-modal"
import { ViewModal } from "@/components/shared/view-modal"
import { Plus, Pencil, Trash2, Search, Eye } from "lucide-react"
import type { Client } from "@/types"

const addClientFields = [
  { name: "companyName", label: "Company Name", required: true, placeholder: "Enter company name" },
  { name: "contactName", label: "Contact Person Name", required: true, placeholder: "Full name" },
  { name: "email", label: "Login Email", type: "email" as const, required: true, placeholder: "email@example.com" },
  { name: "password", label: "Login Password", required: true, placeholder: "Min 6 characters", colSpan: 1 },
  { name: "phone", label: "Phone", placeholder: "+91 98765 43210" },
  { name: "address", label: "Address", type: "textarea" as const, placeholder: "Full address", colSpan: 2 },
  { name: "city", label: "City", placeholder: "City" },
  { name: "state", label: "State", placeholder: "State" },
  { name: "country", label: "Country", placeholder: "Country" },
  { name: "pincode", label: "Pincode", placeholder: "Pincode" },
  { name: "gstNumber", label: "GST Number", placeholder: "GST Number" },
]

const editClientFields = [
  { name: "companyName", label: "Company Name", required: true, placeholder: "Enter company name" },
  { name: "phone", label: "Phone", placeholder: "+91 98765 43210" },
  { name: "address", label: "Address", type: "textarea" as const, placeholder: "Full address", colSpan: 2 },
  { name: "city", label: "City", placeholder: "City" },
  { name: "state", label: "State", placeholder: "State" },
  { name: "country", label: "Country", placeholder: "Country" },
  { name: "pincode", label: "Pincode", placeholder: "Pincode" },
  { name: "gstNumber", label: "GST Number", placeholder: "GST Number" },
]

function getFieldValue(obj: unknown, key: string): string {
  if (obj && typeof obj === "object" && key in obj) {
    const val = (obj as Record<string, unknown>)[key]
    return val == null ? "" : String(val)
  }
  return ""
}

export default function AdminClientsPage() {
  const { clients, addClient, updateClient, deleteClient, teamMembers } = useApp()
  const { registerUser } = useAuth()
  const [search, setSearch] = useState("")
  const [addOpen, setAddOpen] = useState(false)
  const [editOpen, setEditOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [viewOpen, setViewOpen] = useState(false)
  const [selected, setSelected] = useState<Client | null>(null)

  const filtered = clients.filter(c =>
    c.companyName.toLowerCase().includes(search.toLowerCase()) ||
    (c.email && c.email.toLowerCase().includes(search.toLowerCase())) ||
    (c.gstNumber && c.gstNumber.toLowerCase().includes(search.toLowerCase()))
  )

  const handleAdd = async (data: Record<string, string>) => {
    if (!data.email || !data.password || data.password.length < 6) {
      alert("Password must be at least 6 characters")
      return
    }

    const userId = `USR-${Date.now()}`
    const userName = data.contactName || data.companyName

    await addClient({
      companyName: data.companyName,
      email: data.email,
      phone: data.phone || undefined,
      address: data.address || undefined,
      city: data.city || undefined,
      state: data.state || undefined,
      country: data.country || undefined,
      pincode: data.pincode || undefined,
      gstNumber: data.gstNumber || undefined,
      userId: userId,
      password: data.password,
    })

    const { data: existingUser } = await supabase.from("users").select("id").eq("email", data.email).maybeSingle()

    await registerUser({
      id: existingUser?.id || userId,
      name: userName,
      email: data.email,
      password: data.password,
      role: "CLIENT",
    })
  }

  const handleEdit = async (data: Record<string, string>) => {
    if (!selected) return
    await updateClient(selected.id, {
      companyName: data.companyName,
      phone: data.phone || undefined,
      address: data.address || undefined,
      city: data.city || undefined,
      state: data.state || undefined,
      country: data.country || undefined,
      pincode: data.pincode || undefined,
      gstNumber: data.gstNumber || undefined,
    })
  }

  const handleDelete = async () => {
    if (!selected) return
    await deleteClient(selected.id)
    setSelected(null)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Clients"
        description="Manage all clients"
        actions={
          <Button onClick={() => setAddOpen(true)}>
            <Plus size={16} className="mr-2" /> Add Client
          </Button>
        }
      />

      <div className="flex items-center gap-2">
        <div className="relative flex-1 max-w-sm">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <Input
            placeholder="Search clients..."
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
                  <th className="text-left p-4 font-medium text-gray-500">Client Name</th>
                  <th className="text-left p-4 font-medium text-gray-500">Email</th>
                  <th className="text-left p-4 font-medium text-gray-500">Phone</th>
                  <th className="text-left p-4 font-medium text-gray-500">City</th>
                  <th className="text-left p-4 font-medium text-gray-500">GST</th>
                  <th className="text-left p-4 font-medium text-gray-500">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((c) => {
                  const clientUser = teamMembers.find(m => m.id === c.userId)
                  return (
                    <tr key={c.id} className="border-b last:border-0 hover:bg-gray-50">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="h-9 w-9 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 text-xs font-medium">
                            {c.companyName.split(" ").map(n => n[0]).join("").slice(0, 2)}
                          </div>
                          <div>
                            <p className="font-mono text-xs text-gray-400">{c.id}</p>
                            <p className="font-medium">{c.companyName}</p>
                            <p className="text-xs text-gray-500">{c.country || "N/A"}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 text-gray-600">{c.email || clientUser?.email || "N/A"}</td>
                      <td className="p-4 text-gray-600">{c.phone || "N/A"}</td>
                      <td className="p-4 text-gray-600">{c.city || "N/A"}</td>
                      <td className="p-4 text-gray-600">{c.gstNumber || "N/A"}</td>
                      <td className="p-4">
                        <div className="flex gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => { setSelected(c); setViewOpen(true) }}
                          >
                            <Eye size={14} />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => { setSelected(c); setEditOpen(true) }}
                          >
                            <Pencil size={14} />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => { setSelected(c); setDeleteOpen(true) }}
                          >
                            <Trash2 size={14} className="text-red-500" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-gray-500">
                      No clients found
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
        title="Add Client"
        description="Create a new client account with login credentials"
        fields={addClientFields}
        onSubmit={handleAdd}
        submitLabel="Create Client Account"
      />

      <FormModal
        key={`edit-client-${selected?.id || "none"}`}
        open={editOpen}
        onOpenChange={setEditOpen}
        title="Edit Client"
        description="Update client details"
        fields={editClientFields.map(f => ({
          ...f,
          defaultValue: selected ? getFieldValue(selected, f.name) : "",
        }))}
        onSubmit={handleEdit}
        submitLabel="Update Client"
      />

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete Client"
        description={`Are you sure you want to delete "${selected?.companyName}"? This action cannot be undone.`}
        onConfirm={handleDelete}
      />

      <ViewModal
        open={viewOpen}
        onOpenChange={setViewOpen}
        title={selected?.companyName || ""}
        subtitle={selected?.email}
        fields={[
          { label: "Client ID", value: selected?.id },
          { label: "Company Name", value: selected?.companyName },
          { label: "Email", value: selected?.email },
          { label: "Phone", value: selected?.phone },
          { label: "Address", value: selected?.address, type: "textarea" },
          { label: "City", value: selected?.city },
          { label: "State", value: selected?.state },
          { label: "Country", value: selected?.country },
          { label: "Pincode", value: selected?.pincode },
          { label: "GST Number", value: selected?.gstNumber },
          { label: "Created At", value: selected?.createdAt, type: "date" },
        ]}
      />
    </div>
  )
}
