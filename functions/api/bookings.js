
import { json, stops, fares } from "../../_lib.js";

export async function onRequestGet({ request, env }) {
  const u = new URL(request.url);
  const date = u.searchParams.get("date");
  const from = Number(u.searchParams.get("from"));
  const to = Number(u.searchParams.get("to"));

  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(date || "") ||
    !Number.isInteger(from) ||
    !Number.isInteger(to) ||
    from < 0 || to > 4 || from >= to
  ) {
    return json({ error: "روٹ یا تاریخ درست نہیں۔" }, 400);
  }

  const q = await env.DB.prepare(`
    SELECT DISTINCT bs.seat
    FROM booking_seats bs
    JOIN bookings b ON b.id = bs.booking_id
    WHERE b.travel_date = ?
      AND b.status IN ('pending', 'approved')
      AND (b.status = 'approved' OR b.expires_at > datetime('now'))
      AND b.from_stop < ?
      AND b.to_stop > ?
  `).bind(date, to, from).all();

  return json({ busy: (q.results || []).map(x => x.seat) });
}

export async function onRequestPost({ request, env }) {
  let x;
  try {
    x = await request.json();
  } catch {
    return json({ error: "غلط درخواست" }, 400);
  }

  const from = Number(x.from);
  const to = Number(x.to);
  const seats = [...new Set((x.seats || []).map(Number))];
  const date = String(x.date || "");

  const travelDay = new Date(date + "T00:00:00Z");
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  const lastDay = new Date(today);
  lastDay.setUTCDate(lastDay.getUTCDate() + 29);

  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
    Number.isNaN(travelDay.getTime()) ||
    travelDay < today ||
    travelDay > lastDay ||
    !Number.isInteger(from) ||
    !Number.isInteger(to) ||
    from < 0 || to > 4 || from >= to ||
    !seats.length ||
    seats.some(s => !Number.isInteger(s) || s < 1 || s > 40) ||
    seats.length !== (x.seats || []).length ||
    !String(x.name || "").trim() ||
    !/^03\d{9}$/.test(String(x.phone || "").replace(/\D/g, ""))
  ) {
    return json({ error: "نام، درست موبائل نمبر، تاریخ، روٹ اور سیٹیں چیک کریں۔" }, 400);
  }

  const fare = fares[`${from}-${to}`];
  if (!fare) return json({ error: "یہ روٹ دستیاب نہیں۔" }, 400);

  const name = String(x.name).trim().slice(0, 100);
  const phone = String(x.phone).replace(/\D/g, "");

  const id = crypto.randomUUID();
  const total = seats.length * fare;
  const advance = seats.length * 1000;

  const stmts = [
    env.DB.prepare(`
      INSERT INTO bookings (
        id, travel_date, from_stop, to_stop,
        passenger_name, phone, total, advance,
        status, created_at, expires_at
      )
      SELECT ?, ?, ?, ?, ?, ?, ?, ?,
        'pending', datetime('now'),
        datetime('now', '+15 minutes')
      WHERE NOT EXISTS (
        SELECT 1
        FROM booking_seats bs
        JOIN bookings b ON b.id = bs.booking_id
        WHERE b.travel_date = ?
          AND bs.seat IN (${seats.map(() => "?").join(",")})
          AND b.status IN ('approved', 'pending')
          AND (b.status = 'approved' OR b.expires_at > datetime('now'))
          AND b.from_stop < ?
          AND b.to_stop > ?
      )
    `).bind(
      id, date, from, to, name, phone, total, advance,
      date, ...seats, to, from
    )
  ];

  for (const seat of seats) {
    stmts.push(
      env.DB.prepare(`
        INSERT INTO booking_seats (booking_id, seat)
        SELECT id, ? FROM bookings WHERE id = ?
      `).bind(seat, id)
    );
  }

  await env.DB.batch(stmts);

  const created = await env.DB.prepare(
    "SELECT id FROM bookings WHERE id = ?"
  ).bind(id).first();

  if (!created) {
    return json({
      error: "منتخب سیٹ ابھی کسی اور نے لے لی ہے۔ دوبارہ سیٹ منتخب کریں۔"
    }, 409);
  }

  return json({
    ok: true,
    id,
    total,
    advance,
    balance: total - advance,
    holdMinutes: 15
  }, 201);
}
