
import { json, isAdmin } from "../../../_lib.js";

export async function onRequestPatch({ request, env, params }) {
  if (!(await isAdmin(request, env))) {
    return json({ error: "لاگ اِن ضروری ہے۔" }, 401);
  }

  let x;
  try {
    x = await request.json();
  } catch {
    return json({ error: "غلط درخواست" }, 400);
  }

  if (!["approved", "rejected", "cancelled"].includes(x.status)) {
    return json({ error: "غلط اسٹیٹس" }, 400);
  }

  const id = params.id;

  const b = await env.DB.prepare(
    "SELECT * FROM bookings WHERE id = ?"
  ).bind(id).first();

  if (!b) return json({ error: "بکنگ نہیں ملی۔" }, 404);

  if (x.status === "approved") {
    const conflict = await env.DB.prepare(`
      SELECT 1
      FROM booking_seats a
      JOIN booking_seats z ON z.seat = a.seat
      JOIN bookings other ON other.id = z.booking_id
      WHERE a.booking_id = ?
        AND other.id <> ?
        AND other.travel_date = ?
        AND other.status = 'approved'
        AND other.from_stop < ?
        AND other.to_stop > ?
      LIMIT 1
    `).bind(id, id, b.travel_date, b.to_stop, b.from_stop).first();

    if (conflict) {
      return json({
        error: "اس سیٹ کا روٹ والا حصہ پہلے ہی منظور ہو چکا ہے۔"
      }, 409);
    }
  }

  await env.DB.prepare(`
    UPDATE bookings
    SET status = ?, expires_at = NULL
    WHERE id = ?
  `).bind(x.status, id).run();

  return json({ ok: true });
}
