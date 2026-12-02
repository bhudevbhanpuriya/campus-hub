import { clubController } from "@/server/clubs/club.controller";
import { NextRequest } from "next/server";

type Params = {
  params: Promise<{
    clubId: string;
  }>;
};

export async function GET(_req: NextRequest, { params }: Params) {
  const { clubId } = await params;
  return clubController.getClub(clubId);
}
