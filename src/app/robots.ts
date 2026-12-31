import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: ["/", "/welcome", "/2026", "/memories", "/my-words", "/countdown"],
      disallow: ["/admin", "/admin/", "/api/"],
    },
  };
}
