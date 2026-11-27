import { Suspense } from "react";
import { CategoryDetailView } from "@/components/features/category/CategoryDetailView";

interface CategoryDetailPageProps {
  params: Promise<{ slug: string }>;
}

export default async function CategoryDetailPage({
  params,
}: CategoryDetailPageProps) {
  const { slug } = await params;

  return (
    <Suspense>
      <CategoryDetailView slug={slug} />
    </Suspense>
  );
}
