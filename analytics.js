// Google Tag Manager
const GTM_ID = "GTM-M849J3GW";

window.dataLayer = window.dataLayer || [];
dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
const gtm = document.createElement("script");
gtm.async = true;
gtm.src = "https://www.googletagmanager.com/gtm.js?id=" + GTM_ID;
document.head.append(gtm);

// Cliques nos produtos e no TikTok
document.addEventListener("click", e => {
  const a = e.target.closest("article a, a.tiktok");
  if (!a) return;
  const card = a.closest("article");
  dataLayer.push({
    event: card ? "clique_produto" : "clique_tiktok",
    produto: card ? card.querySelector("h2").textContent + " | " + a.href : "TikTok"
  });
});
