export default function SiteFooter() {
  return (
    <footer className="border-t border-[var(--border)] bg-[var(--surface)]">
      <div className="mx-auto grid w-full max-w-7xl gap-4 px-4 py-8 text-sm text-[var(--muted-ink)] sm:px-6 lg:grid-cols-2 lg:px-8">
        <p>
          Shelter Finder Lebanon supports displaced families with access to temporary housing, emergency shelter options, and trusted property listings.
        </p>
        <p className="lg:text-right">
          Built for practical humanitarian response. Contact local emergency services first in urgent danger.
        </p>
      </div>
    </footer>
  );
}
