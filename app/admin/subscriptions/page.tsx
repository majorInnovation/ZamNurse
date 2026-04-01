"use client"


import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabase"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"

export default function AdminSubscriptionsPage() {
  const [subscriptions, setSubscriptions] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchSubscriptions = async () => {
      setLoading(true)
      const { data, error } = await supabase
        .from('subscriptions')
        .select('*')
        .order('requested_at', { ascending: false })
      if (!error && data) {
        setSubscriptions(data)
      }
      setLoading(false)
    }
    fetchSubscriptions()
  }, [])

  const [deletingId, setDeletingId] = useState<number | null>(null)
  const handleApprove = async (id: number) => {
    // Find subscription
    const sub = subscriptions.find(s => s.id === id)
    if (!sub) return
    // Debug log user_id
    console.log('[Admin] Approving subscription for user_id:', sub.user_id)
    // Update subscription status
    await supabase.from('subscriptions').update({ status: 'active', approved_at: new Date().toISOString() }).eq('id', id)
    // Update user profile
    let expiryDate = new Date()
    if (sub.plan === "monthly") expiryDate.setMonth(expiryDate.getMonth() + 1)
    if (sub.plan === "quarterly") expiryDate.setMonth(expiryDate.getMonth() + 3)
    if (sub.plan === "yearly") expiryDate.setFullYear(expiryDate.getFullYear() + 1)
    
    // Detailed logging for debugging
    const updatePayload = {
      subscriptionstatus: "active",
      subscriptionplan: sub.plan,
      subscriptionexpiry: expiryDate.toISOString().split('T')[0], // YYYY-MM-DD format
    };
    console.log('[Admin] Update payload:', JSON.stringify(updatePayload));
    console.log('[Admin] Target user_id:', sub.user_id);
    console.log('[Admin] Plan from subscription:', sub.plan);
    console.log('[Admin] Expiry date calculated:', expiryDate.toString());
    
    // Update user profile using correct column names (no underscores)
    const response = await supabase
      .from('profiles')
      .update(updatePayload)
      .eq('id', sub.user_id);
    
    console.log('[Admin] Profile update status:', response.status);
    console.log('[Admin] Profile update data:', JSON.stringify(response.data));
    console.log('[Admin] Profile update error:', JSON.stringify(response.error));
    
    if (response.error) {
      console.error('[Admin] Full error object:', response.error);
    }
    setSubscriptions(subscriptions.map(s => s.id === id ? { ...s, status: 'active' } : s))
  }

  const handleDeleteReceipt = async (id: number, receiptUrl: string) => {
    setDeletingId(id)
    // Extract file path from public URL
    const urlParts = receiptUrl.split("/receipts/")
    if (urlParts.length < 2) {
      setDeletingId(null)
      return
    }
    const filePath = decodeURIComponent(urlParts[1])
    await supabase.storage.from('receipts').remove([filePath])
    // Optionally, update subscription row to remove receipt_url
    await supabase.from('subscriptions').update({ receipt_url: null }).eq('id', id)
    setDeletingId(null)
    setSubscriptions(subscriptions.map(s => s.id === id ? { ...s, receipt_url: null } : s))
  }

  const [rejectingId, setRejectingId] = useState<number | null>(null);
  const [adminComment, setAdminComment] = useState("");
  const handleReject = async (id: number) => {
    if (!adminComment) return;
    await supabase.from('subscriptions').update({ status: 'rejected', rejected_at: new Date().toISOString(), admin_comment: adminComment }).eq('id', id);
    setSubscriptions(subscriptions.map(s => s.id === id ? { ...s, status: 'rejected', admin_comment: adminComment } : s));
    setRejectingId(null);
    setAdminComment("");
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold md:text-3xl">Subscription Requests</h1>
      <div className="space-y-4">
        {loading ? (
          <div className="py-12 text-center">Loading...</div>
        ) : subscriptions.length === 0 ? (
          <div className="py-12 text-center text-muted-foreground">
            <p>No subscription requests found</p>
          </div>
        ) : (
          subscriptions.map((sub) => (
            <Card key={sub.id}>
              <CardHeader>
                <CardTitle>{sub.user_name || sub.user_email}</CardTitle>
                <Badge variant={sub.status === 'pending' ? 'secondary' : sub.status === 'active' ? 'default' : 'destructive'}>
                  {sub.status.charAt(0).toUpperCase() + sub.status.slice(1)}
                </Badge>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-sm text-muted-foreground">Requested At</p>
                  <p className="font-medium">{new Date(sub.requested_at).toLocaleDateString()}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Payment Proof</p>
                  {sub.receipt_url ? (
                    <div>
                      <img src={sub.receipt_url} alt="Payment Proof" className="max-w-xs rounded border mb-2" />
                      {sub.status === 'active' && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDeleteReceipt(sub.id, sub.receipt_url)}
                          disabled={deletingId === sub.id}
                        >
                          {deletingId === sub.id ? "Deleting..." : "Delete Receipt"}
                        </Button>
                      )}
                    </div>
                  ) : (
                    <span className="text-muted-foreground">No receipt uploaded</span>
                  )}
                </div>
                {sub.status === 'pending' && (
                  <div className="flex gap-2 items-center">
                    <Button onClick={() => handleApprove(sub.id)} size="sm">Approve</Button>
                    {rejectingId === sub.id ? (
                      <>
                        <Input
                          placeholder="Admin comment (required)"
                          value={adminComment}
                          onChange={e => setAdminComment(e.target.value)}
                          className="w-48"
                        />
                        <Button variant="destructive" size="sm" onClick={() => handleReject(sub.id)} disabled={!adminComment}>Confirm Reject</Button>
                        <Button variant="outline" size="sm" onClick={() => { setRejectingId(null); setAdminComment(""); }}>Cancel</Button>
                      </>
                    ) : (
                      <Button variant="destructive" onClick={() => setRejectingId(sub.id)} size="sm">Reject</Button>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}
