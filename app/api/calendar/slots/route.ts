import { NextResponse } from "next/server";

export const runtime = "edge";
export const dynamic = "force-dynamic";

interface SlotResponse {
  date: string;
  slots: string[];
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const today = new Date().toISOString().split("T")[0];
    const requested = searchParams.get("date");
    // Strict YYYY-MM-DD validation: the value is interpolated into an upstream URL.
    const dateParam = requested && /^\d{4}-\d{2}-\d{2}$/.test(requested) ? requested : today;
    const calApiKey = process.env.CAL_API_KEY;
    const eventTypeId = process.env.CAL_EVENT_TYPE_ID;

    if (calApiKey && eventTypeId) {
      try {
        const calRes = await fetch(
          `https://api.cal.com/v2/slots/available?eventTypeId=${eventTypeId}&startTime=${dateParam}T00:00:00Z&endTime=${dateParam}T23:59:59Z`,
          {
            headers: {
              Authorization: `Bearer ${calApiKey.trim()}`,
              "cal-api-version": "2024-08-13",
            },
            cache: "no-store",
            signal: AbortSignal.timeout(6000),
          }
        );

        if (calRes.ok) {
          const json = await calRes.json();
          const slots: string[] = json?.data?.slots?.[dateParam]?.map((s: { time: string }) => s.time) || [];
          return NextResponse.json({ date: dateParam, slots });
        }
      } catch (err) {
        console.error("Cal.com v2 upstream slot fetching fallback:", err);
      }
    }

    // Dynamic Default Schedule (9:00 AM - 4:30 PM EST), UTC-noon safe across server timezones
    const baseHours = ["09:00", "10:30", "11:30", "13:00", "14:30", "15:30", "16:30"];
    const dayOfWeek = new Date(`${dateParam}T12:00:00Z`).getUTCDay();
    const availableSlots = dayOfWeek === 0 || dayOfWeek === 6 ? [] : baseHours;

    return NextResponse.json({
      date: dateParam,
      slots: availableSlots,
    } as SlotResponse);
  } catch {
    return NextResponse.json({ date: "", slots: [] }, { status: 500 });
  }
}