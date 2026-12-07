import { CategoryLandingView, buildCategoryMetadata } from '@/components/seo/CategoryLandingView';

export const revalidate = 60;

export async function generateMetadata() {
  return buildCategoryMetadata('terrains-al-haouz-marrakech');
}

export default function TerrainsAlHaouzMarrakechPage() {
  return <CategoryLandingView slug="terrains-al-haouz-marrakech" />;
}
