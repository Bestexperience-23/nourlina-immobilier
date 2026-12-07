import { CategoryLandingView, buildCategoryMetadata } from '@/components/seo/CategoryLandingView';

export const revalidate = 60;

export async function generateMetadata() {
  return buildCategoryMetadata('hotels-amizmiz-marrakech');
}

export default function HotelsAmizmizMarrakechPage() {
  return <CategoryLandingView slug="hotels-amizmiz-marrakech" />;
}
