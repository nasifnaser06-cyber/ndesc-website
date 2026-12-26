// The NDESC Exclusive Hoodie (ndesc.com/merch), from the club's Drive folder "Hoodie" and the
// pre-order Google Form (26 Dec 2026). Pictures are in public/merch/, cut from the club's own artwork.

export type MerchSize = { size: string; chest: number; length: number };

export const merch = {
  name: "NDESC Exclusive Hoodie",
  /** The pre-order form. Every "Pre-order" button opens it in a new tab. */
  formUrl:
    "https://docs.google.com/forms/d/e/1FAIpQLScLeQayKzzt8-w5inTkmSeWNY4v19-W24nTveD8agjejUi9yQ/viewform",
  kicker: "Limited time drop for the first time",
  fit: ["Semi-boxy fit", "Drop shoulder"],
  price: "৳750",
  priceNote: "750 taka per hoodie",
  details: [
    {
      image: "detail-hood",
      width: 284,
      height: 295,
      title: "Premium quality finish",
      text: "A soft sand hoodie with a roomy hood and ribbed cuffs and hem.",
      alt: "Close-up of the hoodie's hood and neckline",
    },
    {
      image: "detail-fleece",
      width: 234,
      height: 250,
      title: "Heavyweight fleece, 360+ GSM",
      text: "Thick, soft and warm fleece, over 360 grams per square metre.",
      alt: "Close-up of the soft fleece fabric",
    },
    {
      image: "emblem",
      width: 360,
      height: 360,
      title: "Precision printed designs",
      text: "The club emblem on the chest and the 1992 star map across the back, printed in navy.",
      alt: "The club emblem printed in navy on sand",
    },
  ],
  story: {
    kicker: "Significance",
    title: "The sky on the day the club began",
    text: [
      "Notre Dame Eco and Space Club was founded on 28 October 1992.",
      "The print on the back is the exact star map of the sky above Notre Dame College on that day.",
    ],
    coords: "23° 42′ 37″ N, 90° 24′ 27″ E",
    date: "28 October 1992",
    front: "On the front, the club emblem sits small on the chest.",
  },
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
  steps: [
    "Find your size in the chart above.",
    "Open the pre-order form and fill in your name, student status, WhatsApp number and phone number.",
    "Alumni and non-students add a delivery address.",
    "Pick that size on the form and submit it.",
  ],
};
