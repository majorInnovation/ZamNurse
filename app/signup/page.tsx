"use client"

import type React from "react"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { BookOpen, Loader2, CheckCircle } from "lucide-react"
import { useAuth } from "@/lib/auth-context"
import { INSTITUTIONS, ACADEMIC_YEARS, ACADEMIC_SEMESTERS, QUALIFICATIONS } from "@/lib/constants"
import { NURSING_PROGRAMS } from "@/lib/nursingPrograms"

export default function SignupPage() {
  const router = useRouter()
  const { signup } = useAuth()
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [institution, setInstitution] = useState("")
  const [manualInstitution, setManualInstitution] = useState("")
  const [program, setProgram] = useState("")
  const [year, setYear] = useState("")
  const [semester, setSemester] = useState("")
  const [qualification, setQualification] = useState("")
  const [error, setError] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (password !== confirmPassword) {
      setError("Passwords do not match")
      return
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters")
      return
    }
    
    const finalInstitution = institution === "Other" ? manualInstitution : institution;

    if (!name || !finalInstitution || !program || !year || !semester || !qualification) {
      setError("Please fill in all fields.")
      return
    }

    setIsLoading(true)

    try {
      await signup(email, password, name, finalInstitution, program, year, semester, qualification)
      setIsSubmitted(true)
    } catch {
      setError("Failed to create account. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  if (isSubmitted) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-muted/30 p-4">
        <Card className="w-full max-w-md text-center">
          <CardHeader>
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-green-100">
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
            <CardTitle className="mt-4 text-2xl">Confirm your email</CardTitle>
            <CardDescription>
              We sent a verification link to <span className="font-medium text-foreground">{email}</span>.
              Click the link to complete your registration.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Didn't receive an email? Check your spam folder or try again.
            </p>
          </CardContent>
          <CardFooter>
            <Button asChild className="w-full"><Link href="/login">Back to Login</Link></Button>
          </CardFooter>
        </Card>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-muted/30 p-4">
      <Link href="/" className="mb-8 flex items-center gap-2">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary">
          <BookOpen className="h-6 w-6 text-primary-foreground" />
        </div>
        <span className="text-2xl font-bold">Zam Nurse</span>
      </Link>

      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">Create Your Account</CardTitle>
          <CardDescription>Start your nursing study journey today</CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-4">
            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              <Input
                id="name"
                type="text"
                placeholder="Your full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="institution">Institution</Label>
              <Select
                value={institution}
                onValueChange={setInstitution}
                required
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select your institution" />
                </SelectTrigger>
                <SelectContent>
                  {INSTITUTIONS.map((inst) => <SelectItem key={inst} value={inst}>{inst}</SelectItem>)}
                  <SelectItem value="Other">Other (Please specify)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            {institution === "Other" && (
                <div className="space-y-2">
                    <Label htmlFor="manualInstitution">Please specify your institution</Label>
                    <Input
                        id="manualInstitution"
                        type="text"
                        placeholder="Your institution name"
                        value={manualInstitution}
                        onChange={(e) => setManualInstitution(e.target.value)}
                        required
                    />
                </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="program">Program</Label>
              <Select
                id="program"
                value={program}
                onValueChange={setProgram}
                required
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select your program" />
                </SelectTrigger>
                <SelectContent>
                  {NURSING_PROGRAMS.map((category) => (
                    <SelectGroup key={category.category}>
                      {/* Use a disabled SelectItem as a non-interactive label to prevent hydration errors */}
                      <SelectItem value={category.category} disabled className="font-bold text-muted-foreground">
                        {category.category}
                      </SelectItem>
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
                            <Label htmlFor="qualification">Qualification</Label>
                            <Select
                              id="qualification"
                              value={qualification}
                              onValueChange={setQualification}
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
              <div className="space-y-2">
                <Label htmlFor="year">Year</Label>
                <Select
                  id="year"
                  value={year}
                  onValueChange={setYear}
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
                  value={semester}
                  onValueChange={setSemester}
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
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="At least 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirm Password</Label>
              <Input
                id="confirmPassword"
                type="password"
                placeholder="Confirm your password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </div>
          </CardContent>
          <CardFooter className="flex flex-col gap-4">
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Create Account
            </Button>
            <p className="text-center text-sm text-muted-foreground">
              Already have an account?{" "}
              <Link href="/login" className="font-medium text-primary hover:underline">
                Sign In
              </Link>
            </p>
          </CardFooter>
        </form>
      </Card>
    </div>
  )
}
