import { verifyCronRequest } from "@/lib/cron/verify";
import { syncEventbriteEvents } from "@/lib/integrations/eventbrite";
import { NextResponse } from "next/server";
import { invalidatePublicBrowse } from "@/lib/posts/public-cache";

export async function GET(request: Request) {
  if (!verifyCronRequest(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const result = await syncEventbriteEvents();
  if (!result.ok) {
    return NextResponse.json(result, { status: 502 });
  }
  invalidatePublicBrowse();
  return NextResponse.json(result);
}
