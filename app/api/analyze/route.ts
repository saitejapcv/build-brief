import { NextResponse } from "next/server";
import { analyze } from "@/lib/analyze";
import { AnalysisSchema } from "@/lib/types";

export const runtime = "nodejs";

const MAX_CHARS = 20000;
const MIN_CHARS = 20;

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Send a JSON body with a text field." }, { status: 400 });
  }

  const raw = typeof (body as { text?: unknown })?.text === "string" ? (body as { text: string }).text : "";
  const text = raw.trim();

  if (text.length < MIN_CHARS) {
    return NextResponse.json(
      { error: `Paste the full request. It must be at least ${MIN_CHARS} characters.` },
      { status: 400 },
    );
  }
  if (text.length > MAX_CHARS) {
    return NextResponse.json(
      { error: `The request is too long. The limit is ${MAX_CHARS.toLocaleString()} characters.` },
      { status: 413 },
    );
  }

  try {
    const analysis = analyze(text);
    return NextResponse.json(AnalysisSchema.parse(analysis));
  } catch {
    return NextResponse.json(
      { error: "The review could not be built. Try again with the plain request text." },
      { status: 500 },
    );
  }
}
