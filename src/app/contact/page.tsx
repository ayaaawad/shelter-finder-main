import ContactForm from "@/components/forms/ContactForm";
import PageIntro from "@/components/ui/PageIntro";

export default function ContactPage() {
  return (
    <div className="space-y-6 pb-10">
      <PageIntro
        eyebrow="Contact"
        title="Get in Touch"
        description="Send your question, request support, or report listing issues."
      />
      <div className="mx-auto w-full max-w-3xl">
        <ContactForm />
      </div>
    </div>
  );
}
