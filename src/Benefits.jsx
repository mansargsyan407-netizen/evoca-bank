import { useMemo, useState } from "react";
import { Link } from "react-router-dom";

const PURPLE = "#6100e0";
const IMG = "https://www.evoca.am/images-cache/landing_benefits/1";
const CARD_BLACK = "https://www.evoca.am/img/temp/benefits/card-black_1.png";
const CARD_WHITE = "https://www.evoca.am/img/temp/benefits/card-white_1.png";

/* ------------------------------ DATA ------------------------------ */

const ALL_CARDS = [
  "Visa Infinite",
  "Evoca Visa Platinum",
  "Evoca Travel Card",
  "Wilco Visa Infinite",
  "Visa Vision",
  "Evoca Gift Card",
  "Mastercard Gold",
  "Visa Gold",
  "Mastercard Standard",
  "Visa Classic",
  "Mastercard World Digital",
];

// միայն պրեմիում քարտերի համար
const PREMIUM = ["Visa Infinite", "Evoca Visa Platinum", "Evoca Travel Card", "Wilco Visa Infinite"];

const PLACES = ["Հայաստան", "Արտերկիր"];
const BENEFIT_TYPES = ["Cashback", "Զեղչ", "Նվեր-քարտ"];
const CATEGORIES = [
  "Սրճարաններ",
  "Նվերներ",
  "Ինտերիեր",
  "Կենսակերպ",
  "Տեխնիկա",
  "Նորածնություն",
  "Առողջություն",
  "Գեղեցկություն",
  "Սպորտ",
  "Աքսեսուարներ",
  "Հանգիստ",
];
const PLATFORMS = ["Օնլայն", "Օֆլայն"];

// social: f = facebook, i = instagram, w = website
const PARTNERS = [
  { name: "CEMI Café by Apicius Armenia", img: `${IMG}/17883543964959/304x140.png`, discount: "10%", type: "Զեղչ", category: "Սրճարաններ", social: "i" },
  { name: "ppls Dilijan", img: `${IMG}/17883546922591/304x140.png`, discount: "10%", type: "Զեղչ", category: "Հանգիստ", social: "fiw" },
  { name: "Villa3 Community Hub", img: `${IMG}/17883548008353/304x140.png`, discount: "10%", type: "Զեղչ", category: "Հանգիստ", social: "fi" },
  { name: "MiniMondo", img: `${IMG}/17927608252913/304x140.png`, discount: "", type: "Նվեր-քարտ", category: "Կենսակերպ", social: "fiw" },
  { name: "Chronograph", img: `${IMG}/17737342206664/304x140.png`, discount: "15%", type: "Զեղչ", category: "Աքսեսուարներ", social: "fi", cards: PREMIUM },
  { name: "Paul Armenia", img: `${IMG}/17737344773161/304x140.png`, discount: "10%", type: "Զեղչ", category: "Սրճարաններ", social: "fi" },
  { name: "Henderson", img: `${IMG}/17737343677733/304x140.png`, discount: "15%", type: "Զեղչ", category: "Նորածնություն", social: "fi" },
  { name: "Pullman", img: `${IMG}/17737342611081/304x140.png`, discount: "5%", type: "Զեղչ", category: "Ինտերիեր", social: "fi" },
  { name: "Burmunk", img: `${IMG}/17737344282891/304x140.png`, discount: "10%", type: "Զեղչ", category: "Աքսեսուարներ", social: "fi" },
  { name: "Seven Visions Resort & Places, The Dvin", img: `${IMG}/17737342267694/304x140.png`, discount: "20%", type: "Զեղչ", category: "Սրճարաններ", social: "fi", cards: PREMIUM },
  { name: "Body & Soul Fitness Center", img: `${IMG}/17737342096146/304x140.png`, discount: "20%", type: "Զեղչ", category: "Սպորտ", social: "fi" },
  { name: "TIME", img: `${IMG}/17737345099854/304x140.png`, discount: "10-15%", type: "Զեղչ", category: "Աքսեսուարներ", social: "fi", cards: PREMIUM },
  { name: "Mayrig", img: `${IMG}/17737345009308/304x140.png`, discount: "10-16%", type: "Cashback", category: "Սրճարաններ", social: "fi" },
  { name: "4u.am", img: `${IMG}/17737317337643/304x140.png`, discount: "10-20%", type: "Cashback", category: "Նվերներ", social: "fiw" },
  { name: "Ashley home", img: `${IMG}/17737344859315/304x140.png`, discount: "3.5%", type: "Cashback", category: "Ինտերիեր", social: "fiw" },
].map((p) => ({
  place: "Հայաստան",
  cards: ALL_CARDS,
  // եթե կայք ունի՝ նաև օնլայն է
  platform: p.social.includes("w") ? ["Օնլայն", "Օֆլայն"] : ["Օֆլայն"],
  ...p,
}));

const FAQ = [
  {
    q: "Ի՞նչ է Evoca Benefits-ը:",
    a: "Evoca Benefits-ը նոր նախագիծ է, որի շրջանակում Evoca բոլոր քարտապանները ստանում են բենեֆիթներ՝ զեղչեր, քեշբեքեր կամ այլ առավելություններ՝ 100-ից ավելի գործընկերների մոտ՝ պարզապես վճարելով իրենց Evoca քարտերով:",
  },
  { q: "Ի՞նչ բենեֆիթներից կարող են օգտվել Բանկի քարտապանները:", a: "" },
  { q: "Ինչպե՞ս օգտվել բենեֆիթներից:", a: "" },
  { q: "Քանի՞ անգամ է հնարավոր օգտվել Evoca բենեֆիթներից:", a: "" },
  { q: "Եթե տվյալ գործընկերոջ մոտ արդեն գործում են զեղչեր, Evoca բենեֆիթները կգործե՞ն:", a: "" },
  { q: "Evocabank-ի ո՞ր քարտերն ունեն բենեֆիթներ:", a: "" },
  { q: "Ինչպե՞ս պատվիրել Evoca քարտ:", a: "" },
  { q: "Ինչպե՞ս կարող է իմ բիզնեսը միանալ Evoca Benefits ծրագրին:", a: "" },
];

const SORTS = [
  { id: "new", label: "Նորերը" },
  { id: "az", label: "Ըստ այբուբենի" },
];

/* --------------------------- SMALL PARTS --------------------------- */

const Chevron = ({ open }) => (
  <svg
    className={`h-4 w-4 shrink-0 transition-transform ${open ? "" : "rotate-180"}`}
    viewBox="0 0 20 20"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
  >
    <path d="M5 12l5-5 5 5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const InfoDot = () => (
  <span
    className="ml-1 inline-flex h-3 w-3 items-center justify-center rounded-full border text-[8px] font-bold leading-none"
    style={{ borderColor: PURPLE, color: PURPLE }}
  >
    i
  </span>
);

function FilterGroup({ title, children, defaultOpen = true }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="rounded-lg border border-gray-200 bg-white p-3">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between text-left text-sm font-semibold text-gray-900"
      >
        {title}
        <Chevron open={open} />
      </button>
      {open && <div className="mt-3 space-y-2">{children}</div>}
    </div>
  );
}

function Check({ label, count, checked, onChange, type = "checkbox", name }) {
  return (
    <label className="flex cursor-pointer items-center gap-2 text-xs text-gray-700">
      <input
        type={type}
        name={name}
        checked={!!checked}
        onChange={onChange}
        className="h-3.5 w-3.5 border-gray-300 accent-[#6100e0]"
      />
      <span className="flex-1">{label}</span>
      {count !== undefined && (
        <span className="rounded bg-gray-100 px-1.5 text-[10px] text-gray-500">{count}</span>
      )}
    </label>
  );
}

function SocialIcons({ social }) {
  const base = "h-4 w-4 text-gray-800";
  return (
    <div className="flex items-center gap-2">
      {social.includes("f") && (
        <svg className={base} viewBox="0 0 24 24" fill="currentColor">
          <path d="M14 8V6.5c0-.8.2-1.2 1.3-1.2H17V2.2C16.6 2.1 15.6 2 14.6 2 12.1 2 10.5 3.5 10.5 6.2V8H8v3.4h2.5V22H14v-10.6h2.7L17 8h-3z" />
        </svg>
      )}
      {social.includes("i") && (
        <svg className={base} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="1" fill="currentColor" />
        </svg>
      )}
      {social.includes("w") && (
        <svg className={base} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" />
        </svg>
      )}
    </div>
  );
}

function PartnerCard({ p }) {
  const [broken, setBroken] = useState(false);
  return (
    <article className="overflow-hidden rounded-xl border border-gray-200 bg-white">
      {broken ? (
        <div className="flex h-[140px] items-center justify-center bg-neutral-800 px-4 text-center text-lg font-semibold text-white">
          {p.name}
        </div>
      ) : (
        <img
          src={p.img}
          alt={p.name}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setBroken(true)}
          className="h-[140px] w-full bg-neutral-800 object-cover"
        />
      )}
      <div className="flex min-h-[130px] flex-col justify-between p-3">
        <div>
          <h3 className="text-sm font-bold text-gray-900">
            {p.discount && <span style={{ color: PURPLE }}>{p.discount} </span>}
            {p.name}
          </h3>
          <p className="mt-3 flex items-center text-xs text-gray-800">
            {p.type}
            <InfoDot />
          </p>
        </div>
        <div className="mt-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="rounded-md border border-gray-200 px-2 py-1 text-[11px] text-gray-800">
              {p.category}
            </span>
            <span className="rounded-md border border-gray-200 px-1.5 py-1 text-gray-500">
              <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="2" y="5" width="20" height="14" rx="2" />
                <path d="M2 10h20" />
              </svg>
            </span>
          </div>
          <SocialIcons social={p.social} />
        </div>
      </div>
    </article>
  );
}

function Banner() {
  return (
    <div className="relative my-4 flex min-h-[145px] items-center overflow-hidden rounded-xl bg-gradient-to-r from-[#a04bff] via-[#7a22f0] to-[#10001f] p-6 text-white sm:p-8">
      <div className="relative z-10">
        <h2 className="text-3xl font-extrabold leading-[0.95] tracking-wide sm:text-4xl">
          EVOCA
          <br />
          BENEFITS
        </h2>
        <p className="mt-3 max-w-[270px] text-xs leading-snug">
          Մեկ քարտ, անսահմանափակ բենեֆիթներ: Պատվիրիր քո Evoca քարտը հիմա:
        </p>
      </div>
      <img
        src={CARD_WHITE}
        alt=""
        referrerPolicy="no-referrer"
        className="pointer-events-none absolute -right-2 top-0 hidden h-[130px] w-auto sm:block"
      />
      <img
        src={CARD_BLACK}
        alt=""
        referrerPolicy="no-referrer"
        className="pointer-events-none absolute right-10 top-8 hidden h-[120px] w-auto sm:block"
      />
    </div>
  );
}

/* ------------------------------ PAGE ------------------------------ */

const STEP = 9;

export default function Benefits() {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("new");
  const [filters, setFilters] = useState({
    cards: [],
    place: [],
    type: [],
    category: [],
    platform: [],
  });
  const [visible, setVisible] = useState(STEP);
  const [openFaq, setOpenFaq] = useState(0);

  const toggle = (key, value) => {
    setFilters((f) => ({
      ...f,
      [key]: f[key].includes(value) ? f[key].filter((x) => x !== value) : [...f[key], value],
    }));
    setVisible(STEP);
  };

  const hasFilters = query || Object.values(filters).some((a) => a.length);

  const clearAll = () => {
    setQuery("");
    setFilters({ cards: [], place: [], type: [], category: [], platform: [] });
    setVisible(STEP);
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = PARTNERS.filter((p) => {
      if (q && !p.name.toLowerCase().includes(q)) return false;
      if (filters.cards.length && !filters.cards.some((c) => p.cards.includes(c))) return false;
      if (filters.place.length && !filters.place.includes(p.place)) return false;
      if (filters.type.length && !filters.type.includes(p.type)) return false;
      if (filters.category.length && !filters.category.includes(p.category)) return false;
      if (filters.platform.length && !filters.platform.some((x) => p.platform.includes(x))) return false;
      return true;
    });
    if (sort === "az") {
      return [...list].sort((a, b) => a.name.localeCompare(b.name));
    }
    return list;
  }, [query, filters, sort]);

  const countOf = (key, value) =>
    PARTNERS.filter((p) => (Array.isArray(p[key]) ? p[key].includes(value) : p[key] === value)).length;

  const shown = filtered.slice(0, visible);
  const firstRow = shown.slice(0, 6);
  const rest = shown.slice(6);

  const group = (title, key, options, defaultOpen = true) => (
    <FilterGroup title={title} defaultOpen={defaultOpen}>
      {options.map((o) => (
        <Check
          key={o}
          label={o}
          count={countOf(key === "cards" ? "cards" : key, o)}
          checked={filters[key].includes(o)}
          onChange={() => toggle(key, o)}
        />
      ))}
    </FilterGroup>
  );

  return (
    <div className="min-h-screen bg-white font-sans text-gray-900">
      {/* Header */}
      <div className="mx-auto max-w-[1080px] px-4 pt-3">
        <header className="flex items-center justify-between rounded-3xl bg-white px-6 py-4 shadow-[0_2px_16px_rgba(0,0,0,0.08)]">
          <Link to="/" className="text-2xl font-bold tracking-tight text-gray-500">
            evoca<span className="font-light">BENEFITS</span>
          </Link>
          <div className="flex items-center gap-4">
            <button
              type="button"
              className="rounded-full px-4 py-2 text-xs font-semibold text-white hover:opacity-90"
              style={{ background: PURPLE }}
            >
              Պատվիրել քարտ
            </button>
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="9" />
              <path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" />
            </svg>
          </div>
        </header>
      </div>

      {/* Hero */}
      <section className="mx-auto max-w-[1080px] px-4 py-14 text-center">
        <h1 className="text-2xl font-semibold" style={{ color: PURPLE }}>
          Բացահայտիր Evoca քարտերի բենեֆիթները
        </h1>
        <div className="mt-4 flex flex-wrap justify-center gap-3 text-xs font-bold">
          {["VISA", "mastercard", "arca", "UnionPay"].map((s) => (
            <span key={s} className="rounded-full border border-gray-300 px-6 py-2 text-gray-700">
              {s}
            </span>
          ))}
        </div>
        <div className="mx-auto mt-14 flex max-w-[292px] items-center gap-2 rounded-full bg-gray-100 px-5 py-3">
          <svg className="h-4 w-4 text-gray-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="7" />
            <path d="M20 20l-4-4" strokeLinecap="round" />
          </svg>
          <input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setVisible(STEP);
            }}
            placeholder="Որոնել"
            className="w-full bg-transparent text-sm outline-none placeholder:text-gray-400"
          />
        </div>
      </section>

      {/* Filters + grid */}
      <main className="mx-auto grid max-w-[1080px] gap-6 px-4 lg:grid-cols-[190px_1fr]">
        <aside className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">Ֆիլտրեր</h2>
            {hasFilters && (
              <button
                type="button"
                onClick={clearAll}
                className="text-[11px] font-semibold hover:opacity-80"
                style={{ color: PURPLE }}
              >
                Մաքրել
              </button>
            )}
          </div>

          <FilterGroup title="Դասավորել">
            {SORTS.map((s) => (
              <Check
                key={s.id}
                type="radio"
                name="sort"
                label={s.label}
                checked={sort === s.id}
                onChange={() => setSort(s.id)}
              />
            ))}
          </FilterGroup>

          {group("Քարտատեսակ", "cards", ALL_CARDS)}
          {group("Վայր", "place", PLACES)}
          {group("Բենեֆիթ", "type", BENEFIT_TYPES)}
          {group("Ոլորտ", "category", CATEGORIES)}
          {group("Հարթակ", "platform", PLATFORMS)}
        </aside>

        <div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {firstRow.map((p) => (
              <PartnerCard key={p.name} p={p} />
            ))}
          </div>

          {filtered.length > 0 && <Banner />}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {rest.map((p) => (
              <PartnerCard key={p.name} p={p} />
            ))}
          </div>

          {filtered.length === 0 && (
            <div className="py-16 text-center text-sm text-gray-500">
              <p>Ոչինչ չգտնվեց</p>
              <button
                type="button"
                onClick={clearAll}
                className="mt-3 text-xs font-semibold"
                style={{ color: PURPLE }}
              >
                Մաքրել ֆիլտրերը
              </button>
            </div>
          )}

          {visible < filtered.length && (
            <div className="mt-8 text-center">
              <button
                type="button"
                onClick={() => setVisible(visible + STEP)}
                className="inline-flex items-center gap-1 text-xs font-semibold"
                style={{ color: PURPLE }}
              >
                Բեռնել ավելին
                <svg className="h-3 w-3 rotate-180" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M5 12l5-5 5 5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </div>
          )}
        </div>
      </main>

      {/* FAQ */}
      <section className="mx-auto mt-20 max-w-[1080px] px-4">
        <div className="rounded-3xl bg-white p-6 shadow-[0_2px_20px_rgba(0,0,0,0.08)]">
          <h2 className="mb-4 text-2xl font-bold">Հաճախ տրվող հարցեր</h2>
          <div className="space-y-2.5">
            {FAQ.map((item, i) => {
              const open = openFaq === i;
              return (
                <div
                  key={item.q}
                  className={`rounded-lg border px-4 py-3 ${open ? "border-[#9b5cf0]" : "border-gray-200"}`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(open ? -1 : i)}
                    className={`flex w-full items-center gap-3 text-left text-xs font-semibold ${
                      open ? "text-black" : "text-gray-500"
                    }`}
                  >
                    <span style={{ color: PURPLE }}>
                      <Chevron open={open} />
                    </span>
                    {item.q}
                  </button>
                  {open && item.a && (
                    <p className="mt-3 pl-7 text-xs leading-relaxed text-gray-700">{item.a}</p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-14 border-t border-purple-200">
        <div className="mx-auto flex max-w-[1080px] flex-col justify-between gap-8 px-4 py-10 sm:flex-row">
          <div>
            <div className="text-2xl font-bold tracking-tight text-gray-500">
              evoca<span className="font-light">BENEFITS</span>
            </div>
            <p className="mt-5 text-sm font-semibold">Կոնտակտային տվյալներ</p>
            <div className="mt-3 flex items-center gap-6 text-xs">
              <a href="tel:+37410605555" className="hover:opacity-80">
                +374 10 605555
              </a>
              <a href="#" className="hover:opacity-80">
                Կապ մեզ հետ
              </a>
            </div>
          </div>
          <div className="sm:text-right">
            <p className="text-xs font-semibold" style={{ color: PURPLE }}>
              Ներբեռնել EvocaTouch հավելվածը
            </p>
            <div className="mt-2 flex gap-2 sm:justify-end">
              <span className="rounded-md bg-black px-3 py-1.5 text-[10px] text-white">App Store</span>
              <span className="rounded-md bg-black px-3 py-1.5 text-[10px] text-white">Google Play</span>
            </div>
          </div>
        </div>
        <div className="py-4 text-xs font-semibold text-white" style={{ background: PURPLE }}>
          <div className="mx-auto max-w-[1080px] px-4">
            © 2026 EVOCABANK. ԲՈԼՈՐ ԻՐԱՎՈՒՆՔՆԵՐԸ ՊԱՇՏՊԱՆՎԱԾ ԵՆ
          </div>
        </div>
      </footer>
    </div>
  );
}