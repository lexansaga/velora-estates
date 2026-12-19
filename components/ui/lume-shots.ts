// Delivery timings and framing from Picasso’s Villa Lume manifest.
export const shots = [
  {
    id: "01",
    name: "Aerial",
    alt: "Villa Lume above a rocky shore, its pool facing the sea.",
    range: [0.0, 0.2],
    camera: [
      [1.03, 0, -0.7],
      [1.145, -1.6, 1.8],
    ],
    nearShiftPx: -5,
    lines: ["Beyond", "the ordinary."],
    label: "Villa Lume　/　Paros, Greece",
  },
  {
    id: "02",
    name: "Approach",
    alt: "Oak screens and thin bronze frames open onto the dining table.",
    range: [0.2, 0.4],
    camera: [
      [1.06, -1.4, 0],
      [1.16, 2, -1],
    ],
    nearShiftPx: 6,
    lines: ["Designed around", "the way you live."],
    label: "The facade",
  },
  {
    id: "03",
    name: "Living room",
    alt: "Linen sofa and rust chairs facing the water through full-height glazing.",
    range: [0.4, 0.6],
    camera: [
      [1.12, 1.8, 0],
      [1.045, -1, 0],
    ],
    nearShiftPx: -5,
    lines: ["Space to call", "your own."],
    label: "The living room",
  },
  {
    id: "04",
    name: "Infinity edge",
    alt: "The setting sun reflected across the infinity edge into the Aegean.",
    range: [0.6, 0.8],
    camera: [
      [1.07, 1, 1],
      [1.085, -1.45, -1],
    ],
    nearShiftPx: -3,
    lines: ["A different", "perspective."],
    label: "The terrace",
  },
  {
    id: "05",
    name: "Twilight",
    alt: "Two illuminated storeys and their reflection in the pool at dusk.",
    range: [0.8, 1.0],
    camera: [
      [1.13, 0, -1],
      [1.025, 0, 0],
    ],
    nearShiftPx: 3,
    lines: ["Discover your", "next address."],
    label: "",
  },
] as const;
