"use client";

type ErrorPageProps = {
  error: Error;
  reset: () => void;
};

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  const message =
    process.env.NODE_ENV === "development"
      ? error.message
      : "The service is temporarily unavailable. Please try again in a moment.";

  return (
    <div className="mx-auto my-20 w-full max-w-xl rounded-2xl border border-rose-200 bg-rose-50 p-6 text-rose-800">
      <h2 className="font-heading text-3xl">Something went wrong</h2>
      <p className="mt-2 text-sm">{message}</p>
      <button
        onClick={reset}
        className="mt-4 rounded-xl bg-rose-700 px-4 py-2 text-sm font-semibold text-white"
      >
        Try again
      </button>
    </div>
  );
}
