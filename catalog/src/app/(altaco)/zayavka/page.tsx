import Request, { requestMeta } from "@/views/Request";
export const metadata = requestMeta("uk");
export default function Page() { return <Request locale="uk" />; }
