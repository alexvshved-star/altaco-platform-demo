import Home, { homeMeta } from "@/views/Home";
export const metadata = homeMeta("en");
export default function Page() { return <Home locale="en" />; }
