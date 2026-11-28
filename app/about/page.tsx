import type { Metadata } from "next";
import Link from "next/link";
import { BRAND, IMAGES } from "@/lib/config";

export const metadata: Metadata = {
  title: "About",
  description:
    "Why SleptWell exists: Japanese-style low-profile pillows built for natural neck alignment and calmer sleep.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-24 space-y-16">
      <header className="max-w-2xl space-y-4">
        <p className="text-xs uppercase tracking-[0.12em] text-caramel font-medium">About {BRAND.name}</p>
        <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-medium text-espresso leading-tight">
          Designed for calmer, level sleep.
        </h1>
        <p className="text-base text-brown leading-relaxed">
          Most pillows sit too high and collapse by morning. We built one lower, steadier
          Japanese-style contour pillow that supports your neck naturally.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6 rounded-2xl overflow-hidden border border-sand bg-beige aspect-[5/4] shadow-[0_14px_40px_rgba(59,42,32,0.10)]">
          <img
            src={IMAGES.brandStory}
            alt="Two SleptWell pillows stacked in a cozy evening bedroom setup"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="lg:col-span-6 space-y-4 text-sm sm:text-base text-brown leading-relaxed">
          <h2 className="font-serif text-3xl text-espresso">Why Japanese pillows are lower</h2>
          <p>
            Traditional pillows often sit 13 to 15 cm high. On your back, your chin gets pushed
            toward your chest; on your side, soft fiberfill collapses flat overnight.
          </p>
          <p>
            Inspired by Japanese <em>makura</em> proportions, SleptWell pairs a lower, steadier
            profile with a breathable 300TC combed cotton outer cover and a universal dual-height
            shape (11 cm on one edge, 9 cm on the other).
          </p>
        </div>
      </div>

      {/* Values */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          {
            title: "Honest materials",
            body: "300TC combed cotton outer covers that zip off cleanly and wash well, paired with a supportive contour core that holds its loft.",
          },
          {
            title: "No exaggerated claims",
            body: "A pillow isn't a medical device. We focus on natural neck alignment, breathability, and steady comfort—nothing more, nothing less.",
          },
          {
            title: "Fair, transparent pricing",
            body: "One flagship pillow, priced fairly without inflated markups, backed by a 30-night home sleep trial.",
          },
        ].map((val) => (
          <div key={val.title} className="p-6 rounded-2xl bg-white-warm border border-sand space-y-2">
            <h3 className="font-serif text-2xl font-medium text-espresso">{val.title}</h3>
            <p className="text-sm text-brown leading-relaxed">{val.body}</p>
          </div>
        ))}
      </section>

      <div className="p-8 sm:p-10 rounded-2xl bg-espresso text-cream flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="space-y-1">
          <h2 className="font-serif text-3xl font-medium">Ready to try it for 30 nights?</h2>
          <p className="text-sm text-sand">
            Use code SLEEP10 for 10% off your first pillow. Free shipping over ₹999.
          </p>
        </div>
        <Link
          href="/product"
          className="shrink-0 min-h-[48px] px-8 rounded-full bg-cream text-espresso text-xs uppercase tracking-[0.12em] font-semibold inline-flex items-center justify-center hover:bg-sand transition-colors"
        >
          See the Pillow
        </Link>
      </div>
    </div>
  );
}

