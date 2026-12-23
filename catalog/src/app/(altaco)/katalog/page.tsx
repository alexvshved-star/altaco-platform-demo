import CatalogHome, { catalogMeta } from "@/views/CatalogHome";
export const metadata = catalogMeta("uk");
export default function Page() { return <CatalogHome locale="uk" />; }
