import MuzHome, { muzHomeMeta } from "@/views/MuzHome";
export const metadata = muzHomeMeta("en");
export default function Page() { return <MuzHome locale="en" />; }
