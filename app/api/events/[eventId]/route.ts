import { eventController } from "@/server/events/event.controller";
import { NextRequest } from "next/server";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ eventId: string }> }
) {
  const { eventId } = await params;
  return eventController.getEvent(_req, eventId);
}
