import MuzProduction, { productionMeta } from "@/views/MuzProduction";
export const metadata = productionMeta("en");
export default function Page() { return <MuzProduction locale="en" />; }
