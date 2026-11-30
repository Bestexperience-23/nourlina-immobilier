import { CategoryLandingView, buildCategoryMetadata } from '@/components/seo/CategoryLandingView';

export const metadata = buildCategoryMetadata('riads-marrakech');

export default function RiadsMarrakechPage() {
  return <CategoryLandingView slug="riads-marrakech" />;
}
