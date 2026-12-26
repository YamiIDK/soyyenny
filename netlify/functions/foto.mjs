const MERCADO = /(^|\.)(meli\.la|mercadolivre\.com(\.br)?|mercadolibre\.com(\.[a-z]{2})?)$/;

// Loja Shopify (myshopify.com ou domínio próprio): caminho de produto e nunca IP ou rede local.
const ehProduto = ({ hostname, port, pathname }) =>
  /\/products\/[^/]+\/?$/.test(pathname) && !port &&
  /\.[a-z][a-z0-9-]*\.?$/.test(hostname) && !/\.(localhost|local|internal)\.?$/.test(hostname);

const resposta = (foto, nome) =>
  Response.json({ foto, nome }, foto ? { headers: { "Netlify-CDN-Cache-Control": "public, max-age=86400", "Netlify-Vary": "query" } } : {});

export default async (req) => {
  try {
    let url = new URL(new URL(req.url).searchParams.get("link")), r;
    let shopify;
    for (let i = 0; i < 5; i++) {
      shopify = !MERCADO.test(url.hostname);
      if (url.protocol !== "https:" || (shopify && !ehProduto(url))) throw new Error("link");
      if (shopify) {
        if (!url.pathname.endsWith(".js")) url.pathname = url.pathname.replace(/\/$/, "") + ".js";
        url.search = "";
      }
      r = await fetch(url, { redirect: "manual", headers: { "user-agent": "facebookexternalhit/1.1" } });
      const destino = r.headers.get("location");
      if (!destino) break;
      url = new URL(destino, url);
    }
    if (!r.ok) throw new Error("bloqueado");
    if (shopify) {
      const { title, featured_image } = await r.json();
      return resposta(featured_image ? new URL(featured_image, url).href : "", title || "");
    }
    const html = await r.text();
    const meta = p => (html.match(new RegExp(`<meta[^>]+property="og:${p}"[^>]+content="([^"]*)"`)) || [])[1] || "";
    const social = url.pathname.startsWith("/social/");
    const produto = (html.match(/https:\/\/http2\.mlstatic\.com\/D_[^"'\\ )]+\.(?:jpg|webp)/) || [])[0];
    const foto = social ? produto || "" : meta("image");
    const nome = social ? "" : meta("title").replace(/&amp;/g, "&").replace(/&quot;/g, '"');
    return resposta(foto, nome);
  } catch {
    return Response.json({ foto: "", nome: "" });
  }
};

export const config = { path: "/api/foto" };
