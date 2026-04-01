"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { BookOpen, FileText, GraduationCap } from "lucide-react"

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-primary/5 via-background to-background py-20 md:py-32">
      <div className="container mx-auto px-4">
        <div className="flex flex-col items-center text-center">
          <div className="mb-6 flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 text-sm font-medium text-primary">
            <GraduationCap className="h-4 w-4" />
            <span>For Zambian Nursing Students</span>
          </div>

          <h1 className="mb-6 max-w-4xl text-balance text-4xl font-bold tracking-tight md:text-6xl">
            Your Complete Nursing Study Companion
          </h1>

          <p className="mb-8 max-w-2xl text-pretty text-lg text-muted-foreground md:text-xl">
            Access nursing books, past papers, and notes tailored to your institution, program, year, and semester.
            Study smarter, not harder.
          </p>

          <div className="flex flex-col gap-4 sm:flex-row">
            <Button asChild size="lg" className="px-8">
              <Link href="/signup">Start Learning Today</Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="px-8 bg-transparent">
              <Link href="/login">Sign In</Link>
            </Button>
          </div>

          <div className="mt-16 grid grid-cols-1 gap-8 sm:grid-cols-3">
            <div className="flex flex-col items-center gap-3">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
                <BookOpen className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold">Nursing Books</h3>
              <p className="text-sm text-muted-foreground">Core textbooks and reference materials</p>
            </div>
            <div className="flex flex-col items-center gap-3">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
                <FileText className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold">Past Papers</h3>
              <p className="text-sm text-muted-foreground">Exam papers with model answers</p>
            </div>
            <div className="flex flex-col items-center gap-3">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
                <GraduationCap className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold">Study Notes</h3>
              <p className="text-sm text-muted-foreground">Lecture notes from top educators</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
