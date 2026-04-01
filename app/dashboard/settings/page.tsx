"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"

export default function SettingsPage() {
  const { logout } = useAuth()
  const router = useRouter()

  const handleLogout = () => {
    logout()
    router.push("/")
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold md:text-3xl">Settings</h1>
        <p className="text-muted-foreground">Manage your app preferences</p>
      </div>

      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Notifications</CardTitle>
            <CardDescription>Configure how you receive notifications</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="new-materials" className="flex flex-col gap-1">
                <span>New Materials</span>
                <span className="font-normal text-muted-foreground">
                  Get notified when new materials match your profile
                </span>
              </Label>
              <Switch id="new-materials" defaultChecked />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="subscription" className="flex flex-col gap-1">
                <span>Subscription Reminders</span>
                <span className="font-normal text-muted-foreground">
                  Receive reminders before your subscription expires
                </span>
              </Label>
              <Switch id="subscription" defaultChecked />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Downloads</CardTitle>
            <CardDescription>Manage your download preferences</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="wifi-only" className="flex flex-col gap-1">
                <span>WiFi Only</span>
                <span className="font-normal text-muted-foreground">
                  Only download materials when connected to WiFi
                </span>
              </Label>
              <Switch id="wifi-only" />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="auto-download" className="flex flex-col gap-1">
                <span>Auto-download Recommendations</span>
                <span className="font-normal text-muted-foreground">Automatically download recommended materials</span>
              </Label>
              <Switch id="auto-download" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Account Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button variant="outline" onClick={handleLogout}>
              Sign Out
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
