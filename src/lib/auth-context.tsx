"use client"
import React, { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react"
import { supabase } from "./supabase"
import type { UserRole } from "@/types"

export interface AuthUser {
  id: string
  name: string
  email: string
  role: UserRole
  password?: string
  avatar?: string
}

interface AuthContextType {
  user: AuthUser | null
  login: (email: string, password: string) => Promise<UserRole | null>
  logout: () => void
  switchRole: (role: UserRole) => void
  registerUser: (user: AuthUser) => Promise<void>
  getAllUsers: () => AuthUser[]
}

export function getDashboardPath(role: UserRole): string {
  switch (role) {
    case "CLIENT": return "/dashboard"
    case "PROJECT_MANAGER": return "/pm/dashboard"
    case "SUPER_ADMIN": return "/admin/dashboard"
    case "TEAM_MEMBER": return "/dashboard"
    default: return "/dashboard"
  }
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

const AUTH_USER_KEY = "gsx-auth-user"

const defaultUsers: AuthUser[] = [
  { id: "USR-001", name: "Nishu Saini", email: "nishu.saini@globalservicex.com", password: "password", role: "CLIENT" },
  { id: "USR-002", name: "Rahul Sharma", email: "rahul.sharma@globalservicex.com", password: "password", role: "PROJECT_MANAGER" },
  { id: "USR-003", name: "Ankit Kumar", email: "ankit.kumar@globalservicex.com", password: "password", role: "TEAM_MEMBER" },
  { id: "USR-010", name: "Admin User", email: "admin@globalservicex.com", password: "password", role: "SUPER_ADMIN" },
]

function loadAuthUser(): AuthUser | null {
  if (typeof window === "undefined") return null
  try {
    const raw = localStorage.getItem(AUTH_USER_KEY)
    if (!raw) return null
    return JSON.parse(raw) as AuthUser
  } catch { return null }
}

function saveAuthUser(user: AuthUser | null) {
  if (typeof window === "undefined") return
  try {
    if (user) localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user))
    else localStorage.removeItem(AUTH_USER_KEY)
  } catch { /* ignore */ }
}

function hydrateRegisteredUsers(data: Record<string, unknown>[]): AuthUser[] {
  return data.map((r) => ({
    id: (r.user_id || r.id || "") as string,
    name: r.name as string,
    email: r.email as string,
    password: r.password_hash as string,
    role: r.role as UserRole,
  }))
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => loadAuthUser())
  const [registeredUsers, setRegisteredUsers] = useState<AuthUser[]>([])

  useEffect(() => {
    let cancelled = false
    supabase.from("registered_users").select("*").then(({ data }) => {
      if (data && !cancelled) setRegisteredUsers(hydrateRegisteredUsers(data))
    })
    return () => { cancelled = true }
  }, [])

  const getAllUsers = useCallback((): AuthUser[] => {
    return [...defaultUsers, ...registeredUsers]
  }, [registeredUsers])

  const login = useCallback(async (email: string, password: string): Promise<UserRole | null> => {
    const allUsers = [...defaultUsers, ...registeredUsers]
    let found = allUsers.find(u => u.email === email && u.password === password)
    if (!found) {
      const { data } = await supabase.from("registered_users").select("*").eq("email", email)
      if (data && data.length > 0) {
        const hydrated = hydrateRegisteredUsers(data)
        found = hydrated.find(u => u.password === password)
        if (found) setRegisteredUsers(prev => {
          const exists = prev.some(u => u.email === email)
          return exists ? prev : [...prev, found!]
        })
      }
    }
    if (found) {
      const { data: usersRow } = await supabase.from("users").select("id").eq("email", email).single()
      const authUser = usersRow ? { ...found, id: usersRow.id } : found
      const { password: _, ...userWithoutPassword } = authUser
      setUser(userWithoutPassword)
      saveAuthUser(userWithoutPassword)
      return found.role
    }
    return null
  }, [registeredUsers])

  const logout = useCallback(() => {
    setUser(null)
    saveAuthUser(null)
  }, [])

  const switchRole = useCallback((role: UserRole) => {
    const found = defaultUsers.find(u => u.role === role)
    if (found) {
      const { password: _, ...userWithoutPassword } = found
      setUser(userWithoutPassword)
      saveAuthUser(userWithoutPassword)
    }
  }, [])

  const registerUser = useCallback(async (newUser: AuthUser) => {
    setRegisteredUsers(prev => [...prev, newUser])
    const { error } = await supabase.from("registered_users").upsert({
      id: newUser.id,
      user_id: newUser.id,
      email: newUser.email,
      password_hash: newUser.password || "",
      name: newUser.name,
      role: newUser.role,
    }, { onConflict: "email" })
    if (error) console.error("Register user:", error)
  }, [])

  return (
    <AuthContext.Provider value={{ user, login, logout, switchRole, registerUser, getAllUsers }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error("useAuth must be used within AuthProvider")
  return context
}
