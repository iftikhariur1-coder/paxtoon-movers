
import { json, isAdmin, stops } from "../../../_lib.js";

export async function onRequestGet({ request, env }) {
  // صرف ایڈمن بکنگز دیکھ سکتا ہے
  if (!(await isAdmin(request, env))) {
    return json({ error: "ایڈمن لاگ اِن ضروری ہے۔" }, 401);
  }

  try {
    const result = await env.DB.prepare(`
      SELECT
        b.id,
        b.travel_date,
        b.from_stop,
        b.to_stop,
        b.passenger_name,
        b.phone,
        b.total,
        b.advance,
        b.status,
        b.created_at,
        GROUP_CONCAT(bs.seat, ',') AS seat_list
      FROM bookings AS b
      LEFT JOIN booking_seats AS bs
        ON bs.booking_id = b.id
      GROUP BY b.id
      ORDER BY b.created_at DESC
      LIMIT 200
    `).all();

    const bookings = (result.results || []).map((row) => ({
      id: row.id,
      travel_date: row.travel_date,
      from_name: stops[row.from_stop] || "نامعلوم",
      to_name: stops[row.to_stop] || "نامعلوم",
      seats: (row.seat_list || "")
        .split(",")
        .filter(Boolean)
        .map(Number)
        .filter((seat) =>
          Number.isInteger(seat) && seat >= 1 && seat <= 40
        )
        .sort((a, b) => a - b),
      passenger_name: row.passenger_name,
      phone: row.phone,
      total: row.total,
      advance: row.advance,
      status: row.status
    }));

    return json({ bookings });

  } catch (error) {
    return json({
      error: "بکنگز لوڈ نہیں ہو سکیں۔ ڈیٹا بیس چیک کریں۔"
    }, 500);
  }
}
