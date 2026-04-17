import { clubController } from "@/server/clubs/club.controller";
import { NextRequest } from "next/server";

type Params = {
  params: {
    clubId: string;
  };
};

export async function GET(_req: NextRequest, { params }: Params) {
  return clubController.getClub(params.clubId);
}
