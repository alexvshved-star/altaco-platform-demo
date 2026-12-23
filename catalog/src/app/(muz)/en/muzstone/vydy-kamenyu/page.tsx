import MuzStones, { muzStonesMeta } from "@/views/MuzStones";
export const metadata = muzStonesMeta("en");
export default function Page() { return <MuzStones locale="en" />; }
