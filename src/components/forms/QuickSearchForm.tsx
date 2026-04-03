import Link from "next/link";

type QuickSearchFormProps = {
  defaultLocation?: string;
  defaultPrice?: string;
  defaultType?: string;
};

export default function QuickSearchForm({
  defaultLocation,
  defaultPrice,
  defaultType,
}: QuickSearchFormProps) {
  return (
    <form
      action="/projects"
      className="grid gap-3 rounded-3xl border border-[var(--border)] bg-white/90 p-4 shadow-lg sm:grid-cols-4"
    >
      <input
        name="city"
        defaultValue={defaultLocation}
        placeholder="City (e.g. Beirut)"
        className="rounded-xl border border-[var(--border)] px-3 py-2 text-sm outline-none ring-[var(--brand)] focus:ring-2"
      />
      <input
        name="maxPrice"
        defaultValue={defaultPrice}
        type="number"
        min={0}
        placeholder="Max price"
        className="rounded-xl border border-[var(--border)] px-3 py-2 text-sm outline-none ring-[var(--brand)] focus:ring-2"
      />
      <select
        name="housingType"
        defaultValue={defaultType || ""}
        className="rounded-xl border border-[var(--border)] bg-white px-3 py-2 text-sm outline-none ring-[var(--brand)] focus:ring-2"
      >
        <option value="">Any type</option>
        <option value="rental">Rental</option>
        <option value="shelter">Shelter</option>
        <option value="shared">Shared Home</option>
      </select>
      <button
        type="submit"
        className="rounded-xl bg-[var(--brand)] px-4 py-2 text-sm font-semibold text-white transition hover:opacity-90"
      >
        Search Now
      </button>
      <div className="sm:col-span-4">
        <Link
          href="/projects"
          className="text-sm font-medium text-[var(--accent)] underline-offset-4 hover:underline"
        >
          View all listings
        </Link>
      </div>
    </form>
  );
}
