import Link from "next/link";
import Image from "next/image";
import { BadgeCheck, CreditCard, HeartHandshake, ShieldCheck, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/misc";

export const metadata = { title: "About Us" };

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <PageHeader
        title="About Bechedaw.com"
        description="Bangladesh's trusted community marketplace for pre-owned products — built to make buying and selling second-hand goods simple, safe and fair."
      />

      <div className="grid items-center gap-10 lg:grid-cols-2">
        <div className="relative overflow-hidden rounded-[2rem] shadow-soft">
          <Image src="https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=1200&q=80" alt="Community of people shopping together" width={1000} height={700} className="aspect-[4/3] w-full object-cover" />
        </div>
        <div>
          <h2 className="font-display text-3xl text-charcoal">Why “Bechedaw”?</h2>
          <p className="mt-4 leading-relaxed text-charcoal/80">
            In Bangla, <em>bechedaw</em> means “sell it” — a simple idea with a big impact. Every year, thousands of
            quality phones, laptops, sofas, books and motorbikes sit unused in Bangladeshi homes while someone a
            few kilometres away needs exactly that item at a fair price.
          </p>
          <p className="mt-3 leading-relaxed text-charcoal/80">
            Bechedaw.com connects those people safely: sellers are verified with NID review, listings are moderated
            before they go live, payments run through SSLCommerz with server-side verification, and buyers can review
            every delivered order. The result is a calmer, more trustworthy way to trade pre-owned goods — good for
            your wallet and for the planet.
          </p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {[
              { Icon: BadgeCheck, title: "Verified sellers", text: "NID-reviewed, admin-approved." },
              { Icon: ShieldCheck, title: "Moderated listings", text: "Checked before they go live." },
              { Icon: CreditCard, title: "Secure payments", text: "SSLCommerz, verified server-side." },
              { Icon: Sparkles, title: "AI assistant", text: "Finds real listings by budget & city." },
            ].map(({ Icon, title, text }) => (
              <div key={title} className="rounded-2xl border border-neutral-200/80 bg-white p-4 shadow-soft">
                <Icon className="size-6 text-brand-700" />
                <p className="mt-2 font-semibold text-charcoal">{title}</p>
                <p className="text-sm text-muted-foreground">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <section id="terms" className="mt-16 rounded-[2rem] border border-neutral-200/80 bg-white p-8 shadow-soft sm:p-12">
        <h2 className="flex items-center gap-2 font-display text-3xl text-charcoal"><HeartHandshake className="size-7 text-brand-700" /> Terms & marketplace promise</h2>
        <div className="mt-6 grid gap-8 md:grid-cols-3">
          <div>
            <h3 className="font-semibold text-charcoal">For buyers</h3>
            <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-muted-foreground">
              <li>Pay only through Bechedaw checkout (SSLCommerz) — never advance money outside the platform.</li>
              <li>Check the product condition description and seller reviews before ordering.</li>
              <li>Confirm delivery in your dashboard so sellers can keep their track record.</li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold text-charcoal">For sellers</h3>
            <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-muted-foreground">
              <li>List only items you own, with honest condition and real photos.</li>
              <li>Ship promptly after payment confirmation; repeated delays affect your rating.</li>
              <li>Prohibited, stolen or misleading items are removed and accounts may be banned.</li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold text-charcoal">Payments & refunds</h3>
            <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-muted-foreground">
              <li>Payments are verified server-side before an order is marked paid.</li>
              <li>Orders are only confirmed after successful gateway verification.</li>
              <li>Refund requests on paid orders are reviewed by our admin team.</li>
            </ul>
          </div>
        </div>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button asChild><Link href="/listings">Start browsing</Link></Button>
          <Button asChild variant="outline"><Link href="/become-seller">Become a seller</Link></Button>
        </div>
      </section>
    </div>
  );
}
