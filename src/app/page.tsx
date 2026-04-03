import Link from "next/link";

import QuickSearchForm from "@/components/forms/QuickSearchForm";
import { formatCurrency } from "@/lib/formatters";
import { getSiteContent } from "@/services/siteContentService";
import { listFeaturedProjects } from "@/services/projectService";

export default async function Home() {
  const [homeContent, featuredProjectsResult] = await Promise.allSettled([
    getSiteContent("home"),
    listFeaturedProjects(3),
  ]);

  const featuredProjects =
    featuredProjectsResult.status === "fulfilled"
      ? featuredProjectsResult.value
      : [];

  const listingsUnavailable = featuredProjectsResult.status === "rejected";

  const pageContent =
    homeContent.status === "fulfilled"
      ? homeContent.value
      : {
          title: "Safe Housing Access for Displaced Families in Lebanon",
          body: "Shelter Finder Lebanon helps families locate temporary housing and emergency shelter listings quickly.",
        };

  return (
    <div className="space-y-10 pb-10">
      <section className="panel card-shadow relative overflow-hidden px-6 py-10 sm:px-10">
        <div className="pointer-events-none absolute -top-16 -right-16 h-48 w-48 rounded-full bg-[var(--cool)] blur-2xl" />
        <div className="pointer-events-none absolute -bottom-16 -left-16 h-48 w-48 rounded-full bg-[var(--warm)] blur-2xl" />

        <div className="relative grid items-center gap-8 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-[var(--accent)]">
              Humanitarian Housing Platform
            </p>
            <h1 className="font-heading text-4xl leading-tight sm:text-5xl lg:text-6xl">
              {pageContent.title}
            </h1>
            <p className="prose-read mt-5 max-w-2xl text-lg">{pageContent.body}</p>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/projects"
                className="rounded-full bg-[var(--brand)] px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-90"
              >
                Find Shelter
              </Link>
              <Link
                href="/dashboard/projects"
                className="rounded-full border border-[var(--border)] bg-white px-5 py-2.5 text-sm font-semibold text-[var(--ink)] transition hover:bg-[var(--warm)]"
              >
                List a Property
              </Link>
            </div>
          </div>

          <QuickSearchForm />
        </div>
      </section>

      <section className="space-y-5">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2 className="font-heading text-3xl">Featured Shelters and Housing</h2>
            <p className="text-sm text-[var(--muted-ink)]">
              Recently added listings with verified details.
            </p>
          </div>
          <Link href="/projects" className="text-sm font-semibold text-[var(--accent)]">
            See all listings
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {listingsUnavailable ? (
            <p className="panel p-5 text-sm text-amber-800">
              Listings are temporarily unavailable because database access is blocked. Add your IP address in MongoDB Atlas Network Access, then refresh.
            </p>
          ) : featuredProjects.length === 0 ? (
            <p className="panel p-5 text-sm text-[var(--muted-ink)]">
              No listings are available yet. Sign in to the dashboard to publish the first listing.
            </p>
          ) : (
            featuredProjects.map((project) => (
              <article key={project._id.toString()} className="panel card-shadow overflow-hidden">
                <div className="h-40 bg-[var(--cool)]">
                  <img
                    src={project.images?.[0] || "/placeholder-shelter.svg"}
                    alt={project.title}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="space-y-2 p-4">
                  <h3 className="font-heading text-2xl leading-tight">{project.title}</h3>
                  <p className="text-sm text-[var(--muted-ink)]">{project.location}</p>
                  <p className="text-sm text-[var(--muted-ink)] line-clamp-2">
                    {project.description}
                  </p>
                  <div className="flex items-center justify-between pt-2">
                    <span className="text-sm font-semibold text-[var(--ink)]">
                      {formatCurrency(project.price)} / month
                    </span>
                    <Link
                      href={`/projects/${project._id.toString()}`}
                      className="rounded-full bg-[var(--brand)] px-3 py-1.5 text-xs font-semibold text-white"
                    >
                      View
                    </Link>
                  </div>
                </div>
              </article>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
