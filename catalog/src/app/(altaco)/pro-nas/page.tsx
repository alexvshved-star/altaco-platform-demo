import About, { aboutMeta } from "@/views/About";
export const metadata = aboutMeta("uk");
export default function Page() { return <About locale="uk" />; }
