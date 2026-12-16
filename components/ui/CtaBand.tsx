import Link from "next/link";
import { BOOK_DEMO_HREF } from "@/lib/site";

/** Closing call-to-action used at the bottom of the home page and every inner page. */
export default function CtaBand() {
  return (
    <section className="section section--flush-top" aria-labelledby="cta-title">
      <div className="wrap">
        <div className="cta-band" data-reveal>
          <h2 id="cta-title">Every unanswered ring is a $3,000+ patient booking your competitor.</h2>
          <p>
            Book a free 15-minute discovery call. Hear how Pyrexx AI handles price-shoppers and insurance FAQs on your specialty&apos;s calls, review your EMR integration plan, and get a custom missed-call ROI breakdown.
          </p>
          <Link href={BOOK_DEMO_HREF} className="btn btn--primary btn--lg">
            Book My Free Demo &rarr;
          </Link>
          <small>Signed HIPAA BAA before launch &middot; Keep your existing clinic number &middot; Live in 14 business days</small>
        </div>
      </div>
    </section>
  );
}