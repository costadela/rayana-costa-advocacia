import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

// Vira o /robots.txt: libera o site, bloqueia o painel e a API, e mostra onde está o sitemap
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api"] },
    sitemap: `${SITE.url}/sitemap.xml`,
  };
}