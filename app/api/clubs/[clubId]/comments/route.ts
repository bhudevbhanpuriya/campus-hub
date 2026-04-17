import { clubCommentsController } from "@/server/clubs/club-comments.controller";
import { NextRequest } from "next/server";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ clubId: string }> }
) {
  const { clubId } = await params;
  return clubCommentsController.listComments(clubId);
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ clubId: string }> }
) {
  const { clubId } = await params;
  return clubCommentsController.addComment(req, clubId);
}
