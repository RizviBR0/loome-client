"use client";

import {
  ArrowUpDown,
  Search,
  CalendarDays,
  Palette,
  SlidersHorizontal,
  SearchX,
  X,
} from "lucide-react";
import { Suspense, useEffect, useMemo, useState } from "react";
import { DesignCard } from "@/components/design-card";
import { useSearchParams } from "next/navigation";
import { fetchDesigns } from "@/lib/api";
import { categories, tools, type Design } from "@/lib/types";

const pageSize = 6;
const palette = [
  { label: "Any color", value: "" },
  { label: "Rose", value: "#ffd8e8" },
  { label: "Mint", value: "#dff3e9" },
  { label: "Lavender", value: "#ded8ff" },
  { label: "Warm", value: "#ffe7c8" },
];

export default function ExplorePage() {
  return <Suspense><Archive /></Suspense>;
}

function Archive() {
  const params = useSearchParams();
  return <Gallery key={params.toString()} initialParams={params} />;
}

function Gallery({ initialParams }: { initialParams: Pick<URLSearchParams, "get"> }) {
  const [items, setItems] = useState<Design[]>([]);
  const [search, setSearch] = useState(initialParams.get("search") || "");
  const [category, setCategory] = useState(initialParams.get("category") || "");
  const [tool, setTool] = useState("");
  const [color, setColor] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [sort, setSort] = useState(initialParams.get("sort") || "newest");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    fetchDesigns()
      .then((data) => { if (!cancelled) setItems(data); })
      .catch(() => { if (!cancelled) setFailed(true); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [attempt]);

  const filtered = useMemo(
    () =>
      [...items]
        .filter((design) => {
          const query = search.toLowerCase().trim();
          const searchable = [
            design.title,
            design.creator,
            design.category,
            design.tool,
            ...design.tags,
          ]
            .join(" ")
            .toLowerCase();

          return (
            (!query || searchable.includes(query)) &&
            (!category || design.category === category) &&
            (!tool || design.tool === tool) &&
            (!color || design.color === color) &&
            (!from || design.postedAt >= from) &&
            (!to || design.postedAt <= to)
          );
        })
        .sort((a, b) =>
          sort === "liked"
            ? b.likes - a.likes
            : sort === "viewed"
              ? b.views - a.views
              : b.postedAt.localeCompare(a.postedAt),
        ),
    [items, search, category, tool, color, from, to, sort],
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const visible = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const activeFilterCount = [category, tool, color, from, to].filter(Boolean).length;
  const hasFilters = Boolean(search || activeFilterCount || sort !== "newest");

  const clearFilters = () => {
    setSearch("");
    setCategory("");
    setTool("");
    setColor("");
    setFrom("");
    setTo("");
    setSort("newest");
    setPage(1);
  };

  return (
    <main className="archive">
      <section className="archive-intro">
        <div className="loome-section">
          <p className="loome-hero-pill"><span aria-hidden="true" /> Explore Loome</p>
          <h1>Find your next spark.</h1>
          <div className="archive-search">
            <Search size={21} aria-hidden="true" />
            <input
              type="search"
              aria-label="Search designs, designers, tools or tags"
              value={search}
              onChange={(event) => { setSearch(event.target.value); setPage(1); }}
              placeholder="Search projects or designers"
              autoComplete="off"
            />
            {search && (
              <button onClick={() => { setSearch(""); setPage(1); }} aria-label="Clear search">
                <X size={18} />
              </button>
            )}
          </div>
        </div>
      </section>

      <section className="loome-section">
        <div className="archive-topics" role="group" aria-label="Filter designs by category">
          {["", ...categories.map((item) => item.name)].map((name) => (
            <button key={name} aria-pressed={category === name}
              onClick={() => { setCategory(name); setPage(1); }}>
              {name || "All work"}
            </button>
          ))}
        </div>
        <div className="archive-tools" id="results">
          <div className="archive-count" aria-live="polite">
            <h2>{search ? `Results for “${search}”` : category || "All projects"}</h2>
            {!loading && !failed && <span>{filtered.length}</span>}
          </div>
          <div className="archive-controls">
            {hasFilters && <button onClick={clearFilters}>Reset</button>}
            <label>
              <ArrowUpDown size={16} />
              <select value={sort} onChange={(event) => { setSort(event.target.value); setPage(1); }} aria-label="Sort designs">
                <option value="newest">Newest</option>
                <option value="liked">Most liked</option>
                <option value="viewed">Most viewed</option>
              </select>
            </label>
            <button
              className="archive-toggle"
              onClick={() => setFiltersOpen((open) => !open)}
              aria-expanded={filtersOpen}
              aria-controls="explore-filters"
            >
              <SlidersHorizontal size={16} /> Filters {activeFilterCount || ""}
            </button>
          </div>
        </div>
        <div id="explore-filters" className="archive-tray" inert={!filtersOpen}>
          <div>
            <div className="archive-fields">
              <label className="explore-filter-field">
                <span>Category</span>
                <select value={category} onChange={(event) => { setCategory(event.target.value); setPage(1); }}>
                  <option value="">All categories</option>
                  {categories.map((item) => <option key={item.name}>{item.name}</option>)}
                </select>
              </label>
              <label className="explore-filter-field">
                <span>Design tool</span>
                <select value={tool} onChange={(event) => { setTool(event.target.value); setPage(1); }}>
                  <option value="">All tools</option>
                  {tools.map((item) => <option key={item}>{item}</option>)}
                </select>
              </label>

              <label className="explore-filter-field">
                <span><Palette size={12} /> Color</span>
                <select value={color} onChange={(event) => { setColor(event.target.value); setPage(1); }}>
                  {palette.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
                </select>
              </label>

              <label className="explore-filter-field">
                <span><CalendarDays size={12} /> From</span>
                <input type="date" value={from} onChange={(event) => { setFrom(event.target.value); setPage(1); }} />
              </label>

              <label className="explore-filter-field">
                <span><CalendarDays size={12} /> To</span>
                <input type="date" value={to} onChange={(event) => { setTo(event.target.value); setPage(1); }} />
              </label>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="project-grid">
            {[1, 2, 3, 4, 5, 6].map((item) => <div key={item} className="aspect-square motion-safe:animate-pulse rounded-[22px] bg-neutral-100" />)}
          </div>
        ) : failed ? (
          <div className="archive-empty">
            <h3>We couldn&apos;t load the projects.</h3>
            <button className="loome-hero-primary-action" onClick={() => {
              setLoading(true);
              setFailed(false);
              setAttempt(attempt + 1);
            }}>Try again</button>
          </div>
        ) : visible.length ? (
          <>
            <div className="project-grid">
              {visible.map((design) => <DesignCard key={design.slug} design={design} />)}
            </div>
            {totalPages > 1 && <div className="mt-10 flex flex-wrap items-center justify-center gap-2">
              {Array.from({ length: totalPages }, (_, index) => index + 1).map((number) => (
                <button
                  key={number}
                  aria-current={currentPage === number ? "page" : undefined}
                  onClick={() => { setPage(number); document.getElementById("results")?.scrollIntoView(); }}
                  className={`grid h-10 w-10 place-items-center rounded-full text-xs font-extrabold transition ${currentPage === number ? "bg-slate-950 text-white" : "border border-slate-200 bg-white/70 text-slate-500 hover:border-violet-300 hover:text-violet-700"}`}
                  aria-label={`Go to page ${number}`}
                >
                  {number}
                </button>
              ))}
            </div>}
          </>
        ) : (
          <div className="archive-empty">
            <SearchX size={30} />
            <h3>{items.length ? "No matching projects" : "No projects yet"}</h3>
            {items.length ? (
              <button onClick={clearFilters} className="loome-hero-primary-action">Clear search and filters</button>
            ) : (
              <a href="/upload" className="loome-hero-primary-action">Share the first project</a>
            )}
          </div>
        )}
      </section>
    </main>
  );
}
