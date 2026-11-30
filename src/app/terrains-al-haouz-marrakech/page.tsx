import { CategoryLandingView, buildCategoryMetadata } from '@/components/seo/CategoryLandingView';

export const metadata = buildCategoryMetadata('terrains-al-haouz-marrakech');

export default function TerrainsAlHaouzMarrakechPage() {
  return <CategoryLandingView slug="terrains-al-haouz-marrakech" />;
}
