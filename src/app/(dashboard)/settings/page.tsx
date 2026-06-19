"use client"
import React, { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { PageHeader } from "@/components/layout/page-header"
import { useClientFilter } from "@/lib/use-client-filter"
import { User, Bell, Shield, Palette, Save, Lock } from "lucide-react"

export default function SettingsPage() {
  const { clients } = useClientFilter()
  const client = clients[0]
  const user = client?.user

  const [activeTab, setActiveTab] = useState("profile")
  const [saved, setSaved] = useState(false)

  const [profile, setProfile] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
    companyName: client?.companyName || "",
  })

  const [password, setPassword] = useState({ current: "", new: "", confirm: "" })

  const handleSaveProfile = () => {
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const handleChangePassword = () => {
    if (password.new !== password.confirm) return
    setPassword({ current: "", new: "", confirm: "" })
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Settings" description="Manage your account settings" />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="space-y-4">
          {[
            { id: "profile", icon: User, label: "Profile" },
            { id: "notifications", icon: Bell, label: "Notifications" },
            { id: "security", icon: Shield, label: "Security" },
            { id: "appearance", icon: Palette, label: "Appearance" },
          ].map((item) => (
            <Card
              key={item.id}
              className={`cursor-pointer hover:shadow-md transition-shadow ${activeTab === item.id ? "ring-2 ring-blue-500" : ""}`}
              onClick={() => setActiveTab(item.id)}
            >
              <CardContent className="p-4 flex items-center gap-3">
                <item.icon className={`h-5 w-5 ${activeTab === item.id ? "text-blue-600" : "text-gray-400"}`} />
                <span className={`font-medium ${activeTab === item.id ? "" : "text-gray-600"}`}>{item.label}</span>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="lg:col-span-2">
          {activeTab === "profile" && (
            <Card>
              <CardHeader>
                <CardTitle>Profile Settings</CardTitle>
                <CardDescription>Update your personal information</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Full Name</Label>
                    <Input value={profile.name} onChange={(e) => setProfile(p => ({ ...p, name: e.target.value }))} />
                  </div>
                  <div className="space-y-2">
                    <Label>Email</Label>
                    <Input value={profile.email} onChange={(e) => setProfile(p => ({ ...p, email: e.target.value }))} />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Phone</Label>
                    <Input value={profile.phone} onChange={(e) => setProfile(p => ({ ...p, phone: e.target.value }))} />
                  </div>
                  <div className="space-y-2">
                    <Label>Company</Label>
                    <Input value={profile.companyName} onChange={(e) => setProfile(p => ({ ...p, companyName: e.target.value }))} />
                  </div>
                </div>
                <Separator />
                <div className="flex justify-end">
                  <Button onClick={handleSaveProfile} className="flex items-center gap-2">
                    <Save size={16} /> {saved ? "Saved!" : "Save Changes"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {activeTab === "security" && (
            <Card>
              <CardHeader>
                <CardTitle>Change Password</CardTitle>
                <CardDescription>Update your password regularly for security</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Current Password</Label>
                  <Input type="password" value={password.current} onChange={(e) => setPassword(p => ({ ...p, current: e.target.value }))} />
                </div>
                <div className="space-y-2">
                  <Label>New Password</Label>
                  <Input type="password" value={password.new} onChange={(e) => setPassword(p => ({ ...p, new: e.target.value }))} />
                </div>
                <div className="space-y-2">
                  <Label>Confirm New Password</Label>
                  <Input type="password" value={password.confirm} onChange={(e) => setPassword(p => ({ ...p, confirm: e.target.value }))} />
                </div>
                <Separator />
                <div className="flex justify-end">
                  <Button onClick={handleChangePassword} className="flex items-center gap-2" disabled={!password.current || !password.new || password.new !== password.confirm}>
                    <Lock size={16} /> Change Password
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {activeTab === "notifications" && (
            <Card>
              <CardHeader>
                <CardTitle>Notification Preferences</CardTitle>
                <CardDescription>Manage how you receive notifications</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {["Email Notifications", "WhatsApp Notifications", "In-App Notifications", "Payment Reminders", "Task Updates"].map((item) => (
                  <div key={item} className="flex items-center justify-between p-3 rounded-lg bg-gray-50">
                    <span className="text-sm font-medium text-gray-900">{item}</span>
                    <input type="checkbox" defaultChecked className="h-4 w-4 rounded border-gray-300" />
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {activeTab === "appearance" && (
            <Card>
              <CardHeader>
                <CardTitle>Appearance</CardTitle>
                <CardDescription>Customize the look and feel</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-3 rounded-lg bg-gray-50">
                  <span className="text-sm font-medium text-gray-900">Theme</span>
                  <p className="text-xs text-gray-500 mt-1">Light mode (default)</p>
                </div>
                <div className="p-3 rounded-lg bg-gray-50">
                  <span className="text-sm font-medium text-gray-900">Language</span>
                  <p className="text-xs text-gray-500 mt-1">English</p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
