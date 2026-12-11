import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center bg-[#FAF7F2] px-6 text-center">
      <div>
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#C84B24]">
          Error 404
        </p>
        <h1 className="mt-4 font-display text-3xl font-bold tracking-tight text-[#231C18] sm:text-4xl">
          This page could not be found.
        </h1>
        <p className="mx-auto mt-4 max-w-md leading-relaxed text-[#5E544C]">
          The address may have changed or the page no longer exists.
        </p>
        <Link
          href="/"
          className="mt-8 inline-flex items-center justify-center rounded-full bg-[#C84B24] px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-[#AA3D1B]"
        >
          Back to the homepage
        </Link>
      </div>
    </main>
  );
}
