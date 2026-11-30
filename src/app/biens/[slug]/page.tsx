import React from 'react';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { REAL_PROPERTIES } from '@/data/properties';
import { getCategoryByPropertyType } from '@/data/seoCategories';
import { Header } from '@/components/layout/Header';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { BreadcrumbJsonLd } from '@/components/seo/JsonLd';
import { PropertyDetailClient } from './PropertyDetailClient';
import { SITE_URL, absoluteUrl } from '@/lib/seo';

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return REAL_PROPERTIES.map((property) => ({
    slug: property.slug,
  }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const property = REAL_PROPERTIES.find((p) => p.slug === slug);

  if (!property) {
    return {
      title: 'Bien non trouvé | Nourlina Immobilier Marrakech',
    };
  }

  return {
    title: `${property.title_fr} | Nourlina Immobilier Marrakech`,
    description: property.description_fr.slice(0, 160),
    alternates: {
      canonical: `/biens/${property.slug}`,
    },
    openGraph: {
      title: `${property.title_fr} (Réf: ${property.ref_code})`,
      description: property.description_fr.slice(0, 160),
      url: absoluteUrl(`/biens/${property.slug}`),
      siteName: 'Nourlina Immobilier Marrakech',
      locale: 'fr_FR',
      type: 'article',
      images: [
        {
          url: property.cover_image,
          width: 1200,
          height: 800,
          alt: property.seo_alt_fr,
        },
      ],
    },
  };
}

export default async function PropertyDetailPage({ params }: Props) {
  const { slug } = await params;
  const property = REAL_PROPERTIES.find((p) => p.slug === slug);

  if (!property) {
    notFound();
  }

  const category = getCategoryByPropertyType(property.property_type);
  const absoluteImages = property.gallery_images.map((img) => absoluteUrl(img));

  // RealEstateListing JSON-LD Schema with absolute URLs and agency attribution
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'RealEstateListing',
    name: property.title_fr,
    description: property.description_fr,
    url: absoluteUrl(`/biens/${property.slug}`),
    image: absoluteImages,
    datePosted: property.created_at,
    provider: {
      '@id': `${SITE_URL}/#agency`,
    },
    floorSize:
      property.area_sqm > 0
        ? {
            '@type': 'QuantitativeValue',
            value: property.area_sqm,
            unitCode: 'MTK',
          }
        : undefined,
    numberOfBedrooms: property.bedrooms > 0 ? property.bedrooms : undefined,
    numberOfBathroomsTotal: property.bathrooms > 0 ? property.bathrooms : undefined,
    offers: {
      '@type': 'Offer',
      price: property.price_mad,
      priceCurrency: 'MAD',
      businessFunction:
        property.transaction_type === 'buy'
          ? 'http://purl.org/goodrelations/v1#Sell'
          : 'http://purl.org/goodrelations/v1#LeaseOut',
      availability: 'https://schema.org/InStock',
      url: absoluteUrl(`/biens/${property.slug}`),
    },
    address: {
      '@type': 'PostalAddress',
      addressLocality: property.neighborhood,
      addressRegion: 'Marrakech-Safi',
      addressCountry: 'MA',
    },
  };

  const breadcrumbItems = [
    { name: 'Accueil', path: '/' },
    ...(category
      ? [{ name: category.labelFr, path: `/${category.slug}` }]
      : [{ name: 'Collection', path: '/biens' }]),
    { name: property.title_fr, path: `/biens/${property.slug}` },
  ];

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#1A1918] flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <BreadcrumbJsonLd items={breadcrumbItems} />
      <Header />
      <main className="flex-1 pt-28 pb-20 px-6 md:px-10 max-w-7xl mx-auto w-full">
        <PropertyDetailClient property={property} />
      </main>
      <SiteFooter />
    </div>
  );
}
