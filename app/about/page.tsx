import type { Metadata } from "next";
import Link from "next/link";
import { BRAND, IMAGES } from "@/lib/config";

export const metadata: Metadata = {
  title: "Our Story",
  description:
    "Why SleptWell exists: a personal story about waking up with neck stiffness, discovering Japanese-style low-profile pillows, and building one honest pillow.",
  alternates: { canonical: "/about" },
};

const TEAM = [
  {
    name: "Aarav M.",
    role: "Founder & Product",
    note: "Side sleeper. Spent two years testing contour heights until morning stiffness stopped.",
  },
  {
    name: "Riya S.",
    role: "Materials & Sourcing",
    note: "Handles our 300TC combed cotton weaving and factory quality checks.",
  },
  {
    name: "Kabir N.",
    role: "Customer Care",
    note: "The person who actually reads your emails and helps with 30-night trial returns.",
  },
];

export default function AboutPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-24 space-y-16">
      <header className="max-w-2xl space-y-4">
        <p className="text-xs uppercase tracking-[0.12em] text-caramel font-medium">Our Story</p>
        <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-medium text-espresso leading-tight">
          We started {BRAND.name} because we were tired of waking up sore.
        </h1>
        <p className="text-base text-brown leading-relaxed">
          No grand mission statement—just a simple frustration with pillows that looked fluffy in
          the store and wrecked our necks by morning.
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
          <h2 className="font-serif text-3xl text-espresso">How we found Japanese pillows</h2>
          <p>
            For years, I cycled through ₹500 fiberfill pillows, hotel-style down pillows, and thick
            memory-foam blocks. Every single one sat 13 to 15 cm high. On my back, my chin got
            pushed toward my chest; on my side, the foam collapsed flat by 3 AM.
          </p>
          <p>
            On a trip to Kyoto, I stayed at a small ryokan where the pillow was noticeably lower and
            firmer than anything I&apos;d used back home. It felt unusual on night one—and by night
            four, I woke up without the usual tightness between my shoulder blades.
          </p>
          <p>
            That sent us down a rabbit hole of testing contour heights, breathable cotton weaves, and
            one universal OEM dual-height shape (11 cm on one edge, 9 cm on the other) that works
            without complicated sizing charts.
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
            body: "One flagship pillow, priced fairly without inflated middleman markups, backed by a 30-night home sleep trial.",
          },
        ].map((val) => (
          <div key={val.title} className="p-6 rounded-2xl bg-white-warm border border-sand space-y-2">
            <h3 className="font-serif text-2xl font-medium text-espresso">{val.title}</h3>
            <p className="text-sm text-brown leading-relaxed">{val.body}</p>
          </div>
        ))}
      </section>

      {/* Meet the Team */}
      <section className="space-y-6">
        <div className="space-y-1">
          <p className="text-xs uppercase tracking-[0.12em] text-caramel font-medium">
            The People Behind It
          </p>
          <h2 className="font-serif text-3xl font-medium text-espresso">Meet the team</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TEAM.map((member) => (
            <div
              key={member.name}
              className="p-6 rounded-2xl bg-beige/60 border border-sand space-y-3"
            >
              {/* REPLACE WITH REAL TEAM PHOTO */}
              <div className="w-16 h-16 rounded-full bg-sand/70 border border-caramel/40 flex items-center justify-center font-serif text-xl text-espresso">
                {member.name
                  .split(" ")
                  .map((p) => p[0])
                  .join("")}
              </div>
              <div>
                <h3 className="font-serif text-xl font-medium text-espresso">{member.name}</h3>
                <p className="text-xs uppercase tracking-[0.1em] text-caramel">{member.role}</p>
              </div>
              <p className="text-sm text-brown leading-relaxed">{member.note}</p>
            </div>
          ))}
        </div>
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

