import Request, { requestMeta } from "@/views/Request";
export const metadata = requestMeta("en");
export default function Page() { return <Request locale="en" />; }
