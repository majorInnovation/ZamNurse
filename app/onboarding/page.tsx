"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select"
import { BookOpen, Loader2 } from "lucide-react"
import { useAuth } from "@/lib/auth-context"
import { INSTITUTIONS, ACADEMIC_YEARS, ACADEMIC_SEMESTERS, QUALIFICATIONS } from "@/lib/constants"
import { NURSING_PROGRAMS } from "@/lib/nursingPrograms"

export default function OnboardingPage() {
  const router = useRouter()
  const { user, updateProfile } = useAuth()
  const [formData, setFormData] = useState({
    name: user?.name || "",
    institution: user?.institution || "",
    program: user?.program || "",
    year: user?.year?.toString() || "",
    semester: user?.semester?.toString() || "",
    qualification: user?.qualification || "",
  })
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")


  useEffect(() => {
    if (!user) {
      router.push("/login")
      return
    }
    if (
      user.name &&
      user.institution &&
      user.program &&
      user.year &&
      user.semester &&
      user.qualification
    ) {
      router.replace("/dashboard")
    }
  }, [user, router])

  if (!user) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    if (!formData.name || !formData.institution || !formData.program || !formData.year || !formData.semester || !formData.qualification) {
      setError("Please fill in all fields.")
      return
    }
    setIsLoading(true)
    await updateProfile({
      name: formData.name,
      institution: formData.institution,
      program: formData.program,
      year: Number.parseInt(formData.year),
      semester: Number.parseInt(formData.semester),
      qualification: formData.qualification,
    })
    setIsLoading(false)
    router.replace("/dashboard")
  }

  if (!user) {
    router.push("/login")
    return null
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-muted/30 p-4">
      <div className="mb-8 flex items-center gap-2">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary">
          <BookOpen className="h-6 w-6 text-primary-foreground" />
        </div>
        <span className="text-2xl font-bold">Zam Nurse</span>
      </div>

      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">Set Up Your Profile</CardTitle>
          <CardDescription>Tell us about your studies so we can personalize your content</CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-4">

            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="institution">Institution</Label>
              <Select
                id="institution"
                value={formData.institution}
                onValueChange={(value) => setFormData({ ...formData, institution: value })}
                required
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select your institution" />
                </SelectTrigger>
                <SelectContent>
                  {INSTITUTIONS.map((inst) => <SelectItem key={inst} value={inst}>{inst}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="program">Program</Label>
              <Select
                id="program"
                value={formData.program}
                onValueChange={(value) => setFormData({ ...formData, program: value })}
                required
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select your program" />
                </SelectTrigger>
                <SelectContent>
                  {NURSING_PROGRAMS.map((category) => (
                    <SelectGroup key={category.category}>
                      <SelectLabel>{category.category}</SelectLabel>
                      {category.programs.map((prog) => (
                        <SelectItem key={prog.value} value={prog.value}>
                          {prog.label}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="year">Year</Label>
                <Select
                  id="year"
                  value={formData.year}
                  onValueChange={(value) => setFormData({ ...formData, year: value })}
                  required
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select year" />
                  </SelectTrigger>
                  <SelectContent>
                    {ACADEMIC_YEARS.map((year) => <SelectItem key={year.value} value={year.value}>{year.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="semester">Semester</Label>
                <Select
                  id="semester"
                  value={formData.semester}
                  onValueChange={(value) => setFormData({ ...formData, semester: value })}
                  required
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select semester" />
                  </SelectTrigger>
                  <SelectContent>
                    {ACADEMIC_SEMESTERS.map((semester) => <SelectItem key={semester.value} value={semester.value}>{semester.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="qualification">Qualification</Label>
              <Select
                id="qualification"
                value={formData.qualification}
                onValueChange={(value) => setFormData({ ...formData, qualification: value })}
                required
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select qualification" />
                </SelectTrigger>
                <SelectContent>
                  {QUALIFICATIONS.map((qual) => <SelectItem key={qual} value={qual}>{qual}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? "Saving..." : "Save and Continue"}
            </Button>
          </CardContent>
        </form>
      </Card>
    </div>
  )
}
