const configuredSiteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/$/, "");

export const SITE_URL = configuredSiteUrl || "https://irpmx.com";
export const SITE_INDEXABLE = process.env.NEXT_PUBLIC_SITE_INDEXABLE !== "false";
