import EventsClient from "@/components/events.client"

export const revalidate = 0; // Disable caching for this page

export default async function EventsPage() {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"
  const res = await fetch(`${baseUrl}/api/events`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
    cache: "no-store", // Don't cache the response
  })

  if (!res.ok) {
    console.error("Failed to fetch events:", res.status, res.statusText);
    return <EventsClient events={[]} />
  }

  const response = await res.json();
  const events = response.data || [];

  console.log("Events page loaded with", events.length, "events");

  return <EventsClient events={events} />
}