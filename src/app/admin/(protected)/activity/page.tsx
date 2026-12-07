import { Badge, Card } from "@/components/ui";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export default async function AdminActivityPage() {
  const supabase = createSupabaseAdminClient();
  const [{ data: logs }, { data: profiles }] = await Promise.all([
    supabase
      .from("activity_log")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(100),
    supabase.from("profiles").select("user_id, full_name"),
  ]);

  const nameMap = new Map(
    (profiles ?? []).map((p: { user_id: string; full_name: string }) => [p.user_id, p.full_name])
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#121829]">Activity Log</h1>
        <p className="text-sm text-[#5A6175]">Recent admin status updates, payment checks, prompt edits, and settings changes.</p>
      </div>

      <Card>
        {(logs ?? []).length === 0 ? (
          <p className="text-sm text-[#5A6175]">No activity recorded yet.</p>
        ) : (
          <ul className="divide-y divide-[#e5e2db] text-sm">
            {(logs ?? []).map((entry) => (
              <li key={entry.id} className="py-3 flex flex-wrap items-center justify-between gap-2">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <Badge variant="default">{entry.action}</Badge>
                    <span className="font-semibold text-[#121829]">{entry.entity}</span>
                    {entry.entity_id ? (
                      <code className="text-xs text-[#5A6175]">{entry.entity_id}</code>
                    ) : null}
                  </div>
                  <p className="text-xs text-[#5A6175]">
                    Actor: {(entry.actor_id && nameMap.get(entry.actor_id)) || "System"}
                  </p>
                </div>
                <span className="text-xs text-[#5A6175]">
                  {entry.created_at.slice(0, 19).replace("T", " ")}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
