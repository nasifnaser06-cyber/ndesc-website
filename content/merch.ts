// The NDESC Exclusive Hoodie (ndesc.com/merch), from the club's Drive folder "Hoodie" and the
// pre-order Google Form (26 Dec 2026). Pictures are in public/merch/, cut from the club's own artwork.
// Layout (Mahmud, 26 Dec 2026): option C, the star map story. The map draws itself, the hoodie
// turns around as you scroll, and a pre-order bar with sizes stays at the bottom. Bold motion.

export type MerchSize = { size: string; chest: number; length: number };
export type MerchZoom = "emblem" | "fleece" | "hood";
export type MerchStep = {
  frame: "back" | "front";
  zoom?: MerchZoom;
  kicker: string;
  title: string;
  text: string;
  note?: string;
};

export const merch = {
  name: "NDESC Exclusive Hoodie",
  /** The pre-order form. Every "Pre-order" button opens it in a new tab. */
  formUrl:
    "https://docs.google.com/forms/d/e/1FAIpQLScLeQayKzzt8-w5inTkmSeWNY4v19-W24nTveD8agjejUi9yQ/viewform",
  /** The form's "Hoodie Size" question, so the bar can open the form with the size already picked. */
  sizeEntry: "1352012823",
  kicker: "Limited time drop for the first time",
  lead: "A heavyweight hoodie featuring the sky above Notre Dame College on the day the club was founded.",
  fit: ["Semi-boxy fit", "Drop shoulder"],
  price: "৳750",
  priceNote: "750 taka per hoodie",
  coords: "23° 42′ 37″ N, 90° 24′ 27″ E",
  date: "28 October 1992",
  /** The scroll story: the hoodie turns from back to front, then close-ups. */
  steps: [
    {
      frame: "back",
      kicker: "On the back",
      title: "The sky on 28 October 1992",
      text: "Notre Dame Eco and Space Club was founded on 28 October 1992. The back print is the exact star map of the sky above Notre Dame College on that day.",
      note: "23° 42′ 37″ N, 90° 24′ 27″ E",
    },
    {
      frame: "front",
      kicker: "On the front",
      title: "The club emblem",
      text: "Small and clean, right on the chest.",
    },
    {
      frame: "front",
      zoom: "emblem",
      kicker: "Precision printed",
      title: "Navy on sand",
      text: "Both designs are printed in the club's navy on a soft sand hoodie.",
    },
    {
      frame: "front",
      zoom: "fleece",
      kicker: "Heavyweight fleece",
      title: "360+ GSM",
      text: "Thick, soft and warm fleece, over 360 grams per square metre.",
    },
    {
      frame: "front",
      zoom: "hood",
      kicker: "The fit",
      title: "Semi-boxy, drop shoulder",
      text: "A relaxed shape with a roomy hood and ribbed cuffs and hem.",
    },
  ] as MerchStep[],
  /**
   * Close-ups shown in a round loupe over the front of the hoodie. `anchor` is the spot on the
   * hoodie and `at` the loupe's centre, both as fractions of the front picture (1000 x 1212).
   */
  zooms: {
    emblem: { src: "emblem-720.webp", anchor: [0.505, 0.445], at: [0.77, 0.2] },
    fleece: { src: "zoom-fleece-480.webp", anchor: [0.56, 0.64], at: [0.74, 0.8] },
    hood: { src: "zoom-hood-480.webp", anchor: [0.5, 0.27], at: [0.24, 0.15] },
  } as Record<MerchZoom, { src: string; anchor: [number, number]; at: [number, number] }>,
  /** From the form's size chart. All measurements in inches. */
  sizes: [
    { size: "M", chest: 42, length: 26.5 },
    { size: "L", chest: 44, length: 27.5 },
    { size: "XL", chest: 46, length: 28.5 },
    { size: "2XL", chest: 48, length: 29.5 },
  ] as MerchSize[],
  who: [
    { title: "Current students", text: "Batch 28 and Batch 27." },
    { title: "Alumni", text: "Batch 26 and earlier. Add a delivery address on the form." },
    { title: "Faculty and relatives of students", text: "Add a delivery address on the form." },
  ],
  howTo: [
    "Find your size in the chart above.",
    "Press Pre-order to open the form.",
    "Fill in your name, student status, WhatsApp number and phone number.",
    "Alumni and non-students add a delivery address. Pick your size and submit the form.",
  ],
};

/**
 * The scroll show (27 Dec 2026): after the hoodie rises and lands, the same hoodie zooms to each
 * detail in turn and a box points at it. `anchor` is the spot on the hoodie as fractions of its
 * box (the box has the front picture's shape, 1000 x 1212; the back picture sits inside it).
 * `ring` is how far from the spot the line stops, as a fraction of the hoodie width, so its dot
 * lands at the edge of a larger detail (0 puts the dot on the spot itself).
 */
export type MerchCallout = {
  key: string;
  side: "back" | "front";
  anchor: [number, number];
  ring: number;
  kicker: string;
  title: string;
  text: string;
  note?: string;
};
export const merchCallouts: MerchCallout[] = [
  {
    key: "map",
    side: "back",
    anchor: [0.49, 0.47],
    ring: 0.17,
    kicker: "On the back",
    title: "The sky on 28 October 1992",
    text: "The exact star map of the sky above Notre Dame College on the day the club was founded.",
    note: "23° 42′ 37″ N, 90° 24′ 27″ E",
  },
  {
    key: "emblem",
    side: "front",
    anchor: [0.505, 0.45],
    ring: 0.056,
    kicker: "On the front",
    title: "The club emblem",
    text: "Printed in the club's navy, small and clean over the heart.",
  },
  {
    key: "fleece",
    side: "front",
    anchor: [0.37, 0.62],
    ring: 0,
    kicker: "Heavyweight fleece",
    title: "360+ GSM",
    text: "Thick, soft and warm fleece, over 360 grams per square metre.",
  },
  {
    key: "fit",
    side: "front",
    anchor: [0.19, 0.4],
    ring: 0,
    kicker: "The fit",
    title: "Semi-boxy, drop shoulder",
    text: "A relaxed, roomy body, with shoulder seams that sit low on the arm.",
  },
];

/** The form link, with the size question filled in when a size is chosen. */
export function merchFormLink(size?: string | null) {
  if (!size) return merch.formUrl;
  return `${merch.formUrl}?usp=pp_url&entry.${merch.sizeEntry}=${encodeURIComponent(size)}`;
}
