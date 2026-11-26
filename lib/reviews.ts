// REPLACE WITH REAL VERIFIED CUSTOMER REVIEWS BEFORE LAUNCH

export interface CustomerReview {
  id: string;
  name: string;
  initials: string;
  rating: number;
  date: string;
  isoDate: string;
  title: string;
  body: string;
  variant: string;
  verified: boolean;
  helpfulCount: number;
  photos?: string[];
  reply?: {
    author: string;
    date: string;
    body: string;
  };
}

export const RATING_BREAKDOWN = [
  { stars: 5, percentage: 82 },
  { stars: 4, percentage: 13 },
  { stars: 3, percentage: 3 },
  { stars: 2, percentage: 1 },
  { stars: 1, percentage: 1 },
];

export const REVIEWS_DATA: CustomerReview[] = [
  {
    id: "rev-1",
    name: "Ananya Deshmukh",
    initials: "AD",
    rating: 5,
    date: "14 Nov 2026",
    isoDate: "2026-11-14",
    title: "Finally stopped waking up with shoulder tension",
    body: "I'm a dedicated side sleeper and always ended up folding regular pillows in half. The High (12 cm) Adjustable Mix keeps my neck level all night without feeling hard. The cotton cover feels like a boutique ryokan.",
    variant: "High (12 cm) / Adjustable Mix / Oat Beige",
    verified: true,
    helpfulCount: 24,
    photos: ["/images/pillow-bedroom.svg", "/images/pillow-layers.svg"],
    reply: {
      author: "SleepWell Care Team",
      date: "15 Nov 2026",
      body: "Thank you, Ananya! We're so glad the 12 cm Adjustable Mix gave you the calm, level support you needed.",
    },
  },
  {
    id: "rev-2",
    name: "Rohan Kulkarni",
    initials: "RK",
    rating: 5,
    date: "09 Nov 2026",
    isoDate: "2026-11-09",
    title: "Coolest pillow I have ever used in humid weather",
    body: "Living in Mumbai, memory foam used to trap heat for me. Switched to the Medium Buckwheat Hull version and the airflow is unreal. Took two nights to get used to the firmer feel, and now I won't go back.",
    variant: "Medium (10 cm) / Buckwheat Hull / Warm Sand",
    verified: true,
    helpfulCount: 19,
    photos: ["/images/pillow-sand.svg"],
  },
  {
    id: "rev-3",
    name: "Meera Nair",
    initials: "MN",
    rating: 5,
    date: "02 Nov 2026",
    isoDate: "2026-11-02",
    title: "Being able to adjust the loft made all the difference",
    body: "As a back and occasional stomach sleeper, Medium felt just slightly tall on night one. I unzipped the inner pouch and removed a handful of hulls—took 30 seconds and now it fits my neck like it was custom-made.",
    variant: "Medium (10 cm) / Buckwheat Hull / Oat Beige",
    verified: true,
    helpfulCount: 16,
    photos: ["/images/pillow-hero.svg", "/images/pillow-texture.svg"],
  },
  {
    id: "rev-4",
    name: "Vikramaditya Sen",
    initials: "VS",
    rating: 4,
    date: "27 Oct 2026",
    isoDate: "2026-10-27",
    title: "Thoughtful craftsmanship, subtle natural rustle",
    body: "The stitching, zipper concealment, and Cocoa Brown fabric look super minimal on our bed. Buckwheat has a gentle rustle when you turn, which I actually find soothing, though my partner preferred the quieter Memory Foam Contour.",
    variant: "Medium (10 cm) / Buckwheat Hull / Cocoa Brown",
    verified: true,
    helpfulCount: 12,
  },
  {
    id: "rev-5",
    name: "Priya Kapoor",
    initials: "PK",
    rating: 5,
    date: "21 Oct 2026",
    isoDate: "2026-10-21",
    title: "Silent, supportive, and zero morning stiffness",
    body: "I chose the Memory Foam Contour in Low (8 cm) because I sleep on my back and sometimes my stomach. It cradles the curve of my neck without pushing my chin forward. Looks gorgeous too.",
    variant: "Low (8 cm) / Memory Foam Contour / Oat Beige",
    verified: true,
    helpfulCount: 14,
    photos: ["/images/pillow-side.svg"],
  },
  {
    id: "rev-6",
    name: "Siddharth Verma",
    initials: "SV",
    rating: 5,
    date: "15 Oct 2026",
    isoDate: "2026-10-15",
    title: "Ordered one for myself, then one for my parents",
    body: "After three weeks on the Medium Adjustable Mix, my neck feels noticeably more rested in the mornings. The packaging was plastic-minimal and felt like an Aesop gift box.",
    variant: "Medium (10 cm) / Adjustable Mix / Warm Sand",
    verified: true,
    helpfulCount: 11,
  },
  {
    id: "rev-7",
    name: "Kavita Menon",
    initials: "KM",
    rating: 5,
    date: "08 Oct 2026",
    isoDate: "2026-10-08",
    title: "Perfect height for petite side sleepers",
    body: "The height quiz recommended Medium (10 cm) for my narrower shoulders and side-sleeping habit. Spot on! My ear doesn't feel squished and my neck stays aligned.",
    variant: "Medium (10 cm) / Adjustable Mix / Oat Beige",
    verified: true,
    helpfulCount: 9,
    photos: ["/images/pillow-cocoa.svg"],
  },
  {
    id: "rev-8",
    name: "Arjun Mehta",
    initials: "AM",
    rating: 4,
    date: "01 Oct 2026",
    isoDate: "2026-10-01",
    title: "Great support, wish I had ordered the silk case too",
    body: "Really happy with the High (12 cm) contour for side sleeping. The cotton cover washes well and hasn't pilled after four washes. Going back to grab the mulberry silk pillowcase.",
    variant: "High (12 cm) / Memory Foam Contour / Cocoa Brown",
    verified: true,
    helpfulCount: 7,
  },
  {
    id: "rev-9",
    name: "Neha Sharma",
    initials: "NS",
    rating: 5,
    date: "24 Sep 2026",
    isoDate: "2026-09-24",
    title: "Calm, breathable, and holds its shape",
    body: "I used to replace fluffy pillows every 6 months because they went flat. Four months in, my SleepWell buckwheat pillow still feels exactly like day one.",
    variant: "Medium (10 cm) / Buckwheat Hull / Oat Beige",
    verified: true,
    helpfulCount: 15,
    photos: ["/images/brand-story.svg"],
  },
  {
    id: "rev-10",
    name: "Devansh Patel",
    initials: "DP",
    rating: 5,
    date: "18 Sep 2026",
    isoDate: "2026-09-18",
    title: "Used SLEEP10 and got it in 3 days",
    body: "Fast delivery to Ahmedabad. The Low 8 cm height is a lifesaver for stomach sleepers—no more craning my neck upward.",
    variant: "Low (8 cm) / Buckwheat Hull / Warm Sand",
    verified: true,
    helpfulCount: 8,
  },
  {
    id: "rev-11",
    name: "Ishita Roy",
    initials: "IR",
    rating: 3,
    date: "11 Sep 2026",
    isoDate: "2026-09-11",
    title: "Firmness takes a couple of nights",
    body: "Very well made and the fabric is lovely, though coming from a super soft down pillow, the buckwheat fill felt firmer than I expected at first. Removing some fill helped.",
    variant: "Medium (10 cm) / Buckwheat Hull / Oat Beige",
    verified: true,
    helpfulCount: 6,
  },
  {
    id: "rev-12",
    name: "Tara Krishnan",
    initials: "TK",
    rating: 5,
    date: "03 Sep 2026",
    isoDate: "2026-09-03",
    title: "My evening routine feels complete",
    body: "Paired the High Adjustable Mix pillow with the weighted eye mask. Best sleep investment I've made all year.",
    variant: "High (12 cm) / Adjustable Mix / Oat Beige",
    verified: true,
    helpfulCount: 13,
  },
];

