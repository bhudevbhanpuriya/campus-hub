"use client"

import Image from "next/image"
import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"

const messages = new Map([
  ["unavailable", "Google sign-in is currently unavailable."],
  ["cancelled", "Google sign-in was cancelled."],
  ["expired", "Your Google sign-in expired. Try again."],
  ["failed", "Google sign-in could not be completed. Try again."],
  ["account-exists", "This email already has a CampusHub account. Sign in with your password, then connect Google in your dashboard."],
  ["sign-in-required", "Sign in to CampusHub before connecting Google."],
  ["link-conflict", "Google could not be connected. Choose a Google account with the same email as your CampusHub account and check that it is available to link."],
  ["linked", "Your Google account is connected."],
])

export function GoogleSignIn({
  flow,
  linked = false,
}: {
  flow: "login" | "register" | "link"
  linked?: boolean
}) {
  const [status, setStatus] = useState("")

  useEffect(() => {
    setStatus(new URLSearchParams(window.location.search).get("google") ?? "")
  }, [])

  const message = status === "linked" && !linked ? undefined : messages.get(status)
  if (linked && !message) return null

  return (
    <div className="mt-4 space-y-3">
      {message && (
        <p role="status" className="text-sm text-muted-foreground">{message}</p>
      )}
      {!linked && flow === "link" && (
        <Button asChild variant="outline">
          <a href="/api/auth/google?flow=link">Connect Google account</a>
        </Button>
      )}
      {!linked && flow !== "link" && (
        <div className="flex justify-center">
          <a
            href={`/api/auth/google?flow=${flow}`}
            className="inline-flex rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring hover:opacity-90"
          >
            <Image src="/google-sign-in.png" width={180} height={40} alt="Sign in with Google" />
          </a>
        </div>
      )}
    </div>
  )
}
