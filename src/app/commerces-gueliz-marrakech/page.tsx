import { CategoryLandingView, buildCategoryMetadata } from '@/components/seo/CategoryLandingView';

export const revalidate = 60;

export async function generateMetadata() {
  return buildCategoryMetadata('commerces-gueliz-marrakech');
}

export default function CommercesGuelizMarrakechPage() {
  return <CategoryLandingView slug="commerces-gueliz-marrakech" />;
}
