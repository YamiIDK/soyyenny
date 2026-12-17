const PERMITIDO = /(^|\.)(meli\.la|mercadolivre\.com(\.br)?|mercadolibre\.com(\.[a-z]{2})?)$/;

export default async (req) => {
  try {
    let url = new URL(new URL(req.url).searchParams.get("link")), r;
    for (let i = 0; i < 5; i++) {
      if (url.protocol !== "https:" || !PERMITIDO.test(url.hostname)) throw new Error("link");
      r = await fetch(url, { redirect: "manual", headers: { "user-agent": "facebookexternalhit/1.1" } });
      const destino = r.headers.get("location");
      if (!destino) break;
      url = new URL(destino, url);
    }
    if (!r.ok) throw new Error("bloqueado");
    const html = await r.text();
    const meta = p => (html.match(new RegExp(`<meta[^>]+property="og:${p}"[^>]+content="([^"]*)"`)) || [])[1] || "";
    const social = url.pathname.startsWith("/social/");
    const produto = (html.match(/https:\/\/http2\.mlstatic\.com\/D_[^"'\\ )]+\.(?:jpg|webp)/) || [])[0];
    const foto = social ? produto || "" : meta("image");
    const nome = social ? "" : meta("title").replace(/&amp;/g, "&").replace(/&quot;/g, '"');
    return Response.json({ foto, nome }, foto ? { headers: { "Netlify-CDN-Cache-Control": "public, max-age=86400", "Netlify-Vary": "query" } } : {});
  } catch {
    return Response.json({ foto: "", nome: "" });
  }
};

export const config = { path: "/api/foto" };
