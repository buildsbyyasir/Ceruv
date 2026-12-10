import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "",
    "/calculators",
    "/calculators/paycheck",
    "/calculators/canada-paycheck",
    "/calculators/uk-take-home-pay",
    "/calculators/ireland-take-home-pay",
    "/calculators/australia-take-home-pay",
    "/calculators/hourly-pay",
    "/calculators/overtime",
    "/calculators/salary-to-hourly",
    "/calculators/pay-raise",
    "/calculators/bonus",
    "/methodology",
  ];

  return paths.map((path) => ({
    url: `https://ceruv.com${path}`,
    lastModified: new Date(),
    changeFrequency: "monthly",
    priority: path === "" ? 1 : 0.8,
  }));
}
