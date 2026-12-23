import CatalogHome, { catalogMeta } from "@/views/CatalogHome";
export const metadata = catalogMeta("en");
export default function Page() { return <CatalogHome locale="en" />; }
