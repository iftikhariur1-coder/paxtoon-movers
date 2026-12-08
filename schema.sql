
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS bookings (
  id TEXT PRIMARY KEY,
  travel_date TEXT NOT NULL,
  from_stop INTEGER NOT NULL CHECK(from_stop BETWEEN 0 AND 3),
  to_stop INTEGER NOT NULL CHECK(to_stop BETWEEN 1 AND 4 AND to_stop > from_stop),
  passenger_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  total INTEGER NOT NULL,
  advance INTEGER NOT NULL,
  status TEXT NOT NULL CHECK(status IN ('pending','approved','rejected','cancelled')),
  created_at TEXT NOT NULL,
  expires_at TEXT
);

CREATE TABLE IF NOT EXISTS booking_seats (
  booking_id TEXT NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  seat INTEGER NOT NULL CHECK(seat BETWEEN 1 AND 40),
  PRIMARY KEY (booking_id, seat)
);

CREATE INDEX IF NOT EXISTS idx_bookings_date_status ON bookings(travel_date,status);
CREATE INDEX IF NOT EXISTS idx_booking_seats_seat ON booking_seats(seat,booking_id);
