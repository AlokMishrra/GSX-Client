"use client"
import React, { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { PageHeader } from "@/components/layout/page-header"
import { useApp } from "@/lib/app-context"
import { useAuth, type AuthUser } from "@/lib/auth-context"
import { FormModal, ConfirmDialog } from "@/components/shared/form-modal"
import { ViewModal } from "@/components/shared/view-modal"
import { Plus, Pencil, Trash2, Mail, Search, Eye } from "lucide-react"
import type { User } from "@/types"
import type { UserRole } from "@/types"

const roleOptions = [
  { label: "Project Manager", value: "PROJECT_MANAGER" },
  { label: "Team Member", value: "TEAM_MEMBER" },
]

const memberFields = [
  { name: "name", label: "Full Name", required: true, placeholder: "Enter full name" },
  { name: "email", label: "Email", type: "email" as const, required: true, placeholder: "email@example.com" },
  { name: "password", label: "Password", type: "password" as const, required: true, placeholder: "Set login password" },
  { name: "phone", label: "Phone", placeholder: "+91 98765 43210" },
  { name: "role", label: "Role", type: "select" as const, required: true, options: roleOptions, defaultValue: "TEAM_MEMBER" },
]

function getFieldValue(obj: unknown, key: string): string {
  if (obj && typeof obj === "object" && key in obj) {
    const val = (obj as Record<string, unknown>)[key]
    return val == null ? "" : String(val)
  }
  return ""
}

export default function AdminTeamPage() {
  const { teamMembers, addTeamMember, updateTeamMember, deleteTeamMember } = useApp()
  const { registerUser } = useAuth()
  const [search, setSearch] = useState("")
  const [addOpen, setAddOpen] = useState(false)
  const [editOpen, setEditOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [viewOpen, setViewOpen] = useState(false)
  const [selected, setSelected] = useState<User | null>(null)

  const filtered = teamMembers.filter(m =>
    m.name.toLowerCase().includes(search.toLowerCase()) ||
    m.email.toLowerCase().includes(search.toLowerCase()) ||
    m.role.toLowerCase().includes(search.toLowerCase())
  )

  const handleAdd = async (data: Record<string, string>) => {
    const userId = crypto.randomUUID()
    await addTeamMember({
      id: userId,
      name: data.name,
      email: data.email,
      phone: data.phone || undefined,
      role: data.role as User["role"],
      password: data.password,
    })
    const newUser: AuthUser = {
      id: userId,
      name: data.name,
      email: data.email,
      password: data.password,
      role: data.role as UserRole,
    }
    await registerUser(newUser)
  }

  const handleEdit = (data: Record<string, string>) => {
    if (!selected) return
    updateTeamMember(selected.id, {
      name: data.name,
      email: data.email,
      phone: data.phone || undefined,
      role: data.role as User["role"],
    })
  }

  const handleDelete = () => {
    if (!selected) return
    deleteTeamMember(selected.id)
    setSelected(null)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Team Management"
        description="Manage your team"
        actions={
          <Button onClick={() => setAddOpen(true)}>
            <Plus size={16} className="mr-2" /> Add Member
          </Button>
        }
      />

      <div className="flex items-center gap-2">
        <div className="relative flex-1 max-w-sm">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <Input
            placeholder="Search team members..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((member) => (
          <Card key={member.id}>
            <CardContent className="p-5">
              <div className="flex items-center gap-4">
                <div className="h-14 w-14 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold">
                  {member.name.split(" ").map(n => n[0]).join("")}
                </div>
                <div className="flex-1">
                  <p className="font-mono text-xs text-gray-400">{member.id}</p>
                  <h3 className="font-semibold text-gray-900">{member.name}</h3>
                  <p className="text-sm text-gray-500">{member.role.replace("_", " ")}</p>
                  <p className="text-xs text-gray-400 mt-1 flex items-center gap-1">
                    <Mail size={12} /> {member.email}
                  </p>
                  {member.phone && (
                    <p className="text-xs text-gray-400 mt-1">{member.phone}</p>
                  )}
                </div>
              </div>
              <div className="mt-4 pt-4 border-t flex items-center justify-between">
                <Badge className="bg-green-100 text-green-800">Active</Badge>
                <div className="flex gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => { setSelected(member); setViewOpen(true) }}
                  >
                    <Eye size={14} />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => { setSelected(member); setEditOpen(true) }}
                  >
                    <Pencil size={14} />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => { setSelected(member); setDeleteOpen(true) }}
                  >
                    <Trash2 size={14} className="text-red-500" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
        {filtered.length === 0 && (
          <div className="col-span-full text-center py-12 text-gray-500">
            No team members found
          </div>
        )}
      </div>

      <FormModal
        open={addOpen}
        onOpenChange={setAddOpen}
        title="Add Team Member"
        description="Add a new member to the team"
        fields={memberFields}
        onSubmit={handleAdd}
        submitLabel="Add Member"
      />

      <FormModal
        key={`edit-member-${selected?.id || "none"}`}
        open={editOpen}
        onOpenChange={setEditOpen}
        title="Edit Team Member"
        description="Update team member details"
        fields={memberFields.map(f => ({
          ...f,
          defaultValue: selected ? getFieldValue(selected, f.name) : "",
        }))}
        onSubmit={handleEdit}
        submitLabel="Update Member"
      />

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete Team Member"
        description={`Are you sure you want to remove "${selected?.name}" from the team? This action cannot be undone.`}
        onConfirm={handleDelete}
      />

      <ViewModal
        open={viewOpen}
        onOpenChange={setViewOpen}
        title={selected?.name || ""}
        subtitle={selected?.role?.replace("_", " ")}
        fields={[
          { label: "Name", value: selected?.name },
          { label: "Email", value: selected?.email },
          { label: "Phone", value: selected?.phone },
          { label: "Role", value: selected?.role, type: "badge" },
          { label: "Joined", value: selected?.createdAt, type: "date" },
        ]}
      />
    </div>
  )
}
