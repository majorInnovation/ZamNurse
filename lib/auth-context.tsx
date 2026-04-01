"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"
import { supabase } from "./supabase"

export type UserRole = "student" | "seller" | "admin"

export interface User {
  id: string
  email: string
  name: string
  role: UserRole
  institution?: string
  program?: string
  year?: number
  semester?: number
  subscriptionStatus: "active" | "expired" | "none"
  subscriptionPlan?: "monthly" | "quarterly" | "yearly"
  subscriptionExpiry?: string
}

interface AuthContextType {
  user: User | null
  isLoading: boolean
  login: (email: string, password: string) => Promise<void>
  signup: (
    email: string,
    password: string,
    name: string,
    institution: string,
    program: string,
    year: string,
    semester: string,
    qualification: string
  ) => Promise<void>
  logout: () => void
  updateProfile: (data: Partial<User>) => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

// ...existing code...

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)


  useEffect(() => {
    const getSession = async () => {
      setIsLoading(true)
      const { data, error } = await supabase.auth.getSession()
      console.log('[AuthProvider] getSession result:', { data, error })
      if (data.session) {
        const { user: authUser } = data.session
        console.log('[AuthProvider] Auth session user:', authUser)
        // Fetch profile from Supabase
        let { data: profile, error: profileError } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', authUser.id)
          .single()
        console.log('[AuthProvider] Profile fetch:', { profile, profileError })
        // If profile is missing, create it
        if (!profile) {
          const { error: insertError } = await supabase
            .from('profiles')
            .insert({
              id: authUser.id,
              email: authUser.email,
              role: 'student',
            })
          console.log('[AuthProvider] Profile inserted:', { insertError })
          // Try fetching again
          const { data: newProfile, error: newProfileError } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', authUser.id)
            .single()
          profile = newProfile
          console.log('[AuthProvider] Profile re-fetch:', { profile, newProfileError })
        }
        if (profile) {
          const userObj = {
            id: authUser.id,
            email: authUser.email!,
            name: profile.full_name || '',
            role: profile.role || 'student',
            institution: profile.institution,
            program: profile.program,
            year: profile.year,
            semester: profile.semester,
            subscriptionStatus: (profile.subscriptionstatus || 'none') as 'active' | 'expired' | 'none',
            subscriptionPlan: profile.subscriptionplan,
            subscriptionExpiry: profile.subscriptionexpiry,
            qualification: profile.qualification,
          }
          setUser(userObj)
          console.log('[AuthProvider] User object set:', userObj)
        } else {
          setUser(null)
          console.log('[AuthProvider] No profile found, user set to null')
        }
      } else {
        setUser(null)
        console.log('[AuthProvider] No session, user set to null')
      }
      setIsLoading(false)
      console.log('[AuthProvider] isLoading set to false')
    }
    getSession()
    // Listen for auth state changes
    const { data: listener } = supabase.auth.onAuthStateChange(() => {
      console.log('[AuthProvider] Auth state changed')
      getSession()
    })
    return () => {
      listener.subscription.unsubscribe()
    }
  }, [])

  const login = async (email: string, password: string) => {
    setIsLoading(true)
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    console.log('[AuthProvider] signInWithPassword result:', { data, error })
    if (error) {
      setIsLoading(false)
      throw new Error(error.message)
    }
    // Profile will be loaded by useEffect
    setIsLoading(false)
  }

  const signup = async (
    email: string,
    password: string,
    name: string,
    institution: string,
    program: string,
    year: string,
    semester: string,
    qualification: string
  ) => {
    setIsLoading(true)
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/login`,
        data: { full_name: name, role: 'student' }
      }
    })
    if (error) {
      setIsLoading(false)
      throw new Error(error.message)
    }
    // Create profile row with all fields and log the result
    if (data.user) {
      const { error: insertError } = await supabase.from('profiles').insert({
        id: data.user.id,
        full_name: name,
        email,
        role: 'student',
        institution,
        program,
        year: Number.parseInt(year),
        semester: Number.parseInt(semester),
        qualification,
      })
      console.log('[AuthProvider] Profile insert result:', { insertError, name, institution, program, year, semester, qualification })
    }
    setIsLoading(false)
  }

  const logout = async () => {
    setIsLoading(true)
    await supabase.auth.signOut()
    setUser(null)
    setIsLoading(false)
  }

  const updateProfile = async (data: Partial<User>) => {
    if (user) {
      const updates: any = { ...data }
      // Map 'name' to 'full_name' for the DB
      if (updates.name) {
        updates.full_name = updates.name
        delete updates.name
      }
      await supabase.from('profiles').update(updates).eq('id', user.id)
      // Always re-fetch the latest profile from Supabase after update
      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single()
      if (profile) {
        setUser({
          id: user.id,
          email: user.email!,
          name: profile.full_name || '',
          role: profile.role || 'student',
          institution: profile.institution,
          program: profile.program,
          year: profile.year,
          semester: profile.semester,
          subscriptionStatus: profile.subscriptionStatus || 'none',
          subscriptionPlan: profile.subscriptionPlan,
          subscriptionExpiry: profile.subscriptionExpiry,
          qualification: profile.qualification,
        })
      }
    }
  }

  return (
    <AuthContext.Provider value={{ user, isLoading, login, signup, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
