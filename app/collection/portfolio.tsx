"use client";
import { useEffect, useState, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { Search, MoveRight, SlidersHorizontal, X } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { homes, photo } from "../residences";

const empty = { q: "", place: "", beds: "", currency: "", band: "" };
function normalize(value: string) {
  return value.normalize("NFD").replace(/\p{M}/gu, "").trim().toLowerCase();
}
const bands = [
  { name: "Below 7M", min: 0, max: 7 },
  { name: "7M – 10M", min: 7, max: 10 },
  { name: "10M+", min: 10, max: Infinity },
];
export default function Portfolio() {
  const params = useSearchParams();
  const sheet = useRef<HTMLDialogElement>(null);
  const [criteria, set] = useState({ ...empty, ...Object.fromEntries(params) });
  const { q, place, beds, currency, band } = criteria;
  function update(change: Partial<typeof empty>) {
    const next = { ...criteria, ...change };
    set(next);
    const search = new URLSearchParams(
      Object.entries(next).filter(
        ([key, value]) => Object.hasOwn(empty, key) && value,
      ),
    );
    window.history.replaceState(
      null,
      "",
      search.size ? `?${search}` : "/collection",
    );
  }
  useEffect(() => {
    function restore() {
      set({
        ...empty,
        ...Object.fromEntries(new URLSearchParams(location.search)),
      });
    }
    window.addEventListener("popstate", restore);
    return () => window.removeEventListener("popstate", restore);
  }, []);
  const price = bands.find((b) => b.name === band);
  const results = homes.filter(
    (h) =>
      normalize(h.name + " " + h.place).includes(normalize(q)) &&
      (!place || h.place === place) &&
      h.beds >= Number(beds) &&
      (!currency ||
        (currency === h.currency &&
          (!price || (h.millions >= price.min && h.millions < price.max)))),
  );
  const active = !!(place || beds || currency);
  const count = `${results.length} residence${results.length === 1 ? "" : "s"}`;
  const [announcement, announce] = useState(count);
  useEffect(() => {
    const timer = setTimeout(() => announce(count), 250);
    return () => clearTimeout(timer);
  }, [count]);
  function filters() {
    return (
      <>
        <select
          aria-label="Destination"
          value={place}
          onChange={(e) => update({ place: e.target.value })}
        >
          <option value="">Destination</option>
          {homes.map((h) => (
            <option key={h.id}>{h.place}</option>
          ))}
        </select>
        <select
          aria-label="Bedrooms"
          value={beds}
          onChange={(e) => update({ beds: e.target.value })}
        >
          <option value="">Bedrooms</option>
          {[3, 4, 5].map((n) => (
            <option value={n} key={n}>
              {n}+ bedrooms
            </option>
          ))}
        </select>
        <select
          aria-label="Currency"
          value={currency}
          onChange={(e) => update({ currency: e.target.value, band: "" })}
        >
          <option value="">Currency</option>
          <option>EUR</option>
          <option>CHF</option>
        </select>
        <select
          aria-label="Price range"
          disabled={!currency}
          value={band}
          onChange={(e) => update({ band: e.target.value })}
        >
          <option value="">Price range</option>
          {bands.map((b) => (
            <option key={b.name} value={b.name}>
              {currency} {b.name}
            </option>
          ))}
        </select>
      </>
    );
  }
  return (
    <section className="wrap content">
      <p className="label">Velora Estates　/　Portfolio</p>
      <div className="flex flex-wrap items-baseline justify-between gap-2 my-7">
        <h1>The collection</h1>
        <p className="muted" role="status">
          {announcement}
        </p>
      </div>
      <div className="filters" role="search">
        <label className="flex gap-3 items-center">
          <Search />
          <input
            type="search"
            aria-label="Search residence or location"
            placeholder="Search residence or location"
            value={q}
            onChange={(e) => update({ q: e.target.value })}
          />
        </label>
        {filters()}
        <button
          className="sheet-toggle icon"
          aria-label="Filters"
          onClick={() => sheet.current?.showModal()}
        >
          <SlidersHorizontal />
        </button>
      </div>
      <dialog ref={sheet} aria-label="Filters" className="sheet">
        <div className="flex justify-between items-center mb-6">
          <h2>Filters</h2>
          <button
            className="icon"
            aria-label="Close"
            onClick={() => sheet.current?.close()}
          >
            <X />
          </button>
        </div>
        {filters()}
        <p className="muted my-5" role="status">
          {count}
        </p>
        <div className="flex justify-between">
          <button className="underline" onClick={() => update({ ...empty, q })}>
            Reset
          </button>
          <button className="cta" onClick={() => sheet.current?.close()}>
            Show results
          </button>
        </div>
      </dialog>
      {(q || active) && (
        <div className="flex flex-wrap gap-x-6 mt-4 underline underline-offset-4">
          {active && (
            <button onClick={() => update({ ...empty, q })}>
              Clear filters
            </button>
          )}
          {q && <button onClick={() => update({ q: "" })}>Clear search</button>}
          {active && q && (
            <button onClick={() => update(empty)}>Clear all</button>
          )}
        </div>
      )}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-12 mt-12">
        {results.map((h) => (
          <Link
            className="card"
            key={h.slug}
            href={`/collection/${h.slug}${params.size ? "?" + params : ""}`}
          >
            <div className="relative overflow-hidden aspect-[42/31]">
              <Image
                src={photo(h)}
                alt=""
                fill
                sizes="(min-width:1024px) 31vw, (min-width:768px) 46vw, 92vw"
              />
            </div>
            <p className="label mt-7">{h.place}</p>
            <h2 className="flex items-center justify-between my-4">
              {h.name}
              <MoveRight />
            </h2>
            <p className="muted">{h.price}</p>
          </Link>
        ))}
      </div>
      {!results.length && <p>No residences match these filters.</p>}
    </section>
  );
}
