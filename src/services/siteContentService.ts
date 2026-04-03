import { connectToDatabase } from "@/lib/db";
import SiteContent, { SiteContentKey } from "@/models/SiteContent";

const FALLBACK_CONTENT: Record<SiteContentKey, { title: string; body: string }> = {
  home: {
    title: "Safe Housing Access for Displaced Families in Lebanon",
    body: "Shelter Finder Lebanon connects displaced people with trusted temporary housing, emergency shelters, and shared homes across the country. Our mission is to reduce uncertainty and provide practical, fast support with dignity.",
  },
  about: {
    title: "Our Humanitarian Mission",
    body: "Displacement in Lebanon has left many families searching for safety under difficult conditions. Shelter Finder Lebanon exists to bridge the gap between people needing shelter and property owners willing to help. We focus on transparent listings, clear information, and trusted communication.",
  },
  services: {
    title: "Services for Families and Property Owners",
    body: "We provide a searchable housing listings platform, emergency shelter discovery, and a practical listing service for owners and NGOs that can offer safe spaces. Every listing includes location, capacity, and contact pathways to make urgent decisions easier.",
  },
};

export async function getSiteContent(key: SiteContentKey) {
  try {
    await connectToDatabase();

    const doc = await SiteContent.findOne({ key }).lean();

    if (!doc) {
      return FALLBACK_CONTENT[key];
    }

    return {
      title: doc.title,
      body: doc.body,
    };
  } catch {
    return FALLBACK_CONTENT[key];
  }
}

export async function updateSiteContent(
  key: SiteContentKey,
  data: { title: string; body: string },
) {
  await connectToDatabase();

  return SiteContent.findOneAndUpdate(
    { key },
    {
      key,
      title: data.title,
      body: data.body,
    },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  ).lean();
}
