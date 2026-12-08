import { Badge, Card } from "@/components/ui";
import type { ClientProfileRow } from "@/lib/clientAuth";

export function ClientsAdminView({ clients }: { clients: ClientProfileRow[] }) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[28px] font-extrabold tracking-tight text-[#121829]">Client Profiles</h1>
        <p className="text-sm text-[#5A6175]">
          Registered clients signed up via Email, Google, or Phone Number ({clients.length}).
        </p>
      </div>

      {clients.length === 0 ? (
        <Card className="p-8 text-center text-sm text-[#5A6175]">
          No client profiles registered yet. Clients can sign up on /login using Email, Google, or Phone.
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {clients.map((c) => (
            <Card key={c.id} className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-extrabold text-[#121829] truncate">
                  {c.full_name || "Unnamed Client"}
                </h2>
                <Badge variant="navy">{c.auth_provider.toUpperCase()}</Badge>
              </div>
              {c.business_name ? (
                <p className="text-xs font-bold text-[#E8590C]">{c.business_name}</p>
              ) : null}
              <div className="text-xs text-[#5A6175] space-y-0.5 font-mono">
                {c.phone ? <p>Phone: {c.phone}</p> : null}
                {c.email ? <p className="truncate">Email: {c.email}</p> : null}
                {c.district ? <p>District: {c.district}</p> : null}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
