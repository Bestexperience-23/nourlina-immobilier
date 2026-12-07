import React from 'react';
import type { Metadata } from 'next';
import { Header } from '@/components/layout/Header';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { BreadcrumbJsonLd, FaqJsonLd } from '@/components/seo/JsonLd';
import { CategoryLandingClient } from '@/components/seo/CategoryLandingClient';
import { SEO_CATEGORIES } from '@/data/seoCategories';
import { getPublicCatalog } from '@/lib/chat/catalog';
import { absoluteUrl } from '@/lib/seo';

export async function buildCategoryMetadata(slug: string): Promise<Metadata> {
  const category = SEO_CATEGORIES[slug];
  if (!category) return {};

  const catalog = await getPublicCatalog({ fresh: true });
  const matching = catalog.filter((p) => p.property_type === category.propertyType);
  const ogImage = matching[0]?.cover_image || '/og-image.jpg';

  return {
    title: category.metaTitleFr,
    description: category.metaDescriptionFr,
    keywords: category.keywordsFr,
    alternates: {
      canonical: `/${category.slug}`,
    },
    openGraph: {
      title: category.metaTitleFr,
      description: category.metaDescriptionFr,
      url: absoluteUrl(`/${category.slug}`),
      siteName: 'Nourlina Immobilier Marrakech',
      locale: 'fr_FR',
      type: 'website',
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: category.h1Fr,
        },
      ],
    },
  };
}

export async function CategoryLandingView({ slug }: { slug: string }) {
  const category = SEO_CATEGORIES[slug];
  const catalog = await getPublicCatalog({ fresh: true });
  const properties = catalog.filter((p) => p.property_type === category.propertyType);

  const collectionJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: category.h1Fr,
    description: category.metaDescriptionFr,
    url: absoluteUrl(`/${category.slug}`),
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: properties.length,
      itemListElement: properties.map((p, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        url: absoluteUrl(`/biens/${p.slug}`),
        name: p.title_fr,
      })),
    },
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#1A1918] flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionJsonLd) }}
      />
      <BreadcrumbJsonLd
        items={[
          { name: 'Accueil', path: '/' },
          { name: 'Collection', path: '/biens' },
          { name: category.labelFr, path: `/${category.slug}` },
        ]}
      />
      <FaqJsonLd faqs={category.faqs} />

      <Header />
      <main className="flex-1 pt-28 pb-20 px-6 md:px-10 max-w-7xl mx-auto w-full">
        <CategoryLandingClient category={category} properties={properties} />
      </main>
      <SiteFooter />
    </div>
  );
}
