export const SITE_URL = "https://brandos.webandappbuilders.com";
export const SITE_NAME = "BrandOS";
export const PHONE_DISPLAY = "(702) 908-3454";
export const PHONE_TEL = "tel:+17029083454";
export const PHONE_SCHEMA = "+1-702-908-3454";

export const HOME_TITLE = "BrandOS | AI Marketing Agency for Las Vegas Brands";
export const HOME_DESCRIPTION =
  "BrandOS is an AI marketing agency for Las Vegas local businesses. Get weekly ads, social, email, and SEO drafted for you—tap Approve and keep full ownership.";

export const LOCAL_BUSINESS_JSON_LD = {
  "@context": "https://schema.org",
  "@type": ["LocalBusiness", "ProfessionalService"],
  name: SITE_NAME,
  description: HOME_DESCRIPTION,
  url: SITE_URL,
  telephone: PHONE_SCHEMA,
  areaServed: "Las Vegas, NV",
  address: {
    "@type": "PostalAddress",
    addressLocality: "Las Vegas",
    addressRegion: "NV",
    addressCountry: "US",
  },
};
