PAخTOON MOVERS PWA فائلیں

GitHub ریپوزٹری کے root میں یہ فائلیں/فولڈر اپلوڈ کریں:
- manifest.webmanifest
- sw.js
- icons/icon-192.png
- icons/icon-512.png

آپ کے index.html میں manifest کی link پہلے سے موجود ہے:
<link rel="manifest" href="manifest.webmanifest">

Service worker رجسٹر کرنے کے لیے index.html میں آخری </body> سے فوراً پہلے یہ اسکرپٹ شامل کریں:

<script>
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(console.error);
  });
}
</script>

اہم:
- API requests کو offline cache نہیں کیا جاتا؛ بکنگ اور ایڈمن کے لیے انٹرنیٹ ضروری ہے۔
- ویب سائٹ HTTPS پر کھلنی چاہیے (Cloudflare Pages کا لنک HTTPS ہے)۔
- فائلیں root میں اسی ترتیب سے رکھیں۔ icons فولڈر بھی اپلوڈ کریں۔
- Android Chrome میں ویب سائٹ کھولیں، تین نقطوں والے مینو سے "Install app" یا "Add to Home screen" منتخب کریں۔
