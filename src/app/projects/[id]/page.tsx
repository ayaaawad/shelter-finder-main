import { notFound } from "next/navigation";

import ProjectInterestForm from "@/components/forms/ProjectInterestForm";
import { formatCurrency } from "@/lib/formatters";
import { getProjectById } from "@/services/projectService";

type ProjectDetailsPageProps = {
  params: Promise<{ id: string }>;
};

export default async function ProjectDetailsPage({ params }: ProjectDetailsPageProps) {
  const { id } = await params;

  let project: Awaited<ReturnType<typeof getProjectById>> = null;
  let listingsUnavailable = false;

  try {
    project = await getProjectById(id);
  } catch {
    listingsUnavailable = true;
  }

  if (listingsUnavailable) {
    return (
      <div className="panel mx-auto my-10 max-w-3xl border-amber-200 bg-amber-50 p-6 text-amber-800">
        <h1 className="font-heading text-3xl">Listings temporarily unavailable</h1>
        <p className="mt-2 text-sm">
          The platform cannot reach MongoDB Atlas right now. Add your current IP in Atlas Network Access, then refresh this page.
        </p>
      </div>
    );
  }

  if (!project) {
    notFound();
  }

  return (
    <div className="grid gap-6 pb-10 lg:grid-cols-[1.1fr_0.9fr]">
      <section className="space-y-4">
        <div className="panel card-shadow overflow-hidden">
          <img
            src={project.images?.[0] || "/placeholder-shelter.svg"}
            alt={project.title}
            className="h-80 w-full object-cover"
          />
        </div>

        {project.images?.length > 1 ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {project.images.slice(1).map((image, index) => (
              <img
                key={`${project._id.toString()}-${index}`}
                src={image}
                alt={`${project.title} image ${index + 2}`}
                className="h-28 w-full rounded-2xl border border-[var(--border)] object-cover"
              />
            ))}
          </div>
        ) : null}

        <article className="panel card-shadow p-6">
          <h1 className="font-heading text-4xl leading-tight">{project.title}</h1>
          <p className="mt-2 text-sm text-[var(--muted-ink)]">
            {project.location} • {project.housingType}
          </p>
          <p className="mt-2 text-base font-semibold text-[var(--ink)]">
            {formatCurrency(project.price)} per month
          </p>
          <p className="mt-4 text-sm text-[var(--muted-ink)]">Capacity: {project.capacity}</p>
          <div className="prose-read mt-4 whitespace-pre-wrap">{project.description}</div>
        </article>
      </section>

      <section>
        <ProjectInterestForm projectId={project._id.toString()} />
      </section>
    </div>
  );
}
