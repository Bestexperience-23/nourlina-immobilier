import React from 'react';
import { Header } from '@/components/layout/Header';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { Hero } from '@/components/home/Hero';
import { PropertyShowcase } from '@/components/home/PropertyShowcase';
import { HOME_FAQS, HomeSectionsClient } from '@/components/home/HomeSections';
import { FaqJsonLd } from '@/components/seo/JsonLd';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#1A1918] flex flex-col">
      <FaqJsonLd faqs={HOME_FAQS} />

      {/* Editorial Sticky Header */}
      <Header />

      {/* Main Content */}
      <main className="flex-1">
        {/* Full-Bleed Luxury Hero */}
        <Hero />

        {/* Section 1: Curated Real Properties Showcase */}
        <PropertyShowcase />

        {/* Sections 2-6: Expertise, Seller Invite, Verified Reviews, FAQ & Categories */}
        <HomeSectionsClient />
      </main>

      <SiteFooter />
    </div>
  );
}
