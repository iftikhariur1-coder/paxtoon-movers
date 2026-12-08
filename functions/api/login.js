
import { json, makeSession } from "../../_lib.js";

export async function onRequestPost({ request, env }) {
  if (!env.ADMIN_PASSWORD || !env.SESSION_SECRET) {
    return json({ error: "ایڈمن سیٹنگ مکمل نہیں۔" }, 503);
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: "غلط درخواست" }, 400);
  }

  if (
    typeof body.password !== "string" ||
    body.password !== env.ADMIN_PASSWORD
  ) {
    return json({ error: "پاس ورڈ غلط ہے۔" }, 401);
  }

  const token = await makeSession(env.SESSION_SECRET);

  return new Response(JSON.stringify({ ok: true }), {
    headers: {
      "Content-Type": "application/json",
      "Set-Cookie": `pm_admin=${token}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=28800`
    }
  });
}
