import { CategoryLandingView, buildCategoryMetadata } from '@/components/seo/CategoryLandingView';

export const revalidate = 60;

export async function generateMetadata() {
  return buildCategoryMetadata('appartements-gueliz-marrakech');
}

export default function AppartementsGuelizMarrakechPage() {
  return <CategoryLandingView slug="appartements-gueliz-marrakech" />;
}
