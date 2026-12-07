import { CategoryLandingView, buildCategoryMetadata } from '@/components/seo/CategoryLandingView';

export const revalidate = 60;

export async function generateMetadata() {
  return buildCategoryMetadata('riads-marrakech');
}

export default function RiadsMarrakechPage() {
  return <CategoryLandingView slug="riads-marrakech" />;
}
