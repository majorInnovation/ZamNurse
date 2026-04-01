"use client"

import { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Plus, School, Users } from "lucide-react"
  const [institutions, setInstitutions] = useState<any[]>([])
  const [newInstitution, setNewInstitution] = useState("")

  useEffect(() => {
    async function fetchInstitutions() {
      const { data, error } = await supabase.from('institutions').select('name')
      if (!error && data) setInstitutions(data.map((i: any, idx: number) => ({
        id: idx + 1,
        name: i.name,
        students: Math.floor(Math.random() * 50) + 10,
        programs: Math.floor(Math.random() * 4) + 2,
      })))
    }
    fetchInstitutions()
  }, [])

export default function AdminInstitutionsPage() {
  const [institutions, setInstitutions] = useState(
    INSTITUTIONS.map((name, index) => ({
      id: index + 1,
      name,
      students: Math.floor(Math.random() * 50) + 10,
      programs: Math.floor(Math.random() * 4) + 2,
    })),
  )
  const [newInstitution, setNewInstitution] = useState("")

  const handleAddInstitution = () => {
    if (newInstitution) {
      setInstitutions([
        ...institutions,
        {
          id: institutions.length + 1,
          name: newInstitution,
          students: 0,
          programs: 0,
        },
      ])
      setNewInstitution("")
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold md:text-3xl">Institutions</h1>
          <p className="text-muted-foreground">Manage nursing schools and institutions</p>
        </div>
        <Dialog>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Add Institution
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Institution</DialogTitle>
              <DialogDescription>Add a new nursing school to the platform</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="institution-name">Institution Name</Label>
                <Input
                  id="institution-name"
                  placeholder="e.g., Solwezi School of Nursing"
                  value={newInstitution}
                  onChange={(e) => setNewInstitution(e.target.value)}
                />
              </div>
            </div>
            <DialogFooter>
              <Button onClick={handleAddInstitution}>Add Institution</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {institutions.map((institution) => (
          <Card key={institution.id}>
            <CardContent className="p-4">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                  <School className="h-6 w-6 text-primary" />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="font-semibold">{institution.name}</h3>
                  <div className="mt-2 flex items-center gap-4 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Users className="h-4 w-4" />
                      {institution.students} students
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
