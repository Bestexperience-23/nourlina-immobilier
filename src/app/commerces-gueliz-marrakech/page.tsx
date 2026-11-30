import { CategoryLandingView, buildCategoryMetadata } from '@/components/seo/CategoryLandingView';

export const metadata = buildCategoryMetadata('commerces-gueliz-marrakech');

export default function CommercesGuelizMarrakechPage() {
  return <CategoryLandingView slug="commerces-gueliz-marrakech" />;
}
