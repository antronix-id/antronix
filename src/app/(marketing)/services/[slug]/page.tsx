import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ParallaxCosmic } from "@/components/effects/parallax-cosmic";
import { LogoCarousel } from "@/components/sections/logo-carousel";
import { FaqSection } from "@/components/sections/faq-scroller";
import { SERVICES, SERVICE_FAQ, PARTNER_STRIPS, getService } from "@/data";
import { createMetadata } from "@/lib/metadata";
import { ServiceFeatureGrid } from "./sections/feature-grid";
import { ServicePricingTiers } from "./sections/pricing-tiers";

interface ServicePageProps {
  params: Promise<{ slug: string }>;
}

/**
 * Registry SERVICES menutupi semua slug yang sah, jadi slug lain dipotong di
 * level routing dan benar-benar mengembalikan status 404. Kalau dibiarkan default
 * (true), slug tak dikenal dirender saat request dan di-stream, sehingga status
 * HTTP-nya 200 dan hanya ditandai <meta name="robots" content="noindex">.
 */
export const dynamicParams = false;

/**
 * Route dinamis ini hanya menghasilkan slug divisi yang ada di registry, jadi
 * URL publik /services/web-studio & /services/system-lab tetap sama seperti
 * sebelumnya (tidak ada redirect).
 */
export function generateStaticParams() {
  return SERVICES.map((service) => ({ slug: service.slug }));
}

export async function generateMetadata({
  params,
}: ServicePageProps): Promise<Metadata> {
  const { slug } = await params;
  const service = getService(slug);
  if (!service) return {};

  return createMetadata({
    title: service.title,
    description: service.description,
    path: `/services/${service.slug}`,
  });
}

export default async function ServicePage({ params }: ServicePageProps) {
  const { slug } = await params;
  const service = getService(slug);
  if (!service) notFound();

  const { page } = service;
  const partnerStrip = PARTNER_STRIPS[service.slug];

  return (
    <div className="relative min-h-screen">
      {/* HERO SECTION */}
      <section className="relative w-full overflow-hidden -mt-16 sm:-mt-20">
        <ParallaxCosmic
          head={service.title}
          text={page.heroTagline}
          glowColor={page.heroGlow}
          className="w-full min-h-[500px] sm:min-h-[600px]"
        />
      </section>

      {/* PARTNER / TECH LOGO STRIP (hanya divisi yang punya entri) */}
      {partnerStrip && <LogoCarousel {...partnerStrip} />}

      {/* Features Section */}
      <ServiceFeatureGrid service={service} />

      {/* Pricing */}
      <ServicePricingTiers service={service} />

      {/* FAQ SECTION */}
      <section className="relative py-12 sm:py-20 border-t border-white/5 overflow-hidden">
        <FaqSection data={SERVICE_FAQ[service.slug]} />
      </section>
    </div>
  );
}
