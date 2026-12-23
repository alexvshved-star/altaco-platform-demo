import About, { aboutMeta } from "@/views/About";
export const metadata = aboutMeta("en");
export default function Page() { return <About locale="en" />; }
