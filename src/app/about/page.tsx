import PageIntro from "@/components/ui/PageIntro";
import { getSiteContent } from "@/services/siteContentService";

export default async function AboutPage() {
  const content = await getSiteContent("about");

  return (
    <div className="space-y-6 pb-10">
      <PageIntro
        eyebrow="About"
        title={content.title}
        description="A practical and trusted way to connect people who need shelter with people ready to help."
      />

      <section className="panel card-shadow mx-auto max-w-4xl p-6 sm:p-8">
        <div className="prose-read whitespace-pre-wrap">{content.body}</div>
      </section>
    </div>
  );
}
