import Link from "next/link";

import PageIntro from "@/components/ui/PageIntro";
import Pagination from "@/components/ui/Pagination";
import { formatCurrency } from "@/lib/formatters";
import { listProjects } from "@/services/projectService";

type ProjectsPageProps = {
  searchParams: Promise<{
    page?: string;
    search?: string;
    city?: string;
    housingType?: "rental" | "shelter" | "shared";
    maxPrice?: string;
    minCapacity?: string;
  }>;
};

export default async function ProjectsPage({ searchParams }: ProjectsPageProps) {
  const params = await searchParams;

  const page = Math.max(Number(params.page || 1), 1);
  const maxPrice = params.maxPrice ? Number(params.maxPrice) : undefined;
  const minCapacity = params.minCapacity ? Number(params.minCapacity) : undefined;

  let listingsUnavailable = false;
  let projects: Awaited<ReturnType<typeof listProjects>>["projects"] = [];
  let meta: Awaited<ReturnType<typeof listProjects>>["meta"] = {
    page,
    limit: 9,
    total: 0,
    totalPages: 1,
    hasNext: false,
    hasPrev: false,
  };

  try {
    const result = await listProjects({
      page,
      limit: 9,
      search: params.search,
      city: params.city,
      housingType: params.housingType,
      maxPrice,
      minCapacity,
    });

    projects = result.projects;
    meta = result.meta;
  } catch {
    listingsUnavailable = true;
  }

  return (
    <div className="space-y-6 pb-10">
      <PageIntro
        eyebrow="Listings"
        title="Available Shelters and Temporary Housing"
        description="Filter by city, budget, type, and family capacity to find suitable options quickly."
      />

      <form action="/projects" className="panel grid gap-3 p-4 sm:grid-cols-6">
        <input
          name="search"
          defaultValue={params.search}
          placeholder="Search by title or location"
          className="rounded-xl border border-[var(--border)] px-3 py-2 text-sm outline-none ring-[var(--brand)] focus:ring-2 sm:col-span-2"
        />
        <input
          name="city"
          defaultValue={params.city}
          placeholder="City"
          className="rounded-xl border border-[var(--border)] px-3 py-2 text-sm outline-none ring-[var(--brand)] focus:ring-2"
        />
        <input
          name="maxPrice"
          defaultValue={params.maxPrice}
          type="number"
          min={0}
          placeholder="Max price"
          className="rounded-xl border border-[var(--border)] px-3 py-2 text-sm outline-none ring-[var(--brand)] focus:ring-2"
        />
        <input
          name="minCapacity"
          defaultValue={params.minCapacity}
          type="number"
          min={1}
          placeholder="Min capacity"
          className="rounded-xl border border-[var(--border)] px-3 py-2 text-sm outline-none ring-[var(--brand)] focus:ring-2"
        />
        <select
          name="housingType"
          defaultValue={params.housingType || ""}
          className="rounded-xl border border-[var(--border)] bg-white px-3 py-2 text-sm outline-none ring-[var(--brand)] focus:ring-2"
        >
          <option value="">Any type</option>
          <option value="rental">Rental</option>
          <option value="shelter">Shelter</option>
          <option value="shared">Shared Home</option>
        </select>
        <div className="sm:col-span-6">
          <button className="rounded-xl bg-[var(--brand)] px-4 py-2 text-sm font-semibold text-white transition hover:opacity-90">
            Apply Filters
          </button>
        </div>
      </form>

      <section className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {listingsUnavailable ? (
          <p className="panel p-5 text-sm text-amber-800">
            Listings are temporarily unavailable because database access is blocked. Add your IP address in MongoDB Atlas Network Access, then refresh.
          </p>
        ) : projects.length === 0 ? (
          <p className="panel p-5 text-sm text-[var(--muted-ink)]">
            No listings found for the selected filters.
          </p>
        ) : (
          projects.map((project) => (
            <article key={project._id.toString()} className="panel card-shadow overflow-hidden">
              <div className="h-44 bg-[var(--cool)]">
                <img
                  src={project.images?.[0] || "/placeholder-shelter.svg"}
                  alt={project.title}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="space-y-2 p-4">
                <h3 className="font-heading text-2xl leading-tight">{project.title}</h3>
                <p className="text-sm text-[var(--muted-ink)]">
                  {project.location} • {project.housingType}
                </p>
                <p className="line-clamp-3 text-sm leading-6 text-[var(--muted-ink)]">
                  {project.description}
                </p>
                <div className="flex items-center justify-between pt-2 text-sm">
                  <span className="font-semibold text-[var(--ink)]">
                    {formatCurrency(project.price)} / month
                  </span>
                  <span>Capacity: {project.capacity}</span>
                </div>
                <Link
                  href={`/projects/${project._id.toString()}`}
                  className="inline-flex rounded-full bg-[var(--brand)] px-4 py-2 text-xs font-semibold text-white"
                >
                  View Details
                </Link>
              </div>
            </article>
          ))
        )}
      </section>

      {!listingsUnavailable ? (
        <Pagination
          page={meta.page}
          totalPages={meta.totalPages}
          basePath="/projects"
          searchParams={{
            search: params.search,
            city: params.city,
            housingType: params.housingType,
            maxPrice: params.maxPrice,
            minCapacity: params.minCapacity,
          }}
        />
      ) : null}
    </div>
  );
}
