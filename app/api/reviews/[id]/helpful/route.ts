import { NextResponse } from "next/server";
import { recordHelpfulVote } from "@/lib/server/db";

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  let voterToken = "";
  try {
    const body = (await req.json()) as { voterToken?: string };
    voterToken = (body.voterToken || "").trim();
  } catch {
    return NextResponse.json({ error: "Missing voter token." }, { status: 400 });
  }

  if (!voterToken) {
    return NextResponse.json({ error: "Invalid voter token." }, { status: 400 });
  }

  const counted = await recordHelpfulVote(id, voterToken);
  return NextResponse.json({ ok: counted, alreadyVoted: !counted });
}
