import type { ReactNode } from "react";

/**
 * CSS-built device mockups. Real rendered text instead of generated imagery,
 * so the "portfolio" reads as actual work rather than stock photography.
 */

function Dots() {
  return (
    <span aria-hidden="true" className="flex gap-1.5">
      <span className="h-2 w-2 rounded-full bg-[#E0B4A4]" />
      <span className="h-2 w-2 rounded-full bg-[#E8D5A8]" />
      <span className="h-2 w-2 rounded-full bg-[#B9CDB5]" />
    </span>
  );
}

export function BrowserFrame({
  url,
  children,
  className = "",
}: {
  url: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`overflow-hidden rounded-2xl border border-[#cbd5e1] bg-white shadow-[0_24px_50px_-28px_rgba(34,34,34,0.35)] ${className}`}
    >
      <div className="flex items-center gap-3 border-b border-[#f1f5f9] bg-[#f8fafc] px-3 py-2">
        <Dots />
        <span className="flex-1 truncate rounded-md bg-white px-2.5 py-1 text-[10px] text-[#94a3b8]">
          {url}
        </span>
      </div>
      <div className="aspect-[16/10] overflow-hidden">{children}</div>
    </div>
  );
}

export function PhoneFrame({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`w-32 overflow-hidden rounded-[18px] border-[5px] border-[#222222] bg-white shadow-[0_20px_40px_-18px_rgba(34,34,34,0.45)] ${className}`}
    >
      <div className="flex justify-center bg-[#222222] py-1">
        <span className="h-1 w-8 rounded-full bg-[#334155]" />
      </div>
      <div className="aspect-[9/16] overflow-hidden">{children}</div>
    </div>
  );
}

const dishes = [
  { name: "Waakye", price: "GH₵25" },
  { name: "Jollof", price: "GH₵30" },
  { name: "Banku", price: "GH₵28" },
];

const products = [
  { name: "Ankara Top", price: "GH₵120", swatch: "#1e88e5" },
  { name: "Kente Bag", price: "GH₵180", swatch: "#2F855A" },
  { name: "Denim Set", price: "GH₵240", swatch: "#222222" },
  { name: "Lace Dress", price: "GH₵320", swatch: "#D4A373" },
];

export function MiniSite({ variant }: { variant: "restaurant" | "store" | "clinic" }) {
  if (variant === "restaurant") {
    return (
      <div className="flex h-full flex-col bg-[#0f172a] text-[#f7f9fc]">
        <div className="flex items-center justify-between px-4 py-2.5">
          <span className="text-[10px] font-bold tracking-wide">JOY KITCHEN</span>
          <span className="flex gap-2.5 text-[8px] text-[#94a3b8]">
            <span>Menu</span>
            <span>Book</span>
            <span>Contact</span>
          </span>
        </div>
        <div className="flex-1 px-4 pb-3">
          <p className="text-[7px] uppercase tracking-[0.2em] text-[#64b5f6]">
            Osu, Accra
          </p>
          <p className="mt-1 text-[15px] font-bold leading-[1.1]">
            Ghanaian dishes,
            <br />
            cooked fresh daily.
          </p>
          <div className="mt-2.5 flex gap-1.5">
            <span className="rounded-full bg-[#1e88e5] px-2.5 py-1 text-[8px] font-semibold">
              View menu
            </span>
            <span className="rounded-full border border-[#334155] px-2.5 py-1 text-[8px]">
              Book a table
            </span>
          </div>
          <div className="mt-3 grid grid-cols-3 gap-1.5">
            {dishes.map((dish) => (
              <div key={dish.name} className="rounded-md bg-[#1e293b] p-1.5">
                <div className="h-5 rounded bg-[#1e293b]" />
                <p className="mt-1 text-[7px] font-semibold">{dish.name}</p>
                <p className="text-[7px] text-[#64b5f6]">{dish.price}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (variant === "store") {
    return (
      <div className="flex h-full flex-col bg-white text-[#222222]">
        <div className="flex items-center justify-between border-b border-[#f1f5f9] px-4 py-2.5">
          <span className="text-[10px] font-bold tracking-wide">AMA FASHION</span>
          <span className="rounded-full bg-[#f7f9fc] px-2 py-0.5 text-[7px] text-[#6b7280]">
            Search products
          </span>
          <span className="text-[8px] font-semibold text-[#1e88e5]">Cart (2)</span>
        </div>
        <div className="flex-1 px-4 py-3">
          <p className="text-[7px] uppercase tracking-[0.2em] text-[#1e88e5]">
            New season
          </p>
          <p className="mt-1 text-[13px] font-bold leading-tight">
            Made in Ghana, worn everywhere.
          </p>
          <div className="mt-2.5 grid grid-cols-4 gap-1.5">
            {products.map((product) => (
              <div key={product.name}>
                <div
                  className="h-9 rounded-md"
                  style={{ backgroundColor: product.swatch }}
                />
                <p className="mt-1 text-[6.5px] font-semibold leading-tight">
                  {product.name}
                </p>
                <p className="text-[6.5px] text-[#6b7280]">{product.price}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col bg-[#f7f9fc] text-[#222222]">
      <div className="flex items-center justify-between border-b border-[#e3e8f0] px-4 py-2.5">
        <span className="text-[10px] font-bold tracking-wide">CITY CLINIC</span>
        <span className="flex gap-2 text-[8px] text-[#555555]">
          <span>Services</span>
          <span>Doctors</span>
          <span>About</span>
        </span>
      </div>
      <div className="flex flex-1 gap-2 px-4 py-3">
        <div className="flex-1">
          <p className="text-[7px] uppercase tracking-[0.2em] text-[#1e88e5]">
            Kumasi
          </p>
          <p className="mt-1 text-[13px] font-bold leading-tight">
            Quality care,
            <br />
            close to home.
          </p>
          <div className="mt-2 space-y-1">
            {["General consultation", "Laboratory tests", "Family planning"].map(
              (service) => (
                <div
                  key={service}
                  className="flex items-center gap-1.5 rounded bg-white px-1.5 py-1 text-[7px] text-[#555555] ring-1 ring-[#e3e8f0]"
                >
                  <span className="h-1 w-1 rounded-full bg-[#2F855A]" />
                  {service}
                </div>
              ),
            )}
          </div>
        </div>
        <div className="w-[42%] rounded-lg bg-white p-2 ring-1 ring-[#e3e8f0]">
          <p className="text-[7px] font-semibold">Request an appointment</p>
          <div className="mt-1.5 h-4 rounded bg-[#f7f9fc] ring-1 ring-[#f1f5f9]" />
          <div className="mt-1 h-4 rounded bg-[#f7f9fc] ring-1 ring-[#f1f5f9]" />
          <div className="mt-1.5 rounded-full bg-[#1e88e5] py-1 text-center text-[7px] font-semibold text-white">
            Book now
          </div>
        </div>
      </div>
    </div>
  );
}

/** Large screen with an overlapping phone — the responsive showcase. */
export function ResponsiveShowcase({ url }: { url: string }) {
  return (
    <div className="relative">
      <BrowserFrame url={url}>
        <MiniSite variant="restaurant" />
      </BrowserFrame>
      <div className="absolute -bottom-6 -right-3 sm:-right-6">
        <PhoneFrame>
          <MiniSite variant="store" />
        </PhoneFrame>
      </div>
    </div>
  );
}
