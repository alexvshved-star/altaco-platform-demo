import MaterialView, { materialMeta, materialParams } from "@/views/Material";

export const dynamicParams = false;
export const generateStaticParams = materialParams;
type Params = Promise<{ id: string }>;

export async function generateMetadata({ params }: { params: Params }) {
  return materialMeta((await params).id, "uk");
}
export default async function Page({ params }: { params: Params }) {
  return <MaterialView id={(await params).id} locale="uk" />;
}
