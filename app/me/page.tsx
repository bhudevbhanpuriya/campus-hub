"use client"

import { useEffect, useState } from "react"
import { useAuth } from "@/components/auth-provider"
import { GoogleSignIn } from "@/components/google-sign-in"
import { EventCard } from "@/components/event-card"
import { ClubCard } from "@/components/club-card"

interface Event {
  id: string
  title: string
  description: string
  club: {
    id: string
    name: string
    avatar: string
  }
  date: string
  time: string
  venue: string
  status: "UPCOMING" | "TODAY" | "PAST"
  image: string
  attendeeCount: number
  interestedCount: number
  rsvpStatus?: string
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

export default function DashboardPage() {
  const [activity, setActivity] = useState<{ userId: string; events: Event[]; clubs: Club[] } | null>(null)
  const { user, loading: sessionLoading } = useAuth()
  const userId = user?.id

  useEffect(() => {
    if (!userId) return

    const controller = new AbortController()
    const options = { signal: controller.signal }
    async function fetchUserData(userId: string) {
      try {
        const [eventsRes, clubsRes] = await Promise.all([
          fetch(`/api/users/${userId}/events`, options),
          fetch(`/api/users/${userId}/clubs`, options),
        ])
        const [eventsData, clubsData] = await Promise.all([
          eventsRes.ok ? eventsRes.json() : null,
          clubsRes.ok ? clubsRes.json() : null,
        ])
        if (!controller.signal.aborted) {
          setActivity({ userId, events: eventsData?.data ?? [], clubs: clubsData?.data ?? [] })
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          console.error("Error fetching user data:", error)
          setActivity({ userId, events: [], clubs: [] })
        }
      }
    }

    void fetchUserData(userId)
    return () => controller.abort()
  }, [userId])

  if (sessionLoading || (user && activity?.userId !== user.id)) {
    return (
      <div className="min-h-screen pt-24 pb-16">
        <div className="mx-auto max-w-7xl px-6">
          <div className="flex items-center justify-center py-24">
            <div className="text-center">
              <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-current border-r-transparent"></div>
              <p className="mt-4 text-sm text-muted-foreground">Loading your dashboard...</p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="min-h-screen pt-24 pb-16">
        <div className="mx-auto max-w-7xl px-6">
          <div className="flex items-center justify-center py-24">
            <div className="text-center">
              <h2 className="text-2xl font-bold">Please log in</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                You need to be logged in to view your dashboard.
              </p>
              <a
                href="/auth/login"
                className="mt-4 inline-block rounded-full bg-primary px-6 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
              >
                Log In
              </a>
            </div>
          </div>
        </div>
      </div>
    )
  }

  const { events, clubs } = activity ?? { events: [], clubs: [] }
  const goingCount = events.filter((event) => event.rsvpStatus === "GOING").length

  return (
    <div className="min-h-screen pt-24 pb-16">
      <div className="mx-auto max-w-7xl px-6">
        <div className="flex items-center gap-4">
          <img
            src="https://api.dicebear.com/9.x/avataaars/svg?seed=User"
            alt="Your avatar"
            className="h-14 w-14 rounded-full border border-border"
          />
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">
              Your Dashboard
            </h1>
            <p className="text-sm text-muted-foreground">
              Events, clubs, and activity at a glance.
            </p>
          </div>
        </div>

        <GoogleSignIn flow="link" linked={user.googleLinked} />

        <div className="mt-12 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-border bg-card p-5">
            <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
              My Events
            </p>
            <p className="mt-2 font-serif text-3xl font-bold text-foreground">
              {events.length}
            </p>
          </div>
          <div className="rounded-xl border border-border bg-card p-5">
            <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
              My Clubs
            </p>
            <p className="mt-2 font-serif text-3xl font-bold text-foreground">
              {clubs.length}
            </p>
          </div>
          <div className="rounded-xl border border-border bg-card p-5">
            <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
              Going To
            </p>
            <p className="mt-2 font-serif text-3xl font-bold text-foreground">
              {goingCount}
            </p>
          </div>
        </div>

        <section className="mt-16">
          <h2 className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
            Your Events
          </h2>
          <div className="mt-6 space-y-4">
            {events.length > 0 ? (
              events.map((event) => (
                <EventCard
                  key={event.id}
                  event={event}
                  rsvpStatus={(event.rsvpStatus as "GOING" | "INTERESTED" | "NOT_GOING") || null}
                />
              ))
            ) : (
              <p className="py-12 text-center text-sm text-muted-foreground">
                {"You haven't RSVP'd to any events yet."}
              </p>
            )}
          </div>
        </section>

        <section className="mt-16">
          <h2 className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
            Your Clubs
          </h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {clubs.length > 0 ? (
              clubs.map((club) => (
                <ClubCard key={club.id} club={club} isMember />
              ))
            ) : (
              <p className="col-span-full py-12 text-center text-sm text-muted-foreground">
                {"You haven't joined any clubs yet."}
              </p>
            )}
          </div>
        </section>
      </div>
    </div>
  )
}
