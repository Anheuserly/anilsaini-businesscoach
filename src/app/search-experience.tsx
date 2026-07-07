"use client";

import {
  BriefcaseBusiness,
  Camera,
  ChevronRight,
  CircleUserRound,
  ExternalLink,
  Grid3X3,
  MapPin,
  Menu,
  Mic,
  MoreHorizontal,
  Search,
  Settings2,
  Share2,
  ShoppingBag,
  Sparkles,
  Video,
  Volume2,
  X,
  XCircle,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { CSSProperties, FormEvent } from "react";
import { useMemo, useRef, useState } from "react";

import type { SearchVertical } from "@/lib/amcmep/types";

type SearchResultItem = {
  $id: string;
  title: string;
  url: string;
  domain: string;
  snippet: string;
  category?: string;
  brand?: string;
  price?: string;
  location?: string;
  mediaUrl?: string;
  mediaType?: string;
  contentType?: string;
  isService?: boolean;
  tags?: string[];
  views?: number;
  likes?: number;
  commentsCount?: number;
};

const coreServiceCatalog = [
  {
    title: "Fire Fighting Systems",
    summary: "Fire alarm, hydrant, sprinkler, suppression, extinguisher, pump, and safety compliance work.",
  },
  {
    title: "Plumbing Services",
    summary: "Leakage repair, fixtures, pipelines, valves, tanks, pumps, and commercial plumbing maintenance.",
  },
  {
    title: "Electrical Maintenance",
    summary: "Panels, wiring, DB checks, earthing, lighting, fault finding, load testing, and safety audits.",
  },
  {
    title: "HVAC Services",
    summary: "AC servicing, AHU/FCU maintenance, chillers, ventilation, ducting, cooling checks, and repairs.",
  },
  {
    title: "Generator & Backup Power Services",
    summary: "DG set checks, battery backup, ATS/AMF panels, fuel system checks, and emergency power readiness.",
  },
  {
    title: "Pump Room Services",
    summary: "Booster pumps, fire pumps, jockey pumps, control panels, pressure testing, and routine inspection.",
  },
  {
    title: "Water Supply & Drainage Systems",
    summary: "Water lines, drainage lines, STP/WTP coordination, sump/tank systems, and blockage resolution.",
  },
  {
    title: "AMC / Preventive Maintenance Management",
    summary: "Scheduled inspections, service logs, SLA tracking, breakdown response, and yearly AMC planning.",
  },
];

type SearchResultPayload = {
  documents: SearchResultItem[];
  latencyMs: number;
  source: "appwrite";
};

type SpeechRecognitionResultEvent = {
  results: ArrayLike<ArrayLike<{ transcript: string }>>;
};

type BrowserSpeechRecognition = {
  lang: string;
  interimResults: boolean;
  onstart: (() => void) | null;
  onend: (() => void) | null;
  onresult: ((event: SpeechRecognitionResultEvent) => void) | null;
  start: () => void;
};

type SpeechRecognitionConstructor = new () => BrowserSpeechRecognition;

type SidebarMode = "auto" | "open" | "closed";

type ServiceItem = {
  label: string;
  slug: string;
  icon: typeof Search;
  group: "Search & Discover" | "Account & Policy";
  vertical?: SearchVertical;
  headline: string;
  description: string;
  status: "Preview" | "Needs API" | "Needs backend";
  nextSteps: string[];
};

type CompanyPage = {
  label: string;
  slug: string;
  headline: string;
  description: string;
  points: string[];
};

const serviceItems: ServiceItem[] = [
  {
    label: "Search",
    slug: "search",
    icon: Search,
    group: "Search & Discover",
    vertical: "web",
    headline: "Unified web search",
    description: "Search homepage, result ranking, AI overview, organic links, and knowledge panel.",
    status: "Preview",
    nextSteps: ["Keep the public homepage focused", "Show only indexed business and service results", "Send app login to app.amcmep.in"],
  },
  {
    label: "Businesses",
    slug: "businesses",
    icon: BriefcaseBusiness,
    group: "Search & Discover",
    vertical: "businesses",
    headline: "Business discovery",
    description: "Search registered businesses, linked websites, categories, service areas, and verified profiles.",
    status: "Preview",
    nextSteps: ["Load administrator businesses", "Show verified service areas", "Link to the external app when login is needed"],
  },
  {
    label: "Marketplace",
    slug: "marketplace",
    icon: ShoppingBag,
    group: "Search & Discover",
    vertical: "marketplace",
    headline: "AMC MEP 24x7 Marketplace",
    description: "Products, services, partner-managed catalogs, offers, and enquiry-ready business results.",
    status: "Preview",
    nextSteps: ["Read marketplace listings", "Keep product discovery public", "Move purchase/login flows to app.amcmep.in"],
  },
  {
    label: "Services",
    slug: "services",
    icon: Settings2,
    group: "Search & Discover",
    headline: "MEP service catalog",
    description: "Fire fighting, plumbing, electrical, HVAC, pump room, drainage, generator, and AMC service request flows.",
    status: "Preview",
    nextSteps: ["Submit requests to serviceRequest", "Route requests to administrators", "Assign providers and track status"],
  },
  {
    label: "Delete Account",
    slug: "delete-account",
    icon: XCircle,
    group: "Account & Policy",
    headline: "Delete your AMC MEP 24x7 account",
    description: "Public account deletion request page for users who created an account in the AMC MEP 24x7 One app.",
    status: "Preview",
    nextSteps: ["Verify the user by contact details", "Mark the userData row deleted", "Hide related app data"],
  },
  {
    label: "Open App",
    slug: "open-app",
    icon: ExternalLink,
    group: "Account & Policy",
    headline: "AMC MEP app workspace",
    description: "Login, dashboard, chat, and account tools live on the app subdomain.",
    status: "Preview",
    nextSteps: ["Open app.amcmep.in", "Keep this repository public-search only", "Use separate repositories for other subdomains"],
  },
];

const sidebarGroups = [
  "Search & Discover",
  "Account & Policy",
].map((title) => ({
  title,
  items: serviceItems.filter((item) => item.group === title),
}));

const tabs: Array<{ label: string; value: SearchVertical | "all" | "more"; icon: typeof Search }> = [
  { label: "All", value: "all", icon: Search },
  { label: "Businesses", value: "businesses", icon: BriefcaseBusiness },
  { label: "Marketplace", value: "marketplace", icon: ShoppingBag },
  { label: "Services", value: "services", icon: Settings2 },
];

const appTheme = {
  "--app-bg": "#f7f9fc",
  "--app-fg": "#142033",
  "--app-muted": "#64748b",
  "--app-panel": "rgba(255, 255, 255, 0.82)",
  "--app-panel-strong": "rgba(255, 255, 255, 0.96)",
  "--app-border": "rgba(15, 23, 42, 0.12)",
  "--app-accent": "#2563eb",
  "--app-accent-2": "#0891b2",
  "--app-link": "#1457c7",
  "--app-grid": "rgba(37, 99, 235, 0.055)",
  "--app-glow-a": "rgba(37, 99, 235, 0.08)",
  "--app-glow-b": "rgba(8, 145, 178, 0.08)",
} as CSSProperties;

const companyPages: CompanyPage[] = [
  {
    label: "Know",
    slug: "know",
    headline: "Know AMC MEP 24x7",
    description: "A search-first platform for MEP services, businesses, partner-managed marketplace listings, and connected customer workflows.",
    points: ["Business discovery and verified listings", "Marketplace search for products and services", "Domain Connect for business websites and profiles"],
  },
  {
    label: "Contact",
    slug: "contact",
    headline: "Contact AMC MEP 24x7",
    description: "Central contact routes for service enquiries, business listings, marketplace participation, and platform support.",
    points: ["Customer enquiries", "Business onboarding", "Marketplace and Domain Connect support"],
  },
  {
    label: "Careers",
    slug: "careers",
    headline: "Careers at AMC MEP 24x7",
    description: "Future hiring space for operations, field support, marketplace onboarding, engineering, and customer success.",
    points: ["Operations and support", "Business onboarding", "Technology and product roles"],
  },
  {
    label: "Location",
    slug: "location",
    headline: "Locations and Service Areas",
    description: "A place for AMC MEP 24x7 locations, service coverage, map search, and local business availability.",
    points: ["Local business search", "Map-ready service areas", "Regional marketplace availability"],
  },
  {
    label: "Privacy",
    slug: "privacy",
    headline: "Privacy Policy",
    description: "Privacy commitments for search users, clients, administrators, partners, and marketplace participants.",
    points: ["Search privacy controls", "Business data protection", "Domain ownership verification safety"],
  },
  {
    label: "Terms",
    slug: "terms",
    headline: "Terms of Service",
    description: "Terms for using AMC MEP 24x7 search, business profiles, marketplace, partner tools, and Domain Connect.",
    points: ["Acceptable platform use", "Business and partner responsibilities", "Marketplace and custom domain rules"],
  },
];

const suggestions = [
  "Find electrical contractors near me",
  "Search local businesses",
  "Industrial suppliers",
  "Building materials marketplace",
  "Website design providers",
  "Business registration services",
  "Plumbing services near me",
  "Solar installation companies",
  "site:amcmep.in marketplace",
];

const searchModes: Array<{ label: string; value: SearchVertical; icon: typeof Search }> = [
  { label: "All", value: "web", icon: Search },
  { label: "Businesses", value: "businesses", icon: BriefcaseBusiness },
  { label: "Marketplace", value: "marketplace", icon: ShoppingBag },
  { label: "Services", value: "services", icon: Settings2 },
];

function LogoMark({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-2">
      <span className={`amcmep-brand-text font-black leading-none ${compact ? "text-3xl" : "text-[clamp(4.75rem,10vw,8.75rem)]"}`}>
        A
      </span>
      {compact ? (
        <span className="min-w-0 text-lg font-semibold text-[var(--app-fg)] sm:text-xl">
          AMC MEP <span className="text-[var(--app-accent)]">24x7</span>
        </span>
      ) : null}
    </div>
  );
}

function getHref({ query, vertical, theme }: { query?: string; vertical?: string; theme: string }) {
  const params = new URLSearchParams();
  if (query) params.set("q", query);
  if (vertical) params.set("vertical", vertical);
  params.set("theme", theme);
  return `/?${params.toString()}`;
}

function getServiceHref(service: ServiceItem, theme: string) {
  if (service.slug === "search") return getHref({ theme, vertical: "web" });
  if (service.slug === "delete-account") return "/delete-account";
  if (service.slug === "open-app") return "https://app.amcmep.in";
  if (service.vertical) return getHref({ theme, vertical: service.vertical });
  const params = new URLSearchParams();
  params.set("theme", theme);
  return `/services/${service.slug}?${params.toString()}`;
}

function getServiceBySlug(slug: string) {
  return serviceItems.find((item) => item.slug === slug);
}

function getCompanyPageBySlug(slug: string) {
  return companyPages.find((item) => item.slug === slug);
}

function getCompanyHref(slug: string, theme: string) {
  const params = new URLSearchParams();
  params.set("theme", theme);
  return `/${slug}?${params.toString()}`;
}

function getSourceLabel() {
  return "live index";
}

function getOverviewBullets(query: string, results: SearchResultItem[]) {
  const firstDomain = results[0]?.domain ?? "the current index";
  return [
    `${query} is being interpreted from context, available indexed pages, and the selected vertical.`,
    `Top visible source: ${firstDomain}. AMCMEP should attach citations to every factual claim in production.`,
    "Ranking combines semantic match, freshness, authority, region, language, and safe-search policy.",
  ];
}

function Sidebar({
  mode,
  themeId,
  activeService,
  activeVertical,
  onClose,
}: {
  mode: SidebarMode;
  themeId: string;
  activeService: string;
  activeVertical: SearchVertical;
  onClose: () => void;
}) {
  const isMobileOverlayOpen = mode === "open";
  const sidebarClass =
    mode === "closed"
      ? "hidden -translate-x-[110%]"
      : mode === "open"
        ? "flex translate-x-0"
        : "hidden translate-x-0 lg:flex";

  return (
    <>
      <button
        aria-label="Close sidebar overlay"
        className={`fixed inset-0 z-20 bg-black/55 transition lg:hidden ${isMobileOverlayOpen ? "block" : "hidden"}`}
        onClick={onClose}
      />
      <aside
        className={`fixed left-2 top-2 z-30 h-[calc(100vh-16px)] w-[270px] flex-col rounded-xl border border-[var(--app-border)] bg-[var(--app-panel)] p-3 shadow-2xl shadow-black/30 backdrop-blur-2xl transition-transform ${sidebarClass}`}
      >
        <div className="flex items-center justify-between px-3 py-2">
          <LogoMark compact />
          <button
            className="grid size-8 place-items-center rounded-md text-[var(--app-muted)] transition hover:bg-white/10 hover:text-[var(--app-fg)]"
            aria-label="Close navigation"
            onClick={onClose}
          >
            <X size={20} />
          </button>
        </div>
        <nav className="no-scrollbar mt-4 flex-1 overflow-y-auto pr-1">
          {sidebarGroups.map((group) => (
            <section key={group.title} className="mb-5">
              <h2 className="px-3 pb-1.5 text-[10px] font-medium uppercase text-[var(--app-muted)]">{group.title}</h2>
              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active =
                    (item.slug === "search" && !activeService && activeVertical === "web") ||
                    item.slug === activeService ||
                    (!!item.vertical && item.vertical === activeVertical && !activeService);
                  return (
                    <Link
                      key={item.label}
                      href={getServiceHref(item, themeId)}
                      onClick={onClose}
                      className={`flex h-8 items-center gap-3 rounded-lg px-3 text-[13px] transition ${
                        active
                          ? "bg-[color-mix(in_srgb,var(--app-accent)_18%,transparent)] text-[var(--app-fg)]"
                          : "text-[var(--app-muted)] hover:bg-white/8 hover:text-[var(--app-fg)]"
                      }`}
                    >
                      <Icon size={17} strokeWidth={1.8} />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            </section>
          ))}
        </nav>
        <Link className="mt-2 flex h-12 items-center justify-between border-t border-[var(--app-border)] px-3 pt-3 text-sm text-[var(--app-muted)] transition hover:text-[var(--app-fg)]" href={`/?service=all&theme=${themeId}`} onClick={onClose}>
          <span className="flex items-center gap-3">
            <Grid3X3 size={16} />
            Open search
          </span>
          <ChevronRight size={17} />
        </Link>
      </aside>
    </>
  );
}

function SkeletonResults() {
  return (
    <div className="space-y-4">
      {[0, 1, 2].map((item) => (
        <div key={item} className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-panel)] p-5">
          <div className="h-4 w-40 animate-pulse rounded bg-white/10" />
          <div className="mt-4 h-6 w-2/3 animate-pulse rounded bg-white/10" />
          <div className="mt-3 h-4 w-full animate-pulse rounded bg-white/10" />
          <div className="mt-2 h-4 w-4/5 animate-pulse rounded bg-white/10" />
        </div>
      ))}
    </div>
  );
}

function NoResults({ query }: { query: string }) {
  return (
    <div className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-panel)] p-8 text-center">
      <Search className="mx-auto text-[var(--app-muted)]" size={32} />
      <h2 className="mt-4 text-xl font-semibold">No results found</h2>
      <p className="mt-2 text-sm text-[var(--app-muted)]">
        Try fewer words, check spelling, or switch verticals for “{query}”.
      </p>
    </div>
  );
}

function VerticalPreview({
  vertical,
  documents,
}: {
  vertical: SearchVertical;
  documents: SearchResultItem[];
}) {
  if (vertical === "images") {
    return (
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
        {documents.map((doc, index) => (
          <a key={doc.$id} href={doc.url} className="group aspect-[4/3] rounded-2xl border border-[var(--app-border)] bg-[var(--app-panel)] p-4">
            <div className="grid h-full place-items-center rounded-xl bg-gradient-to-br from-[var(--app-accent)] to-[var(--app-accent-2)] text-4xl font-black text-white">
              {doc.title.charAt(0) || index + 1}
            </div>
            <p className="mt-2 truncate text-sm text-[var(--app-muted)]">{doc.title}</p>
          </a>
        ))}
      </div>
    );
  }

  if (vertical === "videos") {
    return (
      <div className="space-y-4">
        {documents.map((doc) => (
          <a key={doc.$id} href={doc.url} className="flex gap-4 rounded-2xl border border-[var(--app-border)] bg-[var(--app-panel)] p-4">
            <div className="grid aspect-video w-40 shrink-0 place-items-center rounded-xl bg-white/8">
              <Video />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-[var(--app-link)]">{doc.title}</h2>
              <p className="mt-2 text-sm text-[var(--app-muted)]">{doc.snippet}</p>
            </div>
          </a>
        ))}
      </div>
    );
  }

  if (vertical === "news") {
    return (
      <div className="space-y-4">
        {documents.map((doc) => (
          <article key={doc.$id} className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-panel)] p-5">
            <span className="text-xs uppercase text-[var(--app-accent)]">Breaking context</span>
            <h2 className="mt-2 text-xl font-semibold text-[var(--app-link)]">{doc.title}</h2>
            <p className="mt-2 text-sm leading-6 text-[var(--app-muted)]">{doc.snippet}</p>
          </article>
        ))}
      </div>
    );
  }

  if (vertical === "maps") {
    return (
      <div className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-panel)] p-5">
        <div className="grid h-64 place-items-center rounded-xl border border-[var(--app-border)] bg-[radial-gradient(circle_at_50%_50%,var(--app-glow-a),transparent_42%)]">
          <div className="text-center">
            <MapPin className="mx-auto text-[var(--app-accent)]" size={38} />
            <h2 className="mt-3 text-xl font-semibold">Map results preview</h2>
            <p className="mt-2 max-w-md text-sm text-[var(--app-muted)]">
              Connect geocoding and places data to render real map pins, routes, and local cards.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return null;
}

export function SearchExperience({
  initialQuery,
  initialVertical,
  initialTheme,
  initialService,
  results,
}: {
  initialQuery: string;
  initialVertical: SearchVertical;
  initialTheme: string;
  initialService: string;
  results: SearchResultPayload | null;
}) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState(initialQuery);
  const [sidebarMode, setSidebarMode] = useState<SidebarMode>("auto");
  const [signInOpen, setSignInOpen] = useState(false);
  const [accountEmail, setAccountEmail] = useState(() => {
    if (typeof window === "undefined") return "";
    return window.localStorage.getItem("amcmep-account-email") ?? "";
  });
  const [isListening, setIsListening] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [imageName, setImageName] = useState("");
  const themeId = initialTheme || "daylight";
  const [suggestOpen, setSuggestOpen] = useState(false);
  const vertical = initialVertical;
  const docs = results?.documents ?? [];
  const activeService = getServiceBySlug(initialService);
  const activeCompanyPage = getCompanyPageBySlug(initialService);
  const isDirectoryVertical =
    vertical === "businesses" ||
    vertical === "marketplace" ||
    vertical === "products" ||
    vertical === "shopping";
  const showResults = Boolean(initialQuery.trim()) || (isDirectoryVertical && results);
  const displayQuery =
    initialQuery.trim() ||
    (vertical === "marketplace"
      ? "AMC MEP 24x7 Marketplace"
      : vertical === "businesses"
        ? "AMC MEP 24x7 Businesses"
        : vertical === "products"
          ? "Products"
          : vertical === "services"
            ? "Services"
            : vertical === "shopping"
              ? "Shopping"
              : "");
  const showDirectory = !initialQuery.trim() && isDirectoryVertical && results;

  const filteredSuggestions = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return suggestions
      .filter((item) => !needle || item.toLowerCase().includes(needle))
      .slice(0, 5);
  }, [query]);

  function navigate(nextQuery = query, nextVertical: string = vertical, nextTheme = themeId) {
    setIsLoading(true);
    router.push(getHref({ query: nextQuery.trim(), vertical: nextVertical, theme: nextTheme }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!query.trim()) return;
    navigate(query, vertical, themeId);
  }

  function startVoiceSearch() {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setQuery("voice search is not supported in this browser");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.interimResults = false;
    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onresult = (event: SpeechRecognitionResultEvent) => {
      const spoken = event.results[0]?.[0]?.transcript ?? "";
      setQuery(spoken);
      if (spoken) navigate(spoken, vertical, themeId);
    };
    recognition.start();
  }

  function handleImagePick(file?: File) {
    if (!file) return;
    setImageName(file.name);
    setQuery(`visual search: ${file.name}`);
    navigate(`visual search: ${file.name}`, "images", themeId);
  }

  const shellStyle = appTheme;

  return (
    <main style={shellStyle} className="relative min-h-screen overflow-x-hidden bg-[var(--app-bg)] text-[var(--app-fg)]">
      <div className="app-bg-layer" />
      <div className="app-grid-layer" />
      <Sidebar
        mode={sidebarMode}
        themeId={themeId}
        activeService={initialService}
        activeVertical={vertical}
        onClose={() => setSidebarMode("closed")}
      />

      <div className={`relative z-10 flex min-h-screen flex-col transition-[padding] duration-300 ${sidebarMode === "closed" ? "" : "lg:pl-[300px]"}`}>
        <header className="flex h-20 items-center justify-between px-5 sm:px-9">
          <div className="flex items-center gap-4">
            <button className="grid size-11 place-items-center rounded-lg text-[var(--app-muted)] transition hover:bg-white/10 hover:text-[var(--app-fg)]" aria-label="Open menu" onClick={() => setSidebarMode("open")}>
              <Menu size={25} />
            </button>
            <div className="lg:hidden">
              <LogoMark compact />
            </div>
          </div>
          <div className="flex items-center gap-3 sm:gap-5">
            <nav className="hidden items-center gap-1 text-sm font-medium text-[var(--app-muted)] lg:flex">
              {companyPages.slice(0, 4).map((item) => (
                <Link key={item.slug} href={getCompanyHref(item.slug, themeId)} className="rounded-full px-3 py-2 transition hover:bg-white hover:text-[var(--app-fg)]">
                  {item.label}
                </Link>
              ))}
            </nav>
            <Link className="rounded-xl bg-[var(--app-fg)] px-4 py-2.5 text-sm font-medium text-white shadow-lg shadow-slate-200 transition hover:scale-[1.02] sm:px-5 sm:py-3" href="https://app.amcmep.in">
              Open app
            </Link>
          </div>
        </header>

        {showDirectory ? (
          <DirectoryInterface
            title={displayQuery}
            vertical={vertical}
            documents={docs}
            latencyMs={results?.latencyMs ?? 0}
            themeId={themeId}
          />
        ) : showResults ? (
          <>
            <section className="px-5 pb-16 pt-3 sm:px-9">
              <div className="mx-auto max-w-[1500px]">
              <div className="flex flex-col gap-5 border-b border-[var(--app-border)] pb-5 xl:flex-row xl:items-center">
                <Link href="/" className="hidden items-center gap-2 xl:flex">
                  <LogoMark compact />
                </Link>
                <SearchForm
                  query={query}
                  setQuery={setQuery}
                  vertical={vertical}
                  themeId={themeId}
                  suggestOpen={suggestOpen}
                  setSuggestOpen={setSuggestOpen}
                  suggestions={filteredSuggestions}
                  onSubmit={handleSubmit}
                  onVoice={startVoiceSearch}
                  onImage={() => fileInputRef.current?.click()}
                  onClear={() => navigate("", "web", themeId)}
                  isListening={isListening}
                />
              </div>
              <ResultsTabs query={initialQuery} vertical={vertical} themeId={themeId} />
              <div className="grid gap-8 pt-9 xl:grid-cols-[minmax(0,820px)_420px]">
                <section>
                  {isLoading ? (
                    <SkeletonResults />
                  ) : docs.length === 0 ? (
                    <NoResults query={displayQuery} />
                  ) : (
                    <>
                      <AiOverview query={displayQuery} results={docs} />
                      <div className="mt-7 border-t border-[var(--app-border)] pt-7">
                        <p className="mb-5 text-sm text-[var(--app-muted)]">
                          About {docs.length} results from the {getSourceLabel()} in {results?.latencyMs ?? 0}ms
                        </p>
                        <VerticalPreview vertical={vertical} documents={docs} />
                        {vertical === "businesses" ||
                        vertical === "marketplace" ||
                        vertical === "products" ||
                        vertical === "services" ? (
                          <BusinessMarketplaceResults documents={docs} vertical={vertical} />
                        ) : vertical === "web" ||
                        vertical === "shopping" ||
                        vertical === "scholar" ||
                        vertical === "finance" ? (
                          <OrganicResults documents={docs} />
                        ) : null}
                      </div>
                    </>
                  )}
                </section>
                <KnowledgePanel query={displayQuery} documents={docs} themeId={themeId} />
              </div>
              </div>
            </section>
          </>
        ) : initialService === "all" ? (
          <AllServicesDashboard themeId={themeId} />
        ) : initialService === "videos" && results ? (
          <VideoFeedDashboard documents={docs} latencyMs={results.latencyMs} themeId={themeId} />
        ) : activeCompanyPage ? (
          <CompanyPageDashboard page={activeCompanyPage} themeId={themeId} />
        ) : activeService ? (
          <ServiceDashboard service={activeService} themeId={themeId} />
        ) : (
          <HomeSearch
            query={query}
            setQuery={setQuery}
            vertical={vertical}
            themeId={themeId}
            suggestOpen={suggestOpen}
            setSuggestOpen={setSuggestOpen}
            suggestions={filteredSuggestions}
            onSubmit={handleSubmit}
            onVoice={startVoiceSearch}
            onImage={() => fileInputRef.current?.click()}
            isListening={isListening}
          />
        )}
      </div>

      <input
        ref={fileInputRef}
        className="hidden"
        type="file"
        accept="image/*"
        onChange={(event) => handleImagePick(event.target.files?.[0])}
      />
      {imageName ? <div className="sr-only">Selected image: {imageName}</div> : null}
      {signInOpen ? (
        <SignInModal
          accountEmail={accountEmail}
          onClose={() => setSignInOpen(false)}
          onSignIn={(email) => {
            window.localStorage.setItem("amcmep-account-email", email);
            setAccountEmail(email);
            setSignInOpen(false);
          }}
          onSignOut={() => {
            window.localStorage.removeItem("amcmep-account-email");
            setAccountEmail("");
            setSignInOpen(false);
          }}
        />
      ) : null}
    </main>
  );
}

function ServiceDashboard({ service, themeId }: { service: ServiceItem; themeId: string }) {
  if (service.slug === "domain-connect") {
    return <DomainConnectDashboard themeId={themeId} />;
  }

  if (service.slug === "services") {
    return <ServiceCatalogDashboard themeId={themeId} />;
  }

  const Icon = service.icon;

  return (
    <>
      <section className="px-5 pb-16 pt-8 sm:px-9">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-col gap-6 rounded-3xl border border-[var(--app-border)] bg-[var(--app-panel)] p-6 backdrop-blur-xl md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-5">
              <div className="grid size-16 place-items-center rounded-2xl bg-gradient-to-br from-[var(--app-accent)] to-[var(--app-accent-2)] text-white shadow-lg shadow-black/20">
                <Icon size={30} />
              </div>
              <div>
                <p className="text-sm text-[var(--app-muted)]">{service.group}</p>
                <h1 className="mt-1 text-3xl font-semibold">{service.headline}</h1>
              </div>
            </div>
            <span className="w-fit rounded-full border border-[var(--app-border)] bg-white/[0.04] px-4 py-2 text-sm text-[var(--app-muted)]">
              {service.status}
            </span>
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
            <section className="rounded-3xl border border-[var(--app-border)] bg-[var(--app-panel)] p-6 backdrop-blur-xl">
              <h2 className="text-xl font-semibold">Overview</h2>
              <p className="mt-3 max-w-3xl text-base leading-7 text-[var(--app-muted)]">{service.description}</p>
              <div className="mt-6 grid gap-3 sm:grid-cols-3">
                {["Interface", "Data layer", "Production API"].map((item, index) => (
                  <div key={item} className="rounded-2xl border border-[var(--app-border)] bg-white/[0.035] p-4">
                    <p className="text-sm font-medium">{item}</p>
                    <p className="mt-2 text-xs leading-5 text-[var(--app-muted)]">
                      {index === 0 ? "Ready for UI preview." : index === 1 ? "Needs collections and seed data." : "Needs service integration."}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            <aside className="rounded-3xl border border-[var(--app-border)] bg-[var(--app-panel)] p-6 backdrop-blur-xl">
              <h2 className="text-xl font-semibold">To make it work</h2>
              <ul className="mt-4 space-y-3">
                {service.nextSteps.map((step) => (
                  <li key={step} className="flex gap-3 text-sm leading-6 text-[var(--app-muted)]">
                    <span className="mt-2 size-1.5 shrink-0 rounded-full bg-[var(--app-accent)]" />
                    {step}
                  </li>
                ))}
              </ul>
              {service.vertical ? (
                <Link
                  href={getServiceHref(service, themeId)}
                  className="mt-6 flex h-11 items-center justify-center rounded-xl bg-gradient-to-br from-[var(--app-accent)] to-[var(--app-accent-2)] text-sm font-semibold text-white"
                >
                  Open {service.label} results
                </Link>
              ) : null}
            </aside>
          </div>
        </div>
      </section>
      <SiteFooter themeId={themeId} />
    </>
  );
}

function ServiceCatalogDashboard({ themeId }: { themeId: string }) {
  const [selectedService, setSelectedService] = useState(coreServiceCatalog[0]?.title ?? "");
  const [formState, setFormState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [message, setMessage] = useState("");

  async function submitServiceRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormState("saving");
    setMessage("");

    const formData = new FormData(event.currentTarget);
    const payload = {
      serviceType: String(formData.get("serviceType") ?? ""),
      name: String(formData.get("name") ?? ""),
      phone: String(formData.get("phone") ?? ""),
      email: String(formData.get("email") ?? ""),
      city: String(formData.get("city") ?? ""),
      address: String(formData.get("address") ?? ""),
      notes: String(formData.get("notes") ?? ""),
    };

    const response = await fetch("/api/service-requests", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const result = (await response.json()) as { requestId?: string; error?: string };

    if (!response.ok) {
      setFormState("error");
      setMessage(result.error ?? "Could not save service request.");
      return;
    }

    event.currentTarget.reset();
    setSelectedService(coreServiceCatalog[0]?.title ?? "");
    setFormState("saved");
    setMessage(`Service request saved: ${result.requestId}`);
  }

  return (
    <>
      <section className="px-5 pb-16 pt-8 sm:px-9">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_420px]">
            <section>
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--app-accent)]">AMC MEP 24x7 Services</p>
              <h1 className="mt-3 text-4xl font-semibold tracking-tight">MEP service catalog</h1>
              <p className="mt-4 max-w-3xl text-base leading-7 text-[var(--app-muted)]">
                Choose the service you need and submit a real service request into Appwrite. This page is for service discovery, not marketplace products.
              </p>
              <div className="mt-8 grid gap-4 sm:grid-cols-2">
                {coreServiceCatalog.map((item) => (
                  <button
                    key={item.title}
                    onClick={() => setSelectedService(item.title)}
                    className={`rounded-2xl border p-5 text-left shadow-sm transition ${
                      selectedService === item.title
                        ? "border-[var(--app-accent)] bg-white"
                        : "border-[var(--app-border)] bg-white/80 hover:border-[var(--app-accent)]"
                    }`}
                  >
                    <span className="grid size-10 place-items-center rounded-xl bg-blue-50 text-[var(--app-accent)]">
                      <Settings2 size={18} />
                    </span>
                    <h2 className="mt-4 text-lg font-semibold">{item.title}</h2>
                    <p className="mt-2 text-sm leading-6 text-[var(--app-muted)]">{item.summary}</p>
                  </button>
                ))}
              </div>
            </section>

            <aside className="h-fit rounded-2xl border border-[var(--app-border)] bg-white/90 p-6 shadow-sm">
              <h2 className="text-xl font-semibold">Request service</h2>
              <form className="mt-5 grid gap-4" onSubmit={submitServiceRequest}>
                <label className="grid gap-2 text-sm font-medium">
                  Service
                  <select
                    name="serviceType"
                    value={selectedService}
                    onChange={(event) => setSelectedService(event.target.value)}
                    className="h-11 rounded-xl border border-[var(--app-border)] bg-white px-3 text-sm outline-none focus:border-[var(--app-accent)]"
                  >
                    {coreServiceCatalog.map((item) => (
                      <option key={item.title} value={item.title}>{item.title}</option>
                    ))}
                  </select>
                </label>
                <label className="grid gap-2 text-sm font-medium">
                  Name
                  <input name="name" required className="h-11 rounded-xl border border-[var(--app-border)] bg-white px-3 outline-none focus:border-[var(--app-accent)]" />
                </label>
                <label className="grid gap-2 text-sm font-medium">
                  Phone
                  <input name="phone" required className="h-11 rounded-xl border border-[var(--app-border)] bg-white px-3 outline-none focus:border-[var(--app-accent)]" />
                </label>
                <label className="grid gap-2 text-sm font-medium">
                  Email
                  <input name="email" type="email" className="h-11 rounded-xl border border-[var(--app-border)] bg-white px-3 outline-none focus:border-[var(--app-accent)]" />
                </label>
                <label className="grid gap-2 text-sm font-medium">
                  City
                  <input name="city" className="h-11 rounded-xl border border-[var(--app-border)] bg-white px-3 outline-none focus:border-[var(--app-accent)]" />
                </label>
                <label className="grid gap-2 text-sm font-medium">
                  Address
                  <input name="address" className="h-11 rounded-xl border border-[var(--app-border)] bg-white px-3 outline-none focus:border-[var(--app-accent)]" />
                </label>
                <label className="grid gap-2 text-sm font-medium">
                  Notes
                  <textarea name="notes" rows={4} className="rounded-xl border border-[var(--app-border)] bg-white px-3 py-3 outline-none focus:border-[var(--app-accent)]" />
                </label>
                <button disabled={formState === "saving"} className="h-11 rounded-xl bg-[var(--app-fg)] text-sm font-semibold text-white disabled:opacity-60">
                  {formState === "saving" ? "Saving..." : "Submit request"}
                </button>
                {message ? (
                  <p className={`text-sm ${formState === "error" ? "text-red-600" : "text-emerald-700"}`}>{message}</p>
                ) : null}
              </form>
            </aside>
          </div>
        </div>
      </section>
      <SiteFooter themeId={themeId} />
    </>
  );
}

function VideoFeedDashboard({ documents, latencyMs, themeId }: { documents: SearchResultItem[]; latencyMs: number; themeId: string }) {
  return (
    <>
      <section className="px-5 pb-16 pt-8 sm:px-9">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col gap-3 border-b border-[var(--app-border)] pb-6">
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--app-accent)]">AMC MEP 24x7 Videos</p>
            <h1 className="text-4xl font-semibold tracking-tight">Feed media posts</h1>
            <p className="max-w-3xl text-sm leading-6 text-[var(--app-muted)]">
              Loaded from Appwrite feed collection 68a361040001a07e0b58. If there are no feed rows, this page stays empty.
            </p>
            <p className="text-sm text-[var(--app-muted)]">{documents.length} posts from live index in {latencyMs}ms</p>
          </div>

          {documents.length === 0 ? (
            <div className="mt-8 rounded-2xl border border-[var(--app-border)] bg-white/80 p-10 text-center">
              <Video className="mx-auto text-[var(--app-muted)]" size={34} />
              <h2 className="mt-4 text-xl font-semibold">No feed posts found</h2>
            </div>
          ) : (
            <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {documents.map((item) => (
                <article key={item.$id} className="overflow-hidden rounded-2xl border border-[var(--app-border)] bg-white/90 shadow-sm">
                  {item.mediaUrl ? (
                    <div className="aspect-video bg-slate-100 bg-cover bg-center" style={{ backgroundImage: `url("${item.mediaUrl}")` }} />
                  ) : null}
                  <div className="p-5">
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--app-accent)]">{item.mediaType || item.contentType || "feed"}</p>
                    <h2 className="mt-2 line-clamp-2 text-lg font-semibold">{item.title}</h2>
                    {item.snippet ? <p className="mt-3 text-sm leading-6 text-[var(--app-muted)]">{item.snippet}</p> : null}
                    <div className="mt-4 flex gap-4 text-xs text-[var(--app-muted)]">
                      {typeof item.likes === "number" ? <span>{item.likes} likes</span> : null}
                      {typeof item.commentsCount === "number" ? <span>{item.commentsCount} comments</span> : null}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
      <SiteFooter themeId={themeId} />
    </>
  );
}

function DomainConnectDashboard({ themeId }: { themeId: string }) {
  const dnsRows = [
    { type: "TXT", name: "_amcmep-verify", value: "amcmep-site-verification=UNIQUE_TOKEN" },
    { type: "CNAME", name: "www", value: "cname.amcmep.in" },
  ];

  return (
    <>
      <section className="px-5 pb-16 pt-8 sm:px-9">
        <div className="mx-auto max-w-6xl">
        <div className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-panel)] p-6 backdrop-blur-xl">
          <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-sm text-[var(--app-muted)]">AMC MEP 24x7 Business</p>
              <h1 className="mt-1 text-3xl font-semibold">AMC MEP 24x7 Domain Connect</h1>
              <p className="mt-3 max-w-3xl text-sm leading-6 text-[var(--app-muted)]">
                Connect a business website, AMC MEP 24x7 subdomain, or custom domain to a verified business profile, store, catalog, or marketplace page.
              </p>
            </div>
            <Link
              href={getHref({ vertical: "businesses", theme: themeId })}
              className="flex h-11 w-fit items-center justify-center rounded-xl bg-gradient-to-br from-[var(--app-accent)] to-[var(--app-accent-2)] px-5 text-sm font-semibold text-white"
            >
              Search businesses
            </Link>
          </div>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
          <section className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-panel)] p-6 backdrop-blur-xl">
            <h2 className="text-xl font-semibold">DNS records businesses add</h2>
            <div className="mt-5 overflow-hidden rounded-xl border border-[var(--app-border)]">
              {dnsRows.map((row) => (
                <div key={row.type + row.name} className="grid gap-3 border-b border-[var(--app-border)] p-4 text-sm last:border-b-0 md:grid-cols-[90px_1fr_1.8fr]">
                  <span className="font-semibold text-[var(--app-fg)]">{row.type}</span>
                  <span className="font-mono text-[var(--app-muted)]">{row.name}</span>
                  <span className="font-mono text-[var(--app-link)]">{row.value}</span>
                </div>
              ))}
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              {["Generate token", "Verify DNS", "Activate HTTPS"].map((step) => (
                <div key={step} className="rounded-xl border border-[var(--app-border)] bg-white/[0.035] p-4">
                  <p className="text-sm font-medium">{step}</p>
                  <p className="mt-2 text-xs leading-5 text-[var(--app-muted)]">Ready for setup automation.</p>
                </div>
              ))}
            </div>
          </section>

          <aside className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-panel)] p-6 backdrop-blur-xl">
            <h2 className="text-xl font-semibold">Supported links</h2>
            <ul className="mt-4 space-y-3 text-sm leading-6 text-[var(--app-muted)]">
              {[
                "Existing website link",
                "businesses.amcmep.in/profile-name",
                "profile-name.amcmep.in",
                "www.customer-domain.com",
                "store.customer-domain.com",
              ].map((item) => (
                <li key={item} className="flex gap-3">
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-[var(--app-accent)]" />
                  {item}
                </li>
              ))}
            </ul>
          </aside>
        </div>
        </div>
      </section>
      <SiteFooter themeId={themeId} />
    </>
  );
}

function CompanyPageDashboard({ page, themeId }: { page: CompanyPage; themeId: string }) {
  const domainConnect = serviceItems.find((item) => item.slug === "domain-connect");

  return (
    <>
      <section className="px-5 pb-16 pt-8 sm:px-9">
        <div className="mx-auto max-w-6xl">
          <div className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-panel-strong)] p-6 shadow-xl shadow-slate-200/70 backdrop-blur-xl sm:p-8">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[var(--app-accent)]">AMC MEP 24x7</p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-[var(--app-fg)] sm:text-5xl">{page.headline}</h1>
            <p className="mt-4 max-w-3xl text-base leading-7 text-[var(--app-muted)]">{page.description}</p>
          </div>

          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {page.points.map((point) => (
              <div key={point} className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-panel)] p-5 shadow-sm">
                <span className="grid size-10 place-items-center rounded-xl bg-blue-50 text-[var(--app-accent)]">
                  <ChevronRight size={18} />
                </span>
                <p className="mt-4 text-sm leading-6 text-[var(--app-muted)]">{point}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 grid gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
            <section className="rounded-2xl border border-[var(--app-border)] bg-white/85 p-6 shadow-sm">
              <h2 className="text-2xl font-semibold tracking-tight">What this page connects to</h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {[
                  ["Search", "Use the search engine to discover businesses, services, products, and answers."],
                  ["Marketplace", "Load marketplace listings from Appwrite tables and partner-managed business catalogs."],
                  ["Domain Connect", "Attach business websites, subdomains, and custom domains to verified listings."],
                  ["Support", "Keep contact, location, policy, and terms links reachable from every informational page."],
                ].map(([title, body]) => (
                  <article key={title} className="rounded-xl border border-[var(--app-border)] bg-[var(--app-bg)] p-4">
                    <h3 className="font-semibold">{title}</h3>
                    <p className="mt-2 text-sm leading-6 text-[var(--app-muted)]">{body}</p>
                  </article>
                ))}
              </div>
            </section>

            <aside className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-panel)] p-6 shadow-sm">
              <h2 className="text-xl font-semibold">Quick actions</h2>
              <div className="mt-4 grid gap-3">
                <Link href={getHref({ vertical: "businesses", theme: themeId })} className="rounded-xl bg-[var(--app-fg)] px-4 py-3 text-sm font-medium text-white">
                  Search businesses
                </Link>
                <Link href={getHref({ vertical: "marketplace", theme: themeId })} className="rounded-xl border border-[var(--app-border)] bg-white px-4 py-3 text-sm font-medium text-[var(--app-fg)]">
                  Open marketplace
                </Link>
                {domainConnect ? (
                  <Link href={getServiceHref(domainConnect, themeId)} className="rounded-xl border border-[var(--app-border)] bg-white px-4 py-3 text-sm font-medium text-[var(--app-fg)]">
                    Domain Connect
                  </Link>
                ) : null}
              </div>
            </aside>
          </div>

          <div className="mt-8 flex flex-wrap gap-3 border-t border-[var(--app-border)] pt-6">
            {companyPages.map((item) => (
              <Link key={item.slug} href={getCompanyHref(item.slug, themeId)} className="rounded-full px-4 py-2 text-sm text-[var(--app-muted)] transition hover:bg-white hover:text-[var(--app-fg)]">
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </section>
      <SiteFooter themeId={themeId} />
    </>
  );
}

function SiteFooter({ themeId }: { themeId: string }) {
  const primaryServices = serviceItems.filter((item) =>
    ["search", "businesses", "marketplace", "services", "delete-account", "open-app"].includes(item.slug),
  );

  return (
    <footer className="relative z-10 border-t border-[var(--app-border)] bg-white/80 px-5 py-10 text-sm text-[var(--app-muted)] backdrop-blur-xl sm:px-9">
      <div className="mx-auto grid max-w-6xl gap-8 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <LogoMark compact />
          <p className="mt-4 max-w-sm leading-6">
            Search-first access to MEP businesses, marketplace listings, partner-managed services, policies, and Domain Connect.
          </p>
        </div>
        <div>
          <h2 className="font-semibold text-[var(--app-fg)]">Explore</h2>
          <div className="mt-4 grid grid-cols-2 gap-2">
            {primaryServices.map((item) => (
              <Link key={item.slug} href={getServiceHref(item, themeId)} className="transition hover:text-[var(--app-fg)]">
                {item.label}
              </Link>
            ))}
          </div>
        </div>
        <div>
          <h2 className="font-semibold text-[var(--app-fg)]">Company</h2>
          <div className="mt-4 grid grid-cols-2 gap-2">
            {companyPages.map((item) => (
              <Link key={item.slug} href={getCompanyHref(item.slug, themeId)} className="transition hover:text-[var(--app-fg)]">
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}

function AllServicesDashboard({ themeId }: { themeId: string }) {
  return (
    <>
      <section className="px-5 pb-16 pt-8 sm:px-9">
        <div className="mx-auto max-w-6xl">
          <h1 className="text-3xl font-semibold">AMC MEP 24x7 services</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--app-muted)]">
            Every item now opens a working preview route. The cards show what is already UI-ready and what still needs real data, APIs, or backend services.
          </p>
          <div className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {serviceItems.map((service) => {
              const Icon = service.icon;
              return (
                <Link key={service.slug} href={getServiceHref(service, themeId)} className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-panel)] p-5 transition hover:border-[var(--app-accent)] hover:bg-[var(--app-panel-strong)]">
                  <div className="flex items-center gap-3">
                    <span className="grid size-11 place-items-center rounded-xl bg-white/[0.05]">
                      <Icon size={20} />
                    </span>
                    <div>
                      <h2 className="font-semibold">{service.label}</h2>
                      <p className="text-xs text-[var(--app-muted)]">{service.group}</p>
                    </div>
                  </div>
                  <p className="mt-4 line-clamp-2 text-sm leading-6 text-[var(--app-muted)]">{service.description}</p>
                </Link>
              );
            })}
          </div>
        </div>
      </section>
      <SiteFooter themeId={themeId} />
    </>
  );
}

function SearchForm({
  query,
  setQuery,
  onSubmit,
  onVoice,
  onImage,
  onClear,
  isListening,
  suggestOpen,
  setSuggestOpen,
  suggestions,
}: {
  query: string;
  setQuery: (value: string) => void;
  vertical: SearchVertical;
  themeId: string;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onVoice: () => void;
  onImage: () => void;
  onClear: () => void;
  isListening: boolean;
  suggestOpen: boolean;
  setSuggestOpen: (value: boolean) => void;
  suggestions: string[];
}) {
  return (
    <div className="relative w-full max-w-[820px]">
      <form action="/" className="flex h-16 w-full items-center gap-3 rounded-full border border-[var(--app-border)] bg-[var(--app-panel-strong)] px-5 text-left shadow-[0_0_55px_var(--app-glow-b)] backdrop-blur-xl transition focus-within:border-[var(--app-accent)]" onSubmit={onSubmit}>
        <input
          name="q"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onFocus={() => setSuggestOpen(true)}
          className="min-w-0 flex-1 bg-transparent text-lg text-[var(--app-fg)] outline-none placeholder:text-[var(--app-muted)]"
          placeholder="What are you looking for?"
        />
        <button type="button" aria-label="Clear search" className="text-[var(--app-muted)] transition hover:text-[var(--app-fg)]" onClick={onClear}>
          <XCircle size={23} />
        </button>
        <span className="h-8 w-px bg-[var(--app-border)]" />
        <button type="button" className={`${isListening ? "text-[var(--app-accent)]" : "text-[var(--app-muted)]"} transition hover:text-[var(--app-fg)]`} aria-label="Voice search" onClick={onVoice}>
          <Mic size={23} />
        </button>
        <button type="button" className="text-[var(--app-muted)] transition hover:text-[var(--app-fg)]" aria-label="Visual search" onClick={onImage}>
          <Camera size={23} />
        </button>
        <button className="text-[var(--app-muted)] transition hover:text-[var(--app-fg)]" aria-label="Submit search">
          <Search size={24} />
        </button>
      </form>
      {suggestOpen && suggestions.length > 0 ? (
        <div className="absolute left-4 right-4 top-[4.5rem] z-40 rounded-2xl border border-[var(--app-border)] bg-[var(--app-panel-strong)] p-2 shadow-2xl backdrop-blur-2xl">
          {suggestions.map((item) => (
            <button
              key={item}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm text-[var(--app-muted)] hover:bg-white/8 hover:text-[var(--app-fg)]"
              onMouseDown={() => {
                setQuery(item);
                setSuggestOpen(false);
              }}
            >
              <Search size={16} />
              {item}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function HomeSearch(props: {
  query: string;
  setQuery: (value: string) => void;
  vertical: SearchVertical;
  themeId: string;
  suggestOpen: boolean;
  setSuggestOpen: (value: boolean) => void;
  suggestions: string[];
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onVoice: () => void;
  onImage: () => void;
  isListening: boolean;
}) {
  const activeMode = props.vertical;
  const suggestedChips = suggestions.slice(0, 8);

  return (
    <>
      <section className="flex flex-1 flex-col items-center px-5 pb-16 pt-[9vh] text-center sm:px-8 lg:pt-[15vh]">
        <div className="flex flex-col items-center">
          <p className="rounded-full border border-[var(--app-border)] bg-white/70 px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--app-muted)] shadow-sm">
            AMC MEP 24x7
          </p>
          <h1 className="amcmep-brand-text mt-4 text-[clamp(3.3rem,9vw,7.6rem)] font-bold leading-[0.88]">Search that works around the clock</h1>
          <p className="mt-5 max-w-2xl text-base leading-7 text-[var(--app-muted)] sm:text-xl">
            Find AMC MEP businesses, services, marketplace listings, and public policy pages.
          </p>
        </div>
        <div className="mt-10 w-full max-w-[780px]">
          <SearchForm {...props} onClear={() => props.setQuery("")} />
        </div>
        <div className="mt-5 flex w-full max-w-[780px] flex-wrap justify-center gap-2">
          {searchModes.map((mode) => {
            const Icon = mode.icon;
            const active = mode.value === activeMode || (mode.value === "web" && activeMode === "web");
            return (
              <Link
                key={mode.value}
                href={
                  mode.value === "services"
                    ? getServiceHref(getServiceBySlug("services") ?? serviceItems[0], props.themeId)
                    : getHref({ vertical: mode.value, theme: props.themeId })
                }
                className={`flex h-10 items-center gap-2 rounded-full border px-4 text-sm transition ${
                  active
                    ? "border-[var(--app-accent)] bg-[color-mix(in_srgb,var(--app-accent)_18%,transparent)] text-[var(--app-fg)]"
                    : "border-[var(--app-border)] bg-[var(--app-panel)] text-[var(--app-muted)] hover:bg-white/8 hover:text-[var(--app-fg)]"
                }`}
              >
                <Icon size={16} />
                {mode.label}
              </Link>
            );
          })}
        </div>
        <div className="mt-4 flex w-full max-w-[820px] flex-wrap justify-center gap-2">
          {suggestedChips.map((item) => (
            <Link
              key={item}
              href={getHref({ query: item, vertical: activeMode, theme: props.themeId })}
              className="rounded-full border border-[var(--app-border)] bg-white/[0.035] px-3 py-2 text-sm text-[var(--app-muted)] transition hover:border-[var(--app-accent)] hover:text-[var(--app-fg)]"
            >
              {item}
            </Link>
          ))}
        </div>
        <nav className="mt-8 flex w-full max-w-[760px] items-center justify-between overflow-x-auto px-1">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = (tab.value === "all" && activeMode === "web") || tab.value === activeMode;
            const serviceItem =
              tab.value === "all" || tab.value === "more"
                ? undefined
                : serviceItems.find((item) => item.vertical === tab.value);
            const href =
              tab.value === "more"
                ? getServiceHref(getServiceBySlug("cloud") ?? serviceItems[0], props.themeId)
                : tab.value === "all"
                  ? getHref({ vertical: "web", theme: props.themeId })
                  : serviceItem
                    ? getServiceHref(serviceItem, props.themeId)
                    : getHref({
                        query: tab.label.toLowerCase(),
                        vertical: tab.value,
                        theme: props.themeId,
                      });
            return (
              <Link key={tab.label} href={href} className={`relative flex min-w-20 items-center justify-center gap-2 px-2 pb-4 text-sm transition sm:text-base ${active ? "text-[var(--app-fg)]" : "text-[var(--app-muted)] hover:text-[var(--app-fg)]"}`}>
                <Icon size={20} className={active ? "text-[var(--app-accent)]" : "text-[var(--app-muted)]"} />
                {tab.label}
                {active ? <span className="absolute bottom-0 h-0.5 w-16 rounded-full bg-gradient-to-r from-[var(--app-accent)] to-[var(--app-accent-2)]" /> : null}
              </Link>
            );
          })}
        </nav>
        <div className="mt-9 flex max-w-[820px] flex-wrap justify-center gap-3 text-sm text-[var(--app-muted)]">
          {companyPages.map((item) => (
            <Link key={item.slug} href={getCompanyHref(item.slug, props.themeId)} className="rounded-full px-3 py-2 transition hover:bg-white hover:text-[var(--app-fg)]">
              {item.label}
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}

function ResultsTabs({ query, vertical, themeId }: { query: string; vertical: SearchVertical; themeId: string }) {
  return (
    <nav className="no-scrollbar flex gap-8 overflow-x-auto border-b border-[var(--app-border)] text-sm font-medium text-[var(--app-muted)]">
      {[
        ...tabs.filter((tab) => tab.value !== "more"),
      ].map((tab) => {
        const Icon = tab.icon;
        const active = (tab.value === "all" && vertical === "web") || tab.value === vertical;
        const href = getHref({ query, vertical: tab.value === "all" ? "web" : tab.value, theme: themeId });
        return (
          <Link key={tab.label} href={href} className={`relative flex h-14 shrink-0 items-center gap-2 transition ${active ? "text-[var(--app-fg)]" : "hover:text-[var(--app-fg)]"}`}>
            <Icon size={18} />
            {tab.label}
            {active ? <span className="absolute bottom-0 h-0.5 w-full rounded-full bg-[var(--app-accent)]" /> : null}
          </Link>
        );
      })}
    </nav>
  );
}

function AiOverview({ query, results }: { query: string; results: SearchResultItem[] }) {
  return (
    <div className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-panel)] p-6 shadow-2xl shadow-black/20 backdrop-blur-xl">
      <div className="mb-5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Sparkles className="text-[var(--app-accent)]" size={29} />
          <h1 className="text-xl font-semibold">AI Overview</h1>
          <span className="rounded-full bg-[color-mix(in_srgb,var(--app-accent)_18%,transparent)] px-3 py-1 text-sm text-[var(--app-fg)]">cited preview</span>
        </div>
        <MoreHorizontal className="text-[var(--app-muted)]" size={22} />
      </div>
      <p className="text-xl leading-8 text-[var(--app-fg)] sm:text-2xl sm:leading-9">
        “{query}” is summarized from the visible ranked results. Production answers should use a live model and cite each source.
      </p>
      <ul className="mt-6 space-y-4 text-base leading-7 text-[var(--app-muted)] sm:text-lg sm:leading-8">
        {getOverviewBullets(query, results).map((item, index) => (
          <li key={item} className="flex gap-3">
            <span className="mt-3 size-1.5 shrink-0 rounded-full bg-[var(--app-accent)]" />
            <span>
              {item} <a className="text-[var(--app-link)]" href={results[index % results.length]?.url}>[{index + 1}]</a>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function OrganicResults({ documents }: { documents: SearchResultItem[] }) {
  return (
    <div className="space-y-7">
      {documents.map((result) => (
        <article key={result.$id} className="group">
          <div className="mb-2 flex items-center gap-3">
            <div className="grid size-10 place-items-center rounded-full border border-[var(--app-border)] bg-[var(--app-panel)]">
              <ExternalLink size={17} />
            </div>
            <div>
              <p className="text-sm text-[var(--app-fg)]">{result.domain}</p>
              <p className="text-xs text-[var(--app-muted)]">{result.url}</p>
            </div>
            <MoreHorizontal className="ml-auto text-[var(--app-muted)]" size={20} />
          </div>
          <a href={result.url} className="text-2xl font-medium text-[var(--app-link)] group-hover:underline">
            {result.title}
          </a>
          <p className="mt-2 max-w-3xl text-base leading-7 text-[var(--app-muted)]">{result.snippet}</p>
        </article>
      ))}
    </div>
  );
}

function BusinessMarketplaceResults({
  documents,
  vertical,
}: {
  documents: SearchResultItem[];
  vertical: SearchVertical;
}) {
  const actionLabel =
    vertical === "businesses" || vertical === "services"
      ? "View business"
      : "View listing";

  return (
    <div className="space-y-4">
      {documents.map((result) => (
        <article key={result.$id} className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-panel)] p-5 backdrop-blur-xl">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex gap-4">
              <div className="grid size-12 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-[var(--app-accent)] to-[var(--app-accent-2)] text-lg font-black text-white">
                {result.title.charAt(0).toUpperCase()}
              </div>
              <div>
                <p className="text-xs font-medium uppercase text-[var(--app-accent)]">
                  {vertical === "businesses" || vertical === "services" ? "Verified business preview" : "Marketplace preview"}
                </p>
                <a href={result.url} className="mt-1 block text-xl font-semibold text-[var(--app-link)] hover:underline">
                  {result.title}
                </a>
                <p className="mt-2 max-w-3xl text-sm leading-6 text-[var(--app-muted)]">{result.snippet}</p>
              </div>
            </div>
            <a
              href={result.url}
              className="flex h-10 shrink-0 items-center justify-center rounded-xl border border-[var(--app-border)] px-4 text-sm text-[var(--app-fg)] transition hover:border-[var(--app-accent)]"
            >
              {actionLabel}
            </a>
          </div>
          <div className="mt-4 flex flex-wrap gap-2 text-xs text-[var(--app-muted)]">
            <span className="rounded-full bg-white/8 px-3 py-1.5">{result.domain}</span>
            <span className="rounded-full bg-white/8 px-3 py-1.5">Website link ready</span>
            <span className="rounded-full bg-white/8 px-3 py-1.5">Enquiry route planned</span>
          </div>
        </article>
      ))}
    </div>
  );
}

function DirectoryInterface({
  title,
  vertical,
  documents,
  latencyMs,
  themeId,
}: {
  title: string;
  vertical: SearchVertical;
  documents: SearchResultItem[];
  latencyMs: number;
  themeId: string;
}) {
  const heading =
    vertical === "businesses"
      ? "Business directory"
      : vertical === "shopping"
        ? "Shopping catalog"
        : "Marketplace";
  const emptyText =
    vertical === "marketplace" || vertical === "shopping"
      ? "No marketplace items are available yet. Add items in Appwrite to fill this page."
      : "No business listings are available yet.";

  return (
    <>
      <section className="px-5 pb-16 pt-3 sm:px-9">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col gap-5 border-b border-[var(--app-border)] pb-5 xl:flex-row xl:items-center xl:justify-between">
            <div className="flex items-center gap-3">
              <LogoMark compact />
              <span className="hidden h-8 w-px bg-[var(--app-border)] sm:block" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--app-accent)]">{heading}</p>
                <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
              </div>
            </div>
            <div className="w-full max-w-xl">
              <form action="/" className="flex h-14 items-center gap-3 rounded-full border border-[var(--app-border)] bg-white px-5 shadow-sm">
                <input type="hidden" name="vertical" value={vertical} />
                <input type="hidden" name="theme" value={themeId} />
                <input
                  name="q"
                  className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-[var(--app-muted)]"
                  placeholder={`Search ${heading.toLowerCase()}`}
                />
                <button className="text-[var(--app-muted)] transition hover:text-[var(--app-fg)]" aria-label="Search">
                  <Search size={22} />
                </button>
              </form>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2 text-sm text-[var(--app-muted)]">
              <span className="rounded-full border border-[var(--app-border)] bg-white px-4 py-2">
                Live Appwrite collection
              </span>
              <span className="rounded-full border border-[var(--app-border)] bg-white px-4 py-2">
                {vertical === "businesses" ? "administrators" : "marketplace_showcases"}
              </span>
            </div>
            <p className="text-sm text-[var(--app-muted)]">
              {documents.length} items from {getSourceLabel()} in {latencyMs}ms
            </p>
          </div>

          {documents.length === 0 ? (
            <div className="mt-8 rounded-2xl border border-[var(--app-border)] bg-white/80 p-10 text-center shadow-sm">
              <ShoppingBag className="mx-auto text-[var(--app-muted)]" size={34} />
              <h2 className="mt-4 text-xl font-semibold">Nothing to show yet</h2>
              <p className="mt-2 text-sm text-[var(--app-muted)]">{emptyText}</p>
            </div>
          ) : (
            <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {documents.map((item) => {
                const chips = [
                  item.category,
                  item.brand && item.brand !== "-" ? item.brand : "",
                  item.location && item.location !== "-" ? item.location : "",
                  item.isService === true ? "Service" : item.isService === false ? "Product" : "",
                  ...(item.tags ?? []),
                ].filter(Boolean).slice(0, 5);

                return (
                <a key={item.$id} href={item.url} className="group rounded-2xl border border-[var(--app-border)] bg-white/85 p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-[var(--app-accent)] hover:shadow-xl hover:shadow-slate-200">
                  {item.mediaUrl && item.mediaType !== "video" ? (
                    <div
                      role="img"
                      aria-label={item.title}
                      className="mb-5 aspect-[4/3] overflow-hidden rounded-xl border border-[var(--app-border)] bg-slate-50 bg-cover bg-center transition duration-300 group-hover:scale-[1.02]"
                      style={{ backgroundImage: `url("${item.mediaUrl}")` }}
                    >
                      <span className="sr-only">{item.title}</span>
                    </div>
                  ) : null}
                  <p className="mt-5 text-xs font-medium uppercase tracking-[0.14em] text-[var(--app-accent)]">{item.domain}</p>
                  <div className="mt-2 flex items-start justify-between gap-4">
                    <h2 className="line-clamp-2 text-xl font-semibold tracking-tight group-hover:text-[var(--app-link)]">{item.title}</h2>
                    {item.price ? <span className="shrink-0 rounded-full bg-slate-100 px-3 py-1.5 text-sm font-semibold">{item.price}</span> : null}
                  </div>
                  {item.snippet ? <p className="mt-3 line-clamp-3 text-sm leading-6 text-[var(--app-muted)]">{item.snippet}</p> : null}
                  {chips.length > 0 ? (
                    <div className="mt-5 flex flex-wrap gap-2 text-xs text-[var(--app-muted)]">
                      {chips.map((chip) => (
                        <span key={chip} className="rounded-full bg-slate-100 px-3 py-1.5">{chip}</span>
                      ))}
                    </div>
                  ) : null}
                  {typeof item.views === "number" || typeof item.likes === "number" ? (
                    <div className="mt-4 flex gap-4 text-xs text-[var(--app-muted)]">
                      {typeof item.views === "number" ? <span>{item.views} views</span> : null}
                      {typeof item.likes === "number" ? <span>{item.likes} likes</span> : null}
                    </div>
                  ) : null}
                </a>
                );
              })}
            </div>
          )}
        </div>
      </section>
      <SiteFooter themeId={themeId} />
    </>
  );
}

function KnowledgePanel({ query, documents, themeId }: { query: string; documents: SearchResultItem[]; themeId: string }) {
  const primary = documents[0];
  return (
    <aside className="hidden xl:block">
      <div className="sticky top-24 rounded-2xl border border-[var(--app-border)] bg-[var(--app-panel)] p-6 backdrop-blur-xl">
        <div className="mb-5 flex items-start justify-between">
          <div className="flex items-center gap-4">
            <div className="grid size-16 place-items-center rounded-xl bg-gradient-to-br from-[var(--app-accent)] to-[var(--app-accent-2)] text-3xl font-black text-white">
              {query.trim().charAt(0).toUpperCase() || "X"}
            </div>
            <div>
              <h2 className="text-3xl font-semibold capitalize">{query}</h2>
              <p className="text-sm text-[var(--app-muted)]">{primary?.domain ?? "Search topic"}</p>
            </div>
          </div>
          <MoreHorizontal className="text-[var(--app-muted)]" />
        </div>
        <p className="text-base leading-7 text-[var(--app-muted)]">
          {primary?.snippet ?? "Entity data will appear here once the index contains enough trusted sources."}
        </p>
        <div className="mt-6 grid grid-cols-3 gap-3">
          {[
            { label: "Listen", icon: Volume2 },
            { label: "Share", icon: Share2 },
            { label: "Profile", icon: CircleUserRound },
          ].map((action) => {
            const Icon = action.icon;
            return (
              <button key={action.label} className="grid gap-2 rounded-xl border border-[var(--app-border)] bg-white/[0.04] p-3 text-center text-xs text-[var(--app-muted)] transition hover:bg-white/8 hover:text-[var(--app-fg)]">
                <Icon className="mx-auto" size={18} />
                {action.label}
              </button>
            );
          })}
        </div>
        <div className="mt-6 border-t border-[var(--app-border)] pt-5">
          <h3 className="font-semibold">Related searches</h3>
          <div className="mt-3 flex flex-wrap gap-2">
            {["meaning", "latest", "images", "news"].map((item) => (
              <Link key={item} href={getHref({ query: `${query} ${item}`, vertical: "web", theme: themeId })} className="rounded-full bg-white/8 px-3 py-2 text-sm text-[var(--app-muted)] transition hover:bg-white/12 hover:text-[var(--app-fg)]">
                {query} {item}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </aside>
  );
}

function SignInModal({
  accountEmail,
  onClose,
  onSignIn,
  onSignOut,
}: {
  accountEmail: string;
  onClose: () => void;
  onSignIn: (email: string) => void;
  onSignOut: () => void;
}) {
  const [email, setEmail] = useState(accountEmail);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalized = email.trim();
    if (normalized) onSignIn(normalized);
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 px-5">
      <div className="w-full max-w-md rounded-2xl border border-[var(--app-border)] bg-[var(--app-panel-strong)] p-6 shadow-2xl backdrop-blur-2xl">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">Sign in to AMC MEP 24x7</h2>
          <button onClick={onClose} aria-label="Close sign in" className="text-[var(--app-muted)] hover:text-[var(--app-fg)]">
            <X size={20} />
          </button>
        </div>
        <p className="mt-2 text-sm text-[var(--app-muted)]">
          Continue with an email to save a local AMC MEP 24x7 session while production authentication is connected.
        </p>
        <form className="mt-5 space-y-3" onSubmit={submit}>
          <input
            className="h-12 w-full rounded-xl border border-[var(--app-border)] bg-white/5 px-4 outline-none"
            placeholder="Email address"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
          <button className="h-12 w-full rounded-xl bg-gradient-to-br from-[var(--app-accent)] to-[var(--app-accent-2)] font-semibold text-white">
            Continue
          </button>
          {accountEmail ? (
            <button type="button" className="h-11 w-full rounded-xl border border-[var(--app-border)] text-sm text-[var(--app-muted)] transition hover:text-[var(--app-fg)]" onClick={onSignOut}>
              Sign out
            </button>
          ) : null}
        </form>
      </div>
    </div>
  );
}

declare global {
  interface Window {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  }
}
