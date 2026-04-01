"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"

export default function AdminSettingsPage() {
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
        <p className="text-muted-foreground">Platform configuration and preferences</p>
      </div>

      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Subscription Pricing</CardTitle>
            <CardDescription>Configure subscription plan prices</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="monthly-price">Monthly (ZMW)</Label>
                <Input id="monthly-price" type="number" defaultValue="50" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="quarterly-price">Quarterly (ZMW)</Label>
                <Input id="quarterly-price" type="number" defaultValue="120" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="yearly-price">Yearly (ZMW)</Label>
                <Input id="yearly-price" type="number" defaultValue="400" />
              </div>
            </div>
            <Button>Save Prices</Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Platform Settings</CardTitle>
            <CardDescription>General platform configuration</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="new-registrations" className="flex flex-col gap-1">
                <span>Allow New Registrations</span>
                <span className="font-normal text-muted-foreground">Enable or disable new user sign-ups</span>
              </Label>
              <Switch id="new-registrations" defaultChecked />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="seller-registrations" className="flex flex-col gap-1">
                <span>Allow Seller Applications</span>
                <span className="font-normal text-muted-foreground">Enable or disable new seller applications</span>
              </Label>
              <Switch id="seller-registrations" defaultChecked />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="maintenance-mode" className="flex flex-col gap-1">
                <span>Maintenance Mode</span>
                <span className="font-normal text-muted-foreground">Put the platform in maintenance mode</span>
              </Label>
              <Switch id="maintenance-mode" />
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
