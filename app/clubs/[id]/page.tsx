"use client"

import { useState, useEffect, useCallback } from "react"
import Image from "next/image"
import Link from "next/link"
import { EventCard } from "@/components/event-card"
import { ThreadedComments } from "@/components/threaded-comments"
import { AISummaryPanel } from "@/components/ai-summary"
import type { Event as EventType } from "@/lib/types"
import type { Comment, AISummary } from "@/lib/types"
import { cn } from "@/lib/utils"

type Tab = "events" | "about" | "discussions"
type Props = {
  params: { id: string }
}

interface Club {
  id: string
  name: string
  description: string
  memberCount: number
  image: string
  avatar: string
  category: string
}

const placeholderAISummary: AISummary = {
  summary: "Club discussions and insights will appear here once the AI summary feature is available.",
  sentiment: "neutral",
  topTopics: [],
  keyInsights: [],
}

export default function ClubDetailPage({ params }: Props) {
  const { id } = params
  const [club, setClub] = useState<Club | null>(null)
  const [clubEvents, setClubEvents] = useState<EventType[]>([])
  const [userRsvps, setUserRsvps] = useState<Record<string, "GOING" | "INTERESTED" | "NOT_GOING">>({})
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<Tab>("events")
  const [isMember, setIsMember] = useState(false)
  const [joinLoading, setJoinLoading] = useState(false)
  const [clubComments, setClubComments] = useState<Comment[]>([])

  const fetchClub = useCallback(async () => {
    try {
      const response = await fetch(`/api/clubs/${id}`)
      const data = await response.json()
      if (data.success) {
        setClub(data.data)
      }
    } catch (error) {
      console.error("Failed to fetch club:", error)
    } finally {
      setLoading(false)
    }
  }, [id])

  const fetchClubEvents = useCallback(async () => {
    try {
      const res = await fetch(`/api/events?clubId=${id}&includePast=true`)
      if (res.ok) {
        const json = await res.json()
        setClubEvents(json.data || [])
      }
    } catch (error) {
      console.error("Failed to fetch club events:", error)
    }
  }, [id])

  const fetchClubComments = useCallback(async () => {
    try {
      const response = await fetch(`/api/clubs/${id}/comments`)
      const data = await response.json()
      if (data.success) {
        setClubComments(data.data || [])
        return data.data || []
      }
    } catch (error) {
      console.error("Failed to fetch club comments:", error)
    }
    setClubComments([])
    return []
  }, [id])

  const fetchUserMembership = useCallback(async (uid: string) => {
    try {
      const res = await fetch(`/api/users/${uid}/clubs`)
      if (res.ok) {
        const json = await res.json()
        const clubs = json.data || []
        setIsMember(clubs.some((c: Club) => c.id === id))
      }
    } catch (error) {
      console.error("Failed to fetch user clubs:", error)
    }
  }, [id])

  const fetchUserRsvps = useCallback(async (uid: string, eventIds: string[]) => {
    if (eventIds.length === 0) return
    const results = await Promise.all(
      eventIds.map((eventId) =>
        fetch(`/api/events/${eventId}/rsvp?userId=${uid}`).then((r) => r.json())
      )
    )
    const map: Record<string, "GOING" | "INTERESTED" | "NOT_GOING"> = {}
    results.forEach((res, i) => {
      if (res.data?.status) {
        map[eventIds[i]] = res.data.status
      }
    })
    setUserRsvps(map)
  }, [])

  useEffect(() => {
    fetchClub()
  }, [fetchClub])

  useEffect(() => {
    if (club) {
      fetchClubEvents()
      fetchClubComments()
    }
  }, [club, fetchClubEvents, fetchClubComments])

  useEffect(() => {
    const uid = typeof window !== "undefined" ? localStorage.getItem("userId") : null
    if (uid && club) {
      fetchUserMembership(uid)
    }
  }, [club, fetchUserMembership])

  useEffect(() => {
    const uid = typeof window !== "undefined" ? localStorage.getItem("userId") : null
    if (uid && clubEvents.length > 0) {
      fetchUserRsvps(uid, clubEvents.map((e) => e.id))
    }
  }, [clubEvents, fetchUserRsvps])

  const handleJoinLeave = async () => {
    const uid = typeof window !== "undefined" ? localStorage.getItem("userId") : null
    if (!uid) {
      window.location.href = "/auth/login"
      return
    }

    setJoinLoading(true)
    try {
      const endpoint = isMember
        ? `/api/clubs/${id}/leave`
        : `/api/clubs/${id}/join`
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: uid }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Failed to update membership")
      setIsMember(!isMember)
    } catch (error) {
      console.error("Join/Leave failed:", error)
    } finally {
      setJoinLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen pt-24">
        <div className="flex items-center justify-center py-24">
          <div className="text-center">
            <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-current border-r-transparent"></div>
            <p className="mt-4 text-sm text-muted-foreground">Loading club...</p>
          </div>
        </div>
      </div>
    )
  }

  if (!club) {
    return (
      <div className="min-h-screen pt-24">
        <div className="flex items-center justify-center py-24">
          <div className="text-center">
            <h2 className="text-2xl font-bold">Club not found</h2>
            <Link href="/clubs" className="mt-4 inline-block text-primary hover:underline">
              Back to clubs
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const tabs: { key: Tab; label: string; count?: number }[] = [
    { key: "events", label: "Events", count: clubEvents.length },
    { key: "about", label: "About" },
    { key: "discussions", label: "Discussions" },
  ]

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <div className="relative h-[50vh] min-h-[400px] overflow-hidden">
        <Image
          src={club.image || "/placeholder.svg"}
          alt={club.name}
          fill
          className="object-cover"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-background/30" />

        <div className="absolute bottom-0 left-0 right-0 p-6 md:p-16">
          <div className="mx-auto max-w-5xl">
            <Link
              href="/clubs"
              className="mb-6 inline-flex items-center gap-2 text-sm text-foreground/60 transition-colors hover:text-foreground"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
              </svg>
              Back to Clubs
            </Link>

            <div className="flex items-start gap-5">
              <img
                src={club.avatar || "/placeholder.svg"}
                alt={club.name}
                className="h-16 w-16 rounded-2xl border-2 border-background md:h-20 md:w-20"
              />
              <div className="flex-1">
                <div className="flex items-center gap-3">
                  <span className="rounded-full bg-foreground/10 px-3 py-1 text-xs font-medium uppercase tracking-wider text-foreground/70 backdrop-blur-sm">
                    {club.category}
                  </span>
                </div>
                <h1 className="mt-2 font-serif text-3xl font-bold tracking-tight text-foreground md:text-5xl">
                  {club.name}
                </h1>
                <div className="mt-3 flex items-center gap-4">
                  <span className="text-sm text-muted-foreground">
                    {club.memberCount} members
                  </span>
                  <div className="flex -space-x-1.5">
                    {["Alex", "Bella", "Chris", "Dana"].map((name) => (
                      <img
                        key={name}
                        src={`https://api.dicebear.com/9.x/avataaars/svg?seed=${name}`}
                        alt={name}
                        className="h-6 w-6 rounded-full border-2 border-background"
                      />
                    ))}
                    <span className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-background bg-secondary text-[9px] font-medium text-muted-foreground">
                      +{Math.max(0, club.memberCount - 4)}
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleJoinLeave}
                disabled={joinLoading}
                className={cn(
                  "flex-shrink-0 rounded-full px-6 py-2.5 text-sm font-semibold transition-all",
                  isMember
                    ? "border border-border bg-secondary text-foreground hover:border-destructive/50 hover:text-destructive"
                    : "bg-primary text-primary-foreground hover:bg-primary/90"
                )}
              >
                {joinLoading ? "..." : isMember ? "Leave Club" : "Join Club"}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-border/50">
        <div className="mx-auto max-w-5xl px-6">
          <div className="flex items-center gap-1">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={cn(
                  "relative px-4 py-4 text-sm font-medium transition-colors",
                  activeTab === tab.key
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <span className="flex items-center gap-2">
                  {tab.label}
                  {tab.count !== undefined && (
                    <span className="rounded-full bg-secondary px-2 py-0.5 text-xs text-muted-foreground">
                      {tab.count}
                    </span>
                  )}
                </span>
                {activeTab === tab.key && (
                  <span className="absolute bottom-0 left-0 right-0 h-px bg-primary" />
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Tab Content */}
      <div className="mx-auto max-w-5xl px-6 py-12">
        {activeTab === "events" && (
          <div className="space-y-4">
            {clubEvents.length > 0 ? (
              clubEvents.map((event, i) => (
                <div
                  key={event.id}
                  className="animate-slide-up"
                  style={{ animationDelay: `${i * 100}ms`, opacity: 0 }}
                >
                  <EventCard
                    event={event}
                    rsvpStatus={userRsvps[event.id] ?? null}
                  />
                </div>
              ))
            ) : (
              <div className="flex flex-col items-center justify-center py-24 text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-secondary">
                  <svg className="h-8 w-8 text-muted-foreground" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
                  </svg>
                </div>
                <h3 className="mt-4 text-lg font-semibold text-foreground">
                  No events yet
                </h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  This club hasn&apos;t organized any events.
                </p>
              </div>
            )}
          </div>
        )}

        {activeTab === "about" && (
          <div className="max-w-2xl space-y-8 animate-fade-in">
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                About
              </h2>
              <p className="mt-4 text-base leading-relaxed text-foreground/85">
                {club.description}
              </p>
            </div>
            <div className="rounded-xl border border-border bg-card p-6">
              <h3 className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
                Quick Stats
              </h3>
              <div className="mt-4 grid grid-cols-3 gap-6">
                <div>
                  <p className="font-serif text-2xl font-bold text-foreground">
                    {club.memberCount}
                  </p>
                  <p className="text-xs text-muted-foreground">Members</p>
                </div>
                <div>
                  <p className="font-serif text-2xl font-bold text-foreground">
                    {clubEvents.length}
                  </p>
                  <p className="text-xs text-muted-foreground">Events</p>
                </div>
                <div>
                  <p className="font-serif text-2xl font-bold text-foreground">
                    {club.category}
                  </p>
                  <p className="text-xs text-muted-foreground">Category</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "discussions" && (
          <div className="space-y-8 animate-fade-in">
            <AISummaryPanel summary={placeholderAISummary} />
            <ThreadedComments
              comments={clubComments}
              title="Club Discussion"
              entityType="clubs"
              entityId={id}
              onRefresh={fetchClubComments}
            />
          </div>
        )}
      </div>
    </div>
  )
}
