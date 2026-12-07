import { ReviewsAdminView } from "@/admin/ReviewsAdminView";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export default async function AdminReviewsPage() {
  const supabase = createSupabaseAdminClient();
  const { data } = await supabase
    .from("reviews")
    .select("*")
    .order("sort_order", { ascending: true });

  return <ReviewsAdminView reviews={data ?? []} />;
}
