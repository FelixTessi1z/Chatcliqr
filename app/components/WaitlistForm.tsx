"use client"
import { useState } from "react"

export default function WaitlistForm() {
  const [email, setEmail] = useState("")
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setMessage("")

    const res = await fetch("/api/waitlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    })

    const data = await res.json()
    if (data.success) {
      setMessage("🎉 You’re on the waitlist!")
      setEmail("")
    } else {
      setMessage("❌ " + (data.error || "Something went wrong."))
    }

    setLoading(false)
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="your@email.com"
        required
        className="flex-1 p-3 rounded-lg border border-border bg-card focus:ring-2 focus:ring-primary"
      />
      <button
        type="submit"
        disabled={loading}
        className="btn-click bg-primary text-white px-5 py-3 rounded-lg font-semibold hover:opacity-90"
      >
        {loading ? "Joining..." : "Join Waitlist 🚀"}
      </button>
      {message && <p className="text-sm text-muted-foreground mt-2">{message}</p>}
    </form>
  )
}
