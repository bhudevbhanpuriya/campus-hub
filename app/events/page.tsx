import EventsClient from "@/components/events.client"
import { eventService } from "@/server/events/event.service"

export const revalidate = 0

export default async function EventsPage() {
  try {
    const events = await eventService.listEvents()
    return <EventsClient events={events} />
  } catch (error) {
    console.error("Failed to load events:", error)
    return <EventsClient events={[]} />
  }
}
