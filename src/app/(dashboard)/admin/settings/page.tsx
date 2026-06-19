"use client"
import React, { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { PageHeader } from "@/components/layout/page-header"
import { CheckCircle } from "lucide-react"

export default function AdminSettingsPage() {
  const [general, setGeneral] = useState({
    platformName: "GSX Client Hub",
    companyName: "Global ServiceX",
    supportEmail: "support@globalservicex.com",
  })
  const [whiteLabel, setWhiteLabel] = useState({
    customDomain: "portal.clientname.com",
    brandColor: "#2563eb",
  })
  const [notifications, setNotifications] = useState({
    emailEnabled: true,
    whatsappEnabled: true,
    inAppEnabled: true,
  })
  const [security, setSecurity] = useState({
    sessionTimeout: "30",
    twoFactorEnabled: false,
  })
  const [saved, setSaved] = useState<string | null>(null)

  const handleSave = (section: string) => {
    setSaved(section)
    setTimeout(() => setSaved(null), 2000)
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Portal Settings" description="Configure platform settings" />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* General Settings */}
        <Card>
          <CardHeader>
            <CardTitle>General Settings</CardTitle>
            <CardDescription>Platform configuration</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Platform Name</Label>
              <Input
                value={general.platformName}
                onChange={(e) => setGeneral({ ...general, platformName: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Company Name</Label>
              <Input
                value={general.companyName}
                onChange={(e) => setGeneral({ ...general, companyName: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Support Email</Label>
              <Input
                type="email"
                value={general.supportEmail}
                onChange={(e) => setGeneral({ ...general, supportEmail: e.target.value })}
              />
            </div>
            <Separator />
            <div className="flex items-center justify-end gap-2">
              {saved === "General" && (
                <span className="flex items-center gap-1 text-sm text-green-600">
                  <CheckCircle size={14} /> Saved!
                </span>
              )}
              <Button onClick={() => handleSave("General")}>Save Changes</Button>
            </div>
          </CardContent>
        </Card>

        {/* White Label */}
        <Card>
          <CardHeader>
            <CardTitle>White Label</CardTitle>
            <CardDescription>Custom branding settings</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Custom Domain</Label>
              <Input
                value={whiteLabel.customDomain}
                onChange={(e) => setWhiteLabel({ ...whiteLabel, customDomain: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Brand Color</Label>
              <Input
                type="color"
                value={whiteLabel.brandColor}
                onChange={(e) => setWhiteLabel({ ...whiteLabel, brandColor: e.target.value })}
                className="h-10"
              />
            </div>
            <Separator />
            <div className="flex items-center justify-end gap-2">
              {saved === "White Label" && (
                <span className="flex items-center gap-1 text-sm text-green-600">
                  <CheckCircle size={14} /> Saved!
                </span>
              )}
              <Button onClick={() => handleSave("White Label")}>Save Changes</Button>
            </div>
          </CardContent>
        </Card>

        {/* Notification Settings */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Notification Settings</CardTitle>
            <CardDescription>Configure notification channels</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">Email Notifications</p>
                  <p className="text-xs text-gray-500">Receive updates via email</p>
                </div>
                <button
                  type="button"
                  onClick={() => setNotifications({ ...notifications, emailEnabled: !notifications.emailEnabled })}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${notifications.emailEnabled ? "bg-blue-600" : "bg-gray-200"}`}
                >
                  <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${notifications.emailEnabled ? "translate-x-6" : "translate-x-1"}`} />
                </button>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">WhatsApp Notifications</p>
                  <p className="text-xs text-gray-500">Receive updates via WhatsApp</p>
                </div>
                <button
                  type="button"
                  onClick={() => setNotifications({ ...notifications, whatsappEnabled: !notifications.whatsappEnabled })}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${notifications.whatsappEnabled ? "bg-blue-600" : "bg-gray-200"}`}
                >
                  <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${notifications.whatsappEnabled ? "translate-x-6" : "translate-x-1"}`} />
                </button>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">In-App Notifications</p>
                  <p className="text-xs text-gray-500">Show notifications in the app</p>
                </div>
                <button
                  type="button"
                  onClick={() => setNotifications({ ...notifications, inAppEnabled: !notifications.inAppEnabled })}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${notifications.inAppEnabled ? "bg-blue-600" : "bg-gray-200"}`}
                >
                  <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${notifications.inAppEnabled ? "translate-x-6" : "translate-x-1"}`} />
                </button>
              </div>
            </div>
            <Separator className="my-6" />
            <div className="flex items-center justify-end gap-2">
              {saved === "Notification" && (
                <span className="flex items-center gap-1 text-sm text-green-600">
                  <CheckCircle size={14} /> Saved!
                </span>
              )}
              <Button onClick={() => handleSave("Notification")}>Save Changes</Button>
            </div>
          </CardContent>
        </Card>

        {/* Security */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Security</CardTitle>
            <CardDescription>Session and authentication settings</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label>Session Timeout (minutes)</Label>
                <Input
                  type="number"
                  value={security.sessionTimeout}
                  onChange={(e) => setSecurity({ ...security, sessionTimeout: e.target.value })}
                  min="5"
                  max="480"
                />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">Two-Factor Authentication</p>
                  <p className="text-xs text-gray-500">Require 2FA for all admin users</p>
                </div>
                <button
                  type="button"
                  onClick={() => setSecurity({ ...security, twoFactorEnabled: !security.twoFactorEnabled })}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${security.twoFactorEnabled ? "bg-blue-600" : "bg-gray-200"}`}
                >
                  <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${security.twoFactorEnabled ? "translate-x-6" : "translate-x-1"}`} />
                </button>
              </div>
            </div>
            <Separator className="my-6" />
            <div className="flex items-center justify-end gap-2">
              {saved === "Security" && (
                <span className="flex items-center gap-1 text-sm text-green-600">
                  <CheckCircle size={14} /> Saved!
                </span>
              )}
              <Button onClick={() => handleSave("Security")}>Save Changes</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
