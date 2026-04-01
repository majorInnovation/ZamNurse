"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { BarChart3, Download, TrendingUp, Users } from "lucide-react"

export default function AdminAnalyticsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold md:text-3xl">Analytics</h1>
        <p className="text-muted-foreground">Platform performance and insights</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <Users className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">156</p>
                <p className="text-xs text-muted-foreground">Total Users</p>
              </div>
            </div>
            <p className="mt-2 text-xs text-green-600">+12% from last month</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <Download className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">5,832</p>
                <p className="text-xs text-muted-foreground">Total Downloads</p>
              </div>
            </div>
            <p className="mt-2 text-xs text-green-600">+23% from last month</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <TrendingUp className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">89</p>
                <p className="text-xs text-muted-foreground">Active Subscribers</p>
              </div>
            </div>
            <p className="mt-2 text-xs text-green-600">+8% from last month</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <BarChart3 className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">12,500</p>
                <p className="text-xs text-muted-foreground">Revenue (ZMW)</p>
              </div>
            </div>
            <p className="mt-2 text-xs text-green-600">+15% from last month</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Downloads by Category</CardTitle>
            <CardDescription>Material downloads breakdown</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <div className="mb-1 flex justify-between text-sm">
                  <span>Books</span>
                  <span className="font-medium">2,450</span>
                </div>
                <div className="h-2 rounded-full bg-muted">
                  <div className="h-2 w-[42%] rounded-full bg-primary" />
                </div>
              </div>
              <div>
                <div className="mb-1 flex justify-between text-sm">
                  <span>Past Papers</span>
                  <span className="font-medium">2,100</span>
                </div>
                <div className="h-2 rounded-full bg-muted">
                  <div className="h-2 w-[36%] rounded-full bg-primary" />
                </div>
              </div>
              <div>
                <div className="mb-1 flex justify-between text-sm">
                  <span>Notes</span>
                  <span className="font-medium">1,282</span>
                </div>
                <div className="h-2 rounded-full bg-muted">
                  <div className="h-2 w-[22%] rounded-full bg-primary" />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Top Institutions</CardTitle>
            <CardDescription>By number of active students</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm">Lusaka School of Nursing</span>
                <span className="font-medium">42 students</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Ndola School of Nursing</span>
                <span className="font-medium">28 students</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Kitwe School of Nursing</span>
                <span className="font-medium">24 students</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">UTH School of Nursing</span>
                <span className="font-medium">19 students</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Livingstone School of Nursing</span>
                <span className="font-medium">15 students</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Subscription Distribution</CardTitle>
          <CardDescription>Active subscribers by plan type</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-lg border p-4 text-center">
              <p className="text-3xl font-bold">23</p>
              <p className="text-sm text-muted-foreground">Monthly</p>
              <p className="mt-1 text-xs text-muted-foreground">26% of subscribers</p>
            </div>
            <div className="rounded-lg border border-primary bg-primary/5 p-4 text-center">
              <p className="text-3xl font-bold">48</p>
              <p className="text-sm text-muted-foreground">Quarterly</p>
              <p className="mt-1 text-xs text-muted-foreground">54% of subscribers</p>
            </div>
            <div className="rounded-lg border p-4 text-center">
              <p className="text-3xl font-bold">18</p>
              <p className="text-sm text-muted-foreground">Yearly</p>
              <p className="mt-1 text-xs text-muted-foreground">20% of subscribers</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
