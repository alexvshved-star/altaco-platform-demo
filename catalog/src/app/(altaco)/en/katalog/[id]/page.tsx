import MaterialView, { materialMeta, materialParams } from "@/views/Material";
import CatalogHome, { categoryMeta } from "@/views/CatalogHome";
import { CATEGORIES, categoryBySlug } from "@/lib/categories";

// Адреси категорій (Р-80) не збігаються з id матеріалів: це перевіряє збірка (test-units.mjs).
export const dynamicParams = false;
export const generateStaticParams = () => [...CATEGORIES.map((c) => ({ id: c.slug })), ...materialParams()];
type Params = Promise<{ id: string }>;

export async function generateMetadata({ params }: { params: Params }) {
  const { id } = await params;
  const category = categoryBySlug(id);
  return category ? categoryMeta(category, "en") : materialMeta(id, "en");
}
export default async function Page({ params }: { params: Params }) {
  const { id } = await params;
  const category = categoryBySlug(id);
  return category ? <CatalogHome locale="en" category={category} /> : <MaterialView id={id} locale="en" />;
}
