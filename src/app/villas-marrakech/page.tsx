import { CategoryLandingView, buildCategoryMetadata } from '@/components/seo/CategoryLandingView';

export const revalidate = 60;

export async function generateMetadata() {
  return buildCategoryMetadata('villas-marrakech');
}

export default function VillasMarrakechPage() {
  return <CategoryLandingView slug="villas-marrakech" />;
}
