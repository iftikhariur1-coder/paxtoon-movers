
import { json, isAdmin } from "../../../../_lib.js";

export async function onRequestPatch({ request, env, params }) {
  if (!(await isAdmin(request, env))) {
    return json({ error: "ایڈمن لاگ اِن ضروری ہے۔" }, 401);
  }

  let data;
  try {
    data = await request.json();
  } catch {
    return json({ error: "غلط درخواست۔" }, 400);
  }

  const allowed = ["approved", "rejected", "cancelled"];

  if (!allowed.includes(data.status)) {
    return json({ error: "غلط بکنگ اسٹیٹس۔" }, 400);
  }

  const id = params.id;

  const booking = await env.DB.prepare(
    "SELECT * FROM bookings WHERE id = ?"
  ).bind(id).first();

  if (!booking) {
    return json({ error: "بکنگ نہیں ملی۔" }, 404);
  }

  if (data.status === "approved") {
    const conflict = await env.DB.prepare(`
      SELECT other.id
      FROM booking_seats a
      JOIN booking_seats z ON z.seat = a.seat
      JOIN bookings other ON other.id = z.booking_id
      WHERE a.booking_id = ?
        AND other.id != ?
        AND other.travel_date = ?
        AND other.status = 'approved'
        AND other.from_stop < ?
        AND other.to_stop > ?
      LIMIT 1
    `).bind(
      id,
      id,
      booking.travel_date,
      booking.to_stop,
      booking.from_stop
    ).first();

    if (conflict) {
      return json({
        error: "یہ سیٹ کسی دوسری منظور شدہ بکنگ میں موجود ہے۔"
      }, 409);
    }
  }

  await env.DB.prepare(`
    UPDATE bookings
    SET status = ?, expires_at = NULL
    WHERE id = ?
  `).bind(data.status, id).run();

  return json({ ok: true, status: data.status });
}
