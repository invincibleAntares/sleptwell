// REPLACE WITH REAL VERIFIED CUSTOMER REVIEWS BEFORE LAUNCH
export const IS_PLACEHOLDER_REVIEWS = true;

export interface CustomerReview {
  id: string;
  orderId?: string; // Verified Buyer badge is shown ONLY when orderId is present
  name: string;
  city: string;
  initials: string;
  rating: number;
  date: string;
  isoDate: string;
  title: string;
  body: string;
  variant: string;
  helpfulCount: number;
  photos?: string[];
  status?: "approved" | "pending" | "rejected";
  reply?: {
    author: string;
    date: string;
    body: string;
  };
}

export const PLACEHOLDER_REVIEWS: CustomerReview[] = [
  {
    id: "rev-1",
    orderId: "SW-10421",
    name: "Ananya D.",
    city: "Pune",
    initials: "AD",
    rating: 5,
    date: "14 Nov 2026",
    isoDate: "2026-11-14",
    title: "Stopped waking up with that tight knot in my shoulder",
    body: "I'm a side sleeper and used to fold my old fiber pillow in half every night. Using the 11 cm edge keeps my neck straight without feeling overly hard. Took maybe 4 nights to get used to the shape, now I sleep right through.",
    variant: "Standard OEM Size · Dual-Height Contour",
    helpfulCount: 28,
    photos: ["/images/pillow-side.svg"],
    status: "approved",
  },
  {
    id: "rev-2",
    orderId: "SW-10388",
    name: "Rohan K.",
    city: "Mumbai",
    initials: "RK",
    rating: 5,
    date: "02 Nov 2026",
    isoDate: "2026-11-02",
    title: "Much cooler than my old memory foam brick",
    body: "Mumbai humidity makes regular foam pillows unbearable. This one breathes way better and doesn't go flat at 3 AM. Really happy with the cotton cover too.",
    variant: "Standard OEM Size · Dual-Height Contour",
    helpfulCount: 19,
    photos: ["/images/pillow-texture.svg"],
    status: "approved",
  },
  {
    id: "rev-3",
    orderId: "SW-10312",
    name: "Meera N.",
    city: "Kochi",
    initials: "MN",
    rating: 5,
    date: "19 Oct 2026",
    isoDate: "2026-10-19",
    title: "Took a few nights to adjust, glad I stuck with it",
    body: "First two nights felt firmer than what I was used to (I came from a soft feather pillow). By day six my morning neck stiffness was noticeably lighter. Looks super clean on our bed.",
    variant: "Standard OEM Size · Dual-Height Contour",
    helpfulCount: 14,
    photos: ["/images/pillow-bedroom.svg"],
    status: "approved",
  },
  {
    id: "rev-4",
    orderId: "SW-10254",
    name: "Arjun M.",
    city: "Chennai",
    initials: "AM",
    rating: 5,
    date: "12 Oct 2026",
    isoDate: "2026-10-12",
    title: "Zero ear pressure on my side",
    body: "My previous pillow was way too flat so my shoulder took all the weight. The 11 cm curve fixes that completely.",
    variant: "Standard OEM Size · Dual-Height Contour",
    helpfulCount: 11,
    photos: ["/images/pillow-hero.svg"],
    status: "approved",
  },
  {
    id: "rev-5",
    name: "Vikram S.",
    city: "Bengaluru",
    initials: "VS",
    rating: 4,
    date: "08 Oct 2026",
    isoDate: "2026-10-08",
    title: "Clean stitching, solid support for back sleeping",
    body: "I use the 9 cm lower side. Doesn't push my chin forward like puffy hotel pillows do. Wish there was a dark grey cover option too.",
    variant: "Standard OEM Size · Dual-Height Contour",
    helpfulCount: 7,
    status: "approved",
  },
  {
    id: "rev-6",
    orderId: "SW-10190",
    name: "Priya K.",
    city: "Delhi",
    initials: "PK",
    rating: 5,
    date: "23 Sep 2026",
    isoDate: "2026-09-23",
    title: "Finally a pillow that doesn't collapse by morning",
    body: "Came from a soft fiber pillow that needed fluffing twice a night. This holds its curve steadily from 11 PM to 7 AM.",
    variant: "Standard OEM Size · Dual-Height Contour",
    helpfulCount: 16,
    status: "approved",
  },
  {
    id: "rev-7",
    orderId: "SW-10144",
    name: "Siddharth V.",
    city: "Hyderabad",
    initials: "SV",
    rating: 5,
    date: "11 Sep 2026",
    isoDate: "2026-09-11",
    title: "Simple, no-nonsense pillow that actually holds its shape",
    body: "Used it for three months now. Still feels like week one.",
    variant: "Standard OEM Size · Dual-Height Contour",
    helpfulCount: 5,
    status: "approved",
  },
  {
    id: "rev-8",
    orderId: "SW-10095",
    name: "Neha R.",
    city: "Ahmedabad",
    initials: "NR",
    rating: 4,
    date: "29 Aug 2026",
    isoDate: "2026-08-29",
    title: "Best for back and side sleepers",
    body: "Super supportive on my back with the 9 cm edge. If you sleep flat on your stomach it might feel a bit structured, so keep that in mind.",
    variant: "Standard OEM Size · Dual-Height Contour",
    helpfulCount: 9,
    status: "approved",
    reply: {
      author: "SleptWell Care Team",
      date: "30 Aug 2026",
      body: "Thanks for sharing that, Neha! Yes, the dual-height curve is specifically tuned for back and side sleepers.",
    },
  },
  {
    id: "rev-9",
    orderId: "SW-10031",
    name: "Kavita M.",
    city: "Jaipur",
    initials: "KM",
    rating: 5,
    date: "02 Aug 2026",
    isoDate: "2026-08-02",
    title: "Cover washes really well",
    body: "Washed the outer cotton cover four times already—no pilling, zipper is hidden nicely.",
    variant: "Standard OEM Size · Dual-Height Contour",
    helpfulCount: 4,
    status: "approved",
  },
  {
    id: "rev-10",
    orderId: "SW-09984",
    name: "Devansh P.",
    city: "Surat",
    initials: "DP",
    rating: 5,
    date: "18 Jul 2026",
    isoDate: "2026-07-18",
    title: "Good value with SLEEP10",
    body: "Paid ₹1,349 after the code and got it in 3 days. Solid upgrade over basic ₹500 pillows.",
    variant: "Standard OEM Size · Dual-Height Contour",
    helpfulCount: 12,
    status: "approved",
  },
];

export function computeReviewStats(reviews: CustomerReview[]) {
  const total = reviews.length;
  if (total === 0) {
    return {
      average: 0,
      total: 0,
      breakdown: [5, 4, 3, 2, 1].map((stars) => ({ stars, count: 0, percentage: 0 })),
    };
  }
  const sum = reviews.reduce((acc, r) => acc + r.rating, 0);
  const average = Math.round((sum / total) * 10) / 10;
  const breakdown = [5, 4, 3, 2, 1].map((stars) => {
    const count = reviews.filter((r) => r.rating === stars).length;
    return {
      stars,
      count,
      percentage: Math.round((count / total) * 100),
    };
  });
  return { average, total, breakdown };
}
