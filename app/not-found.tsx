import Link from "next/link";
import { CrescentMoonIcon } from "@/components/Icons";

export default function NotFoundPage() {
  return (
    <div className="min-h-[65vh] flex items-center justify-center px-4 py-20 text-center">
      <div className="max-w-md space-y-5">
        <div className="w-14 h-14 rounded-full bg-beige border border-sand flex items-center justify-center mx-auto text-caramel">
          <CrescentMoonIcon className="w-7 h-7" />
        </div>
        <p className="text-xs uppercase tracking-[0.14em] text-caramel font-medium">404</p>
        <h1 className="font-serif text-4xl sm:text-5xl font-medium text-espresso">
          Lost in a dream
        </h1>
        <p className="text-sm text-brown leading-relaxed">
          That page doesn&apos;t seem to exist anymore. Let&apos;s get you back to calmer ground.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
          <Link
            href="/"
            className="min-h-[46px] px-7 rounded-full border border-espresso text-espresso text-xs uppercase tracking-[0.12em] font-semibold inline-flex items-center justify-center hover:bg-beige transition-colors"
          >
            Back Home
          </Link>
          <Link
            href="/product"
            className="min-h-[46px] px-7 rounded-full bg-espresso text-cream text-xs uppercase tracking-[0.12em] font-semibold inline-flex items-center justify-center hover:bg-brown transition-colors"
          >
            See the Pillow
          </Link>
        </div>
      </div>
    </div>
  );
}

