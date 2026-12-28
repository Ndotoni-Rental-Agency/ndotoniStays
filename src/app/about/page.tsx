import { Metadata } from 'next';
import { Moon, PartyPopper, Camera, Waves, Zap, ShieldCheck, MessageCircle, Banknote, Smartphone } from 'lucide-react';

export const metadata: Metadata = {
  title: 'About Us – ndotoni Stays',
  description:
    'ndotoni Stays is Tanzania\'s local booking platform for nightly stays, party venues, photoshoot locations, and event spaces. Built in Dar es Salaam for East Africa.',
  openGraph: {
    title: 'About Us – ndotoni Stays',
    description:
      'Tanzania\'s local booking platform for short-term stays and event spaces.',
  },
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-16">
      {/* Hero */}
      <section className="text-center mb-16">
        <h1 className="text-4xl sm:text-5xl font-bold text-ink-900 mb-4">
          About ndotoni Stays
        </h1>
        <p className="text-lg text-ink-600 max-w-2xl mx-auto">
          We&apos;re building the booking platform East Africa deserves — local
          payments, verified stays, and instant booking on selected stays.
        </p>
      </section>

      {/* Mission */}
      <section className="mb-16">
        <h2 className="text-2xl font-semibold text-ink-900 mb-4">Our Mission</h2>
        <p className="text-ink-700 leading-relaxed">
          Short-term stays in Tanzania are fragmented, untrusted, and hard to book.
          Global platforms weren&apos;t built for this market — they miss local supply,
          don&apos;t support mobile money, and leave guests guessing about property
          quality. We&apos;re changing that.
        </p>
        <p className="text-ink-700 leading-relaxed mt-4">
          ndotoni Stays connects guests with verified apartments, villas, party venues,
          photoshoot locations, and event spaces across Tanzania. Every listing is
          reviewed. Every booking is instant. Every payment works with the methods
          people actually use.
        </p>
      </section>

      {/* What We Offer */}
      <section className="mb-16">
        <h2 className="text-2xl font-semibold text-ink-900 mb-6">What We Offer</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="rounded-xl border border-ink-100 p-6">
            <Moon className="w-6 h-6 text-ink-600 mb-2" />
            <h3 className="font-semibold text-ink-900 mb-1">Nightly Stays</h3>
            <p className="text-ink-600 text-sm">
              Apartments and rooms for a comfortable night in cities across Tanzania.
            </p>
          </div>
          <div className="rounded-xl border border-ink-100 p-6">
            <PartyPopper className="w-6 h-6 text-ink-600 mb-2" />
            <h3 className="font-semibold text-ink-900 mb-1">Parties &amp; Events</h3>
            <p className="text-ink-600 text-sm">
              Birthday venues, celebration spaces, and event locations.
            </p>
          </div>
          <div className="rounded-xl border border-ink-100 p-6">
            <Camera className="w-6 h-6 text-ink-600 mb-2" />
            <h3 className="font-semibold text-ink-900 mb-1">Photoshoots</h3>
            <p className="text-ink-600 text-sm">
              Beautiful backdrops for content creators and photographers.
            </p>
          </div>
          <div className="rounded-xl border border-ink-100 p-6">
            <Waves className="w-6 h-6 text-ink-600 mb-2" />
            <h3 className="font-semibold text-ink-900 mb-1">Beach Getaways</h3>
            <p className="text-ink-600 text-sm">
              Sun, sand, and ocean views in Zanzibar and along the coast.
            </p>
          </div>
        </div>
      </section>

      {/* Why Us */}
      <section className="mb-16">
        <h2 className="text-2xl font-semibold text-ink-900 mb-6">Why ndotoni Stays</h2>
        <ul className="space-y-4">
          <li className="flex items-start gap-3">
            <Zap className="w-5 h-5 text-ink-600 mt-0.5 shrink-0" />
            <div>
              <p className="font-medium text-ink-900">Instant Booking on Selected Stays</p>
              <p className="text-ink-600 text-sm">Look for the Instant Book label to reserve right away. For other stays, the host confirms your dates before you pay.</p>
            </div>
          </li>
          <li className="flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-ink-600 mt-0.5 shrink-0" />
            <div>
              <p className="font-medium text-ink-900">Verified Places</p>
              <p className="text-ink-600 text-sm">Every listing is reviewed. Real photos, accurate descriptions.</p>
            </div>
          </li>
          <li className="flex items-start gap-3">
            <MessageCircle className="w-5 h-5 text-ink-600 mt-0.5 shrink-0" />
            <div>
              <p className="font-medium text-ink-900">WhatsApp Support</p>
              <p className="text-ink-600 text-sm">Chat with us or your host directly on WhatsApp.</p>
            </div>
          </li>
          <li className="flex items-start gap-3">
            <Banknote className="w-5 h-5 text-ink-600 mt-0.5 shrink-0" />
            <div>
              <p className="font-medium text-ink-900">Fair Pricing</p>
              <p className="text-ink-600 text-sm">All fees shown upfront. No hidden charges at check-in.</p>
            </div>
          </li>
          <li className="flex items-start gap-3">
            <Smartphone className="w-5 h-5 text-ink-600 mt-0.5 shrink-0" />
            <div>
              <p className="font-medium text-ink-900">Local Payments</p>
              <p className="text-ink-600 text-sm">Pay with M-Pesa, Stripe, or card — whatever works for you.</p>
            </div>
          </li>
        </ul>
      </section>

      {/* Location */}
      <section className="mb-16">
        <h2 className="text-2xl font-semibold text-ink-900 mb-4">Where We Are</h2>
        <p className="text-ink-700 leading-relaxed">
          ndotoni Stays is built from Dar es Salaam, Tanzania. We currently serve
          properties in Dar es Salaam, Arusha, Zanzibar, Morogoro, Mwanza, and more
          regions across the country.
        </p>
      </section>

      {/* Business Information */}
      <section className="mb-16">
        <h2 className="text-2xl font-semibold text-ink-900 mb-4">Business Registration Information</h2>
        <p className="text-ink-700 leading-relaxed mb-6">
          Ndotoni is operated by a legally registered company in Tanzania, operating with full
          compliance to local regulations and business standards. Ndotoni Technologies Limited
          operates both ndotonistays.com (short-term stays) and ndotoni.com (long-term rentals).
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
          <div className="rounded-xl border border-ink-100 p-6">
            <h3 className="text-sm font-medium text-ink-500 mb-2">Legal Business Name</h3>
            <p className="text-lg font-semibold text-ink-900">NDOTONI TECHNOLOGIES LIMITED</p>
          </div>
          <div className="rounded-xl border border-ink-100 p-6">
            <h3 className="text-sm font-medium text-ink-500 mb-2">Company Type</h3>
            <p className="text-lg font-semibold text-ink-900">Private Limited Company</p>
          </div>
        </div>

        <div className="rounded-xl border border-ink-100 p-6 mb-6">
          <h3 className="text-sm font-medium text-ink-500 mb-2">Principal Place of Business</h3>
          <p className="text-ink-900 leading-relaxed">
            Wazo Hill, Kunduchi Ward<br />
            Kinondoni District, Dar es Salaam<br />
            P.O. Box 14125<br />
            Tanzania
          </p>
        </div>

        <div className="rounded-xl border border-ink-100 p-6">
          <h3 className="text-sm font-medium text-ink-500 mb-2">Director</h3>
          <p className="text-lg font-semibold text-ink-900">Adam Nzinza</p>
        </div>
      </section>

      {/* Contact */}
      <section className="rounded-xl bg-ink-50 p-8 text-center">
        <h2 className="text-2xl font-semibold text-ink-900 mb-2">Get in Touch</h2>
        <p className="text-ink-600 mb-6">
          Questions, feedback, or partnership inquiries — we&apos;d love to hear from you.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <a
            href="https://wa.me/255790720329"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-green-600 px-6 py-3 text-white font-medium hover:bg-green-700 transition-colors"
          >
            <MessageCircle className="w-5 h-5" /> WhatsApp Us
          </a>
          <a
            href="mailto:info@ndotoni.com"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-ink-900 px-6 py-3 text-white font-medium hover:bg-ink-800 transition-colors"
          >
            ✉️ info@ndotoni.com
          </a>
        </div>
      </section>
    </div>
  );
}
