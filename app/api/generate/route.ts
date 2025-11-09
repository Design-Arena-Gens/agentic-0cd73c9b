import { NextResponse } from "next/server";
import { generateAgentResponse } from "@/lib/generator";
import type { AgentInput } from "@/lib/types";

export const runtime = "edge";

export async function POST(request: Request) {
  try {
    const payload = (await request.json()) as AgentInput;
    if (!payload.brandName || !payload.primaryGoal || !payload.brandVoice) {
      return NextResponse.json(
        { error: "brandName, primaryGoal, and brandVoice are required." },
        { status: 400 }
      );
    }

    const response = generateAgentResponse(payload);
    return NextResponse.json(response, { status: 200 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Unable to craft plan." }, { status: 400 });
  }
}
