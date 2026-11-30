import { CategoryLandingView, buildCategoryMetadata } from '@/components/seo/CategoryLandingView';

export const metadata = buildCategoryMetadata('appartements-gueliz-marrakech');

export default function AppartementsGuelizMarrakechPage() {
  return <CategoryLandingView slug="appartements-gueliz-marrakech" />;
}
