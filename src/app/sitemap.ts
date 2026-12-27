import preprints from './nghien-cuu-khoa-hoc/[slug]/briefs.json'
import { studies } from "@/lib/research"
import type { MetadataRoute } from "next";
import { services, siteConfig } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes = ["", "/nghien-cuu-khoa-hoc", ...[...studies(), ...preprints].map(s=>"/nghien-cuu-khoa-hoc/"+s.slug), "/tracuu", "/thu-vien-3d", "/mo-phong", "/mo-phong/xlnt", "/mo-phong/xlkt", "/mo-phong/htxlkt", "/mo-phong/song", "/mo-phong/bien", "/mo-phong/ngap-lut", "/gioi-thieu", "/lien-he", "/dich-vu"].map((path) => ({
    url: `${siteConfig.url}${path}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: path === "" ? 1 : path === "/thu-vien-3d" || path.startsWith("/mo-phong") || path === "/tracuu" ? 0.9 : 0.8,
  }));

  const serviceRoutes = services.map((s) => ({
    url: `${siteConfig.url}/dich-vu/${s.slug}`,
    lastModified: new Date(),
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  return [...staticRoutes, ...serviceRoutes];
}
