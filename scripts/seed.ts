import { loadEnvConfig } from "@next/env";
import mongoose from "mongoose";

loadEnvConfig(process.cwd());

const reset = process.argv.includes("--reset");

function requiredEnv(name: string, fallback?: string) {
  const value = process.env[name] || fallback;

  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
}

async function createSvgImage(label: string, color: string) {
  return { label, color };
}

async function main() {
  const [{ connectToDatabase }, { getRolePermissions }, { default: Blog }, { default: Contact }, { default: ImageAsset }, { default: News }, { default: Project }, { default: ProjectSubmission }, { default: SiteContent }, { default: User }] =
    await Promise.all([
      import("../src/lib/db"),
      import("../src/lib/permissions"),
      import("../src/models/Blog"),
      import("../src/models/Contact"),
      import("../src/models/ImageAsset"),
      import("../src/models/News"),
      import("../src/models/Project"),
      import("../src/models/ProjectSubmission"),
      import("../src/models/SiteContent"),
      import("../src/models/User"),
    ]);

  async function createSvgImageAsset(label: string, color: string) {
    const source = await createSvgImage(label, color);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800" role="img" aria-label="${source.label}"><rect width="1200" height="800" fill="#f7f3ea"/><rect x="140" y="180" width="920" height="470" rx="40" fill="#fffdf8" stroke="${source.color}" stroke-width="24"/><path d="M220 450 L600 250 L980 450" fill="none" stroke="#2f6f86" stroke-width="24" stroke-linecap="round"/><text x="600" y="500" text-anchor="middle" font-size="64" font-family="Georgia, serif" fill="#23313a">${source.label}</text></svg>`;
    const buffer = Buffer.from(svg, "utf-8");

    const image = await ImageAsset.create({
      contentType: "image/svg+xml",
      originalName: `${source.label.toLowerCase().replace(/\s+/g, "-")}.svg`,
      size: buffer.byteLength,
      data: buffer,
    });

    return `/api/images/${image._id.toString()}`;
  }

  async function seedSiteContent() {
    await SiteContent.findOneAndUpdate(
      { key: "home" },
      {
        key: "home",
        title: "Safe Housing Access for Displaced Families in Lebanon",
        body: "Shelter Finder Lebanon connects displaced people with trusted temporary housing, emergency shelters, and shared homes across Lebanon. We focus on clear listing details, transparent communication, and practical support pathways.",
      },
      { upsert: true, new: true },
    );

    await SiteContent.findOneAndUpdate(
      { key: "about" },
      {
        key: "about",
        title: "Our Humanitarian Mission",
        body: "This platform helps families find temporary housing options quickly while enabling landlords, NGOs, and community groups to publish safe accommodation opportunities with verified details.",
      },
      { upsert: true, new: true },
    );

    await SiteContent.findOneAndUpdate(
      { key: "services" },
      {
        key: "services",
        title: "Services for Families and Property Owners",
        body: "Browse shelter listings, submit housing requests, and manage project entries from a role-based dashboard. The system is designed for urgent response workflows and clear follow-up communication.",
      },
      { upsert: true, new: true },
    );
  }

  async function seedAdminUser() {
    const adminName = requiredEnv("SEED_ADMIN_NAME", "Platform Admin");
    const adminEmail = requiredEnv("SEED_ADMIN_EMAIL", "admin@example.com").toLowerCase();
    const adminPassword = requiredEnv("SEED_ADMIN_PASSWORD", "ChangeMe123!");

    const existing = await User.findOne({ email: adminEmail }).select("_id").lean();

    if (existing) {
      return;
    }

    await User.create({
      name: adminName,
      email: adminEmail,
      password: adminPassword,
      role: "admin",
      permissions: getRolePermissions("admin"),
    });
  }

  async function seedContentCollections() {
    const projectCount = await Project.countDocuments({});

    if (projectCount === 0) {
      const [imgA, imgB, imgC] = await Promise.all([
        createSvgImageAsset("Beirut Family Shelter", "#b55f3d"),
        createSvgImageAsset("Tripoli Shared Housing", "#2f6f86"),
        createSvgImageAsset("Saida Emergency Housing", "#516069"),
      ]);

      const admin = await User.findOne({ role: "admin" }).select("_id").lean();

      if (!admin?._id) {
        throw new Error("Admin user missing; cannot seed projects.");
      }

      await Project.insertMany([
        {
          title: "Beirut Family Shelter",
          description:
            "Temporary housing option suitable for displaced families, with nearby schools, healthcare, and public transport access.",
          images: [imgA],
          location: "Beirut",
          housingType: "shelter",
          price: 0,
          capacity: 8,
          createdBy: admin._id,
        },
        {
          title: "Tripoli Shared Housing",
          description:
            "Shared accommodation with private family rooms and essential facilities for medium-term placement.",
          images: [imgB],
          location: "Tripoli",
          housingType: "shared",
          price: 120,
          capacity: 6,
          createdBy: admin._id,
        },
        {
          title: "Saida Emergency Rental Unit",
          description:
            "Short-term rental support unit with immediate move-in readiness and basic furnishing.",
          images: [imgC],
          location: "Saida",
          housingType: "rental",
          price: 180,
          capacity: 5,
          createdBy: admin._id,
        },
      ]);
    }

    const blogCount = await Blog.countDocuments({});

    if (blogCount === 0) {
      const blogImage = await createSvgImageAsset("Shelter Safety Guide", "#2f6f86");

      await Blog.create({
        title: "Shelter Safety Checklist for Families",
        content:
          "Before moving in, verify building access, room ventilation, water availability, and emergency contacts. Keep personal documents secure and share your location with trusted family members.",
        image: blogImage,
      });
    }

    const newsCount = await News.countDocuments({});

    if (newsCount === 0) {
      await News.create({
        title: "Housing Intake Process Updated",
        content:
          "The intake flow now prioritizes urgent family cases and allows faster response coordination between volunteers and housing providers.",
      });
    }
  }

  async function resetCollections() {
    await Promise.all([
      ProjectSubmission.deleteMany({}),
      Contact.deleteMany({}),
      Project.deleteMany({}),
      Blog.deleteMany({}),
      News.deleteMany({}),
      SiteContent.deleteMany({}),
      ImageAsset.deleteMany({}),
      User.deleteMany({}),
    ]);
  }

  requiredEnv("MONGODB_URI");
  requiredEnv("NEXTAUTH_SECRET");
  requiredEnv("NEXTAUTH_URL");

  await connectToDatabase();

  if (reset) {
    await resetCollections();
    console.log("Reset complete.");
  }

  await seedSiteContent();
  await seedAdminUser();
  await seedContentCollections();

  console.log("Seed completed successfully.");
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.connection.close();
  });
