
const enc = new TextEncoder();
function b64url(bytes) {
  let s = ""; for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
}
async function sign(value, secret) {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), {name:"HMAC",hash:"SHA-256"}, false, ["sign"]);
  return b64url(new Uint8Array(await crypto.subtle.sign("HMAC", key, enc.encode(value))));
}
export async function makeSession(secret) {
  const payload = b64url(enc.encode(JSON.stringify({exp:Date.now()+8*60*60*1000, role:"admin"})));
  return payload+"."+await sign(payload,secret);
}
export async function isAdmin(request, env) {
  const cookie = request.headers.get("Cookie") || "";
  const token = cookie.split(";").map(x=>x.trim()).find(x=>x.startsWith("pm_admin="))?.slice(9);
  if (!token || !env.SESSION_SECRET) return false;
  const [payload, sig] = token.split(".");
  if (!payload || !sig || sig !== await sign(payload,env.SESSION_SECRET)) return false;
  try {
    const raw = atob(payload.replace(/-/g,"+").replace(/_/g,"/"));
    const data = JSON.parse(decodeURIComponent(Array.from(raw,c=>"%"+c.charCodeAt(0).toString(16).padStart(2,"0")).join("")));
    return data.role==="admin" && data.exp>Date.now();
  } catch { return false; }
}
export const json = (data,status=200)=>new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store"}});
export const stops=["کراچی","سکھر","لاہور","راولپنڈی","پشاور"];
export const fares={"0-1":1500,"0-2":4000,"0-3":6000,"0-4":7000,"1-2":3000,"1-3":5000,"1-4":6000,"2-3":2000,"2-4":4000,"3-4":3000};
