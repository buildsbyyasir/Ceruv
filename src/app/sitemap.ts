import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "",
    "/calculators/paycheck",
    "/calculators/hourly-pay",
    "/calculators/overtime",
    "/calculators/salary-to-hourly",
  ];

  return paths.map((path) => ({
    url: `https://ceruv.com${path}`,
    lastModified: new Date(),
    changeFrequency: "monthly",
    priority: path === "" ? 1 : 0.8,
  }));
}
