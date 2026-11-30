import { CategoryLandingView, buildCategoryMetadata } from '@/components/seo/CategoryLandingView';

export const metadata = buildCategoryMetadata('villas-marrakech');

export default function VillasMarrakechPage() {
  return <CategoryLandingView slug="villas-marrakech" />;
}
