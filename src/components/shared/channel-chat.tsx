"use client"
import React, { useState, useRef, useEffect, useSyncExternalStore } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { PageHeader } from "@/components/layout/page-header"
import { useAuth } from "@/lib/auth-context"
import { useApp } from "@/lib/app-context"
import { getInitials } from "@/lib/utils"
import { Send, Paperclip, Hash, Users } from "lucide-react"

interface ChannelChatProps {
  title: string
  description: string
  channels: { id: string; name: string }[]
  sidebarMembers: { id: string; name: string; role: string }[]
  defaultChannel?: string
}

function getRoleBadge(role: string) {
  switch (role) {
    case "SUPER_ADMIN": return "Admin"
    case "PROJECT_MANAGER": return "PM"
    case "TEAM_MEMBER": return "Dev"
    case "CLIENT": return "Client"
    default: return role.replace("_", " ")
  }
}

function getRoleBadgeColor(role: string) {
  switch (role) {
    case "PROJECT_MANAGER": return "bg-purple-100 text-purple-700"
    case "DEVELOPER": return "bg-blue-100 text-blue-700"
    case "DESIGNER": return "bg-pink-100 text-pink-700"
    case "SUPER_ADMIN": return "bg-red-100 text-red-700"
    case "CLIENT": return "bg-green-100 text-green-700"
    default: return "bg-gray-100 text-gray-700"
  }
}

function getDmChannelId(userId1: string, userId2: string) {
  return [userId1, userId2].sort().join("_")
}

export function ChannelChat({ title, description, channels, sidebarMembers, defaultChannel = "general" }: ChannelChatProps) {
  const mounted = useSyncExternalStore(() => () => {}, () => true, () => false)
  const { user } = useAuth()
  const { messages, addMessage } = useApp()
  const [activeChannel, setActiveChannel] = useState(defaultChannel)
  const [dmTarget, setDmTarget] = useState<{ id: string; name: string; role: string } | null>(null)
  const [newMessage, setNewMessage] = useState("")
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const currentChannelId = dmTarget && user ? `dm_${getDmChannelId(user.id, dmTarget.id)}` : activeChannel
  const channelMessages = messages.filter(m => m.channel === currentChannelId)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [channelMessages.length])

  const handleSend = async () => {
    if (!newMessage.trim() || !user) return
    await addMessage({
      channel: currentChannelId,
      userId: user.id,
      userName: user.name,
      userRole: user.role,
      content: newMessage.trim(),
    })
    setNewMessage("")
  }

  const handleChannelClick = (channelId: string) => {
    setActiveChannel(channelId)
    setDmTarget(null)
  }

  const handleMemberClick = (member: { id: string; name: string; role: string }) => {
    setDmTarget(member)
  }

  if (!mounted) {
    return (
      <div className="space-y-6">
        <PageHeader title={title} description={description} />
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-[calc(100vh-220px)]">
          <Card className="lg:col-span-1"><CardContent className="p-4"><p className="text-sm text-gray-400">Loading...</p></CardContent></Card>
          <Card className="lg:col-span-3"><CardContent className="p-4"><p className="text-sm text-gray-400">Loading...</p></CardContent></Card>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader title={title} description={description} />
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-[calc(100vh-220px)]">
        {/* Sidebar */}
        <Card className="lg:col-span-1 flex flex-col">
          <CardHeader className="p-4"><CardTitle className="text-sm">Channels</CardTitle></CardHeader>
          <CardContent className="p-2 flex-1 overflow-y-auto">
            <div className="space-y-1">
              {channels.map((ch) => (
                <button
                  key={ch.id}
                  onClick={() => handleChannelClick(ch.id)}
                  className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-left transition-colors ${
                    activeChannel === ch.id && !dmTarget ? "bg-blue-100 text-blue-700" : "text-gray-700 hover:bg-gray-100"
                  }`}
                >
                  {ch.id.startsWith("project-") ? <Users size={14} /> : <Hash size={14} />}
                  <span className="flex-1 truncate">{ch.name}</span>
                </button>
              ))}
            </div>
            <div className="mt-4 border-t pt-4">
              <p className="text-xs text-gray-500 font-medium mb-2 px-3">People</p>
              {sidebarMembers.filter(m => m.id !== user?.id).map((member) => {
                const isActive = dmTarget?.id === member.id
                return (
                  <button
                    key={member.id}
                    onClick={() => handleMemberClick(member)}
                    className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-left transition-colors ${
                      isActive ? "bg-blue-100 text-blue-700" : "text-gray-700 hover:bg-gray-100"
                    }`}
                  >
                    <Avatar className="h-6 w-6">
                      <AvatarFallback className="bg-blue-100 text-blue-600 text-[10px]">
                        {getInitials(member.name)}
                      </AvatarFallback>
                    </Avatar>
                    <span className="flex-1 truncate">{member.name}</span>
                    <Badge variant="secondary" className={`text-[9px] ${getRoleBadgeColor(member.role)}`}>
                      {getRoleBadge(member.role)}
                    </Badge>
                  </button>
                )
              })}
              {sidebarMembers.length === 0 && (
                <p className="text-xs text-gray-400 px-3">No people</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Chat Area */}
        <Card className="lg:col-span-3 flex flex-col">
          <CardHeader className="border-b p-4">
            <div className="flex items-center gap-2">
              {dmTarget ? (
                <>
                  <Avatar className="h-6 w-6">
                    <AvatarFallback className="bg-blue-100 text-blue-600 text-[10px]">
                      {getInitials(dmTarget.name)}
                    </AvatarFallback>
                  </Avatar>
                  <CardTitle className="text-sm">{dmTarget.name}</CardTitle>
                  <Badge variant="secondary" className={`text-[9px] ${getRoleBadgeColor(dmTarget.role)}`}>
                    {getRoleBadge(dmTarget.role)}
                  </Badge>
                </>
              ) : (
                <>
                  {activeChannel.startsWith("project-") ? <Users size={16} className="text-gray-400" /> : <Hash size={16} className="text-gray-400" />}
                  <CardTitle className="text-sm">{channels.find(c => c.id === activeChannel)?.name || activeChannel}</CardTitle>
                </>
              )}
              <Badge variant="secondary" className="text-[10px] ml-auto">{channelMessages.length} messages</Badge>
            </div>
          </CardHeader>
          <CardContent className="flex-1 overflow-y-auto p-4 space-y-4">
            {channelMessages.length === 0 && (
              <div className="text-center text-gray-400 py-12">
                <Hash size={32} className="mx-auto mb-2 opacity-50" />
                <p className="text-sm">
                  {dmTarget ? `Start a conversation with ${dmTarget.name}` : "No messages in this channel yet."}
                </p>
                <p className="text-xs mt-1">Send a message to get started!</p>
              </div>
            )}
            {channelMessages.map((msg) => {
              const isMe = msg.userId === user?.id
              return (
                <div key={msg.id} className={`flex gap-3 ${isMe ? "flex-row-reverse" : ""}`}>
                  <Avatar className="h-9 w-9 flex-shrink-0">
                    <AvatarFallback className={`${isMe ? "bg-green-100 text-green-600" : "bg-blue-100 text-blue-600"} text-xs`}>
                      {getInitials(msg.userName)}
                    </AvatarFallback>
                  </Avatar>
                  <div className={`max-w-[75%] ${isMe ? "text-right" : ""}`}>
                    <div className={`flex items-center gap-2 ${isMe ? "justify-end" : ""}`}>
                      <span className="font-medium text-sm text-gray-900">{isMe ? "You" : msg.userName}</span>
                      <Badge variant="secondary" className={`text-[9px] ${getRoleBadgeColor(msg.userRole)}`}>
                        {getRoleBadge(msg.userRole)}
                      </Badge>
                      <span className="text-[10px] text-gray-400">
                        {new Date(msg.createdAt).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}
                      </span>
                    </div>
                    <div className={`mt-1 rounded-lg px-3 py-2 ${isMe ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-900"}`}>
                      <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                    </div>
                  </div>
                </div>
              )
            })}
            <div ref={messagesEndRef} />
          </CardContent>
          <div className="border-t p-4">
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="icon"><Paperclip size={18} /></Button>
              <Input
                placeholder={dmTarget ? `Message ${dmTarget.name}...` : `Message #${channels.find(c => c.id === activeChannel)?.name || activeChannel}...`}
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend() } }}
                className="flex-1"
              />
              <Button onClick={handleSend} disabled={!newMessage.trim()}><Send size={16} /></Button>
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}
