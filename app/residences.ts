export const homes = [
  {
    id: "lume",
    slug: "villa-lume",
    name: "Villa Lume",
    place: "Paros, Greece",
    price: "€ 8,400,000",
    currency: "EUR",
    millions: 8.4,
    zone: "Europe/Athens",
    beds: 4,
    baths: 5,
    area: 480,
    description:
      "A shaded terrace runs the length of the house. Beyond it, a ribbon of water catches the last light over the Aegean.",
  },
  {
    id: "firn",
    slug: "haus-firn",
    name: "Haus Firn",
    place: "Lake Lucerne, Switzerland",
    price: "CHF 12,600,000",
    currency: "CHF",
    millions: 12.6,
    zone: "Europe/Zurich",
    beds: 5,
    baths: 5,
    area: 610,
    description:
      "At the edge of Lake Lucerne, the living room looks across still water. Deep eaves shelter a long terrace.",
  },
  {
    id: "ocre",
    slug: "casa-ocre",
    name: "Casa Ocre",
    place: "Mallorca, Spain",
    price: "€ 6,950,000",
    currency: "EUR",
    millions: 6.95,
    zone: "Europe/Madrid",
    beds: 3,
    baths: 4,
    area: 390,
    description:
      "Warm walls hold the afternoon light. The dining room opens towards the pool, with space to gather in the shade.",
  },
];
export type Home = (typeof homes)[number];
export const views = ["facade", "salon", "dining"] as const;
export const rooms = ["Exterior", "Living room", "Dining room"];
export function photo(home: Home, index = 0) {
  return `/properties/${home.id}-${views[index]}.webp`;
}
export function locationLabel(home: Home) {
  return home.place.replace(", ", "  /  ");
}
export function number(n: number) {
  return String(n).padStart(2, "0");
}
