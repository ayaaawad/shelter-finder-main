import PageIntro from "@/components/ui/PageIntro";
import { getSiteContent } from "@/services/siteContentService";

const services = [
  {
    title: "Housing Listings",
    description:
      "Browse temporary rentals and safe housing spaces with transparent details for location, capacity, and price.",
  },
  {
    title: "Emergency Shelters",
    description:
      "Locate emergency and short-term shelter options for urgent displacement situations.",
  },
  {
    title: "Property Listing Service",
    description:
      "Owners, NGOs, and community groups can list available spaces to support affected families quickly.",
  },
];

export default async function ServicesPage() {
  const content = await getSiteContent("services");

  return (
    <div className="space-y-8 pb-10">
      <PageIntro
        eyebrow="Services"
        title={content.title}
        description="Built to reduce search time and improve trust during displacement."
      />

      <section className="panel card-shadow p-6 sm:p-8">
        <div className="prose-read whitespace-pre-wrap">{content.body}</div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {services.map((service) => (
          <article key={service.title} className="panel card-shadow p-5">
            <h3 className="font-heading text-2xl text-[var(--ink)]">{service.title}</h3>
            <p className="mt-3 text-sm leading-7 text-[var(--muted-ink)]">
              {service.description}
            </p>
          </article>
        ))}
      </section>
    </div>
  );
}
