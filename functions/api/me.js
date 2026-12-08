
import { json, isAdmin } from "../../_lib.js";

export async function onRequestGet({ request, env }) {
  if (!(await isAdmin(request, env))) {
    return json({ error: "اجازت نہیں۔" }, 401);
  }

  return json({ ok: true, role: "admin" });
}
