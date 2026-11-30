import { CategoryLandingView, buildCategoryMetadata } from '@/components/seo/CategoryLandingView';

export const metadata = buildCategoryMetadata('hotels-amizmiz-marrakech');

export default function HotelsAmizmizMarrakechPage() {
  return <CategoryLandingView slug="hotels-amizmiz-marrakech" />;
}
