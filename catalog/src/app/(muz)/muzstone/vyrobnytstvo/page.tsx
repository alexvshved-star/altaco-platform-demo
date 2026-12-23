import MuzProduction, { productionMeta } from "@/views/MuzProduction";
export const metadata = productionMeta("uk");
export default function Page() { return <MuzProduction locale="uk" />; }
