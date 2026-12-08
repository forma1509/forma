"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Badge, Button, Card, Input, Select, Toast } from "@/components/ui";

export interface AdminUserRow {
  id: string;
  user_id: string;
  full_name: string;
  email: string;
  role: "owner" | "staff";
  is_active: boolean;
}

export function UsersAdminView({
  users,
  currentUserId,
}: {
  users: AdminUserRow[];
  currentUserId: string;
}) {
  const router = useRouter();
  const [email, setEmail] = React.useState("");
  const [fullName, setFullName] = React.useState("");
  const [role, setRole] = React.useState<"owner" | "staff">("staff");
  const [password, setPassword] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [toast, setToast] = React.useState({ open: false, message: "" });

  const inviteAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          fullName,
          role,
          password: password.trim() || undefined,
        }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        setToast({ open: true, message: json.error ?? "Failed to add user" });
        return;
      }
      setEmail("");
      setFullName("");
      setPassword("");
      setToast({ open: true, message: "Admin user added" });
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  const toggleActive = async (u: AdminUserRow) => {
    const res = await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userId: u.user_id,
        role: u.role,
        isActive: !u.is_active,
      }),
    });
    if (res.ok) {
      setToast({ open: true, message: "Updated admin access" });
      router.refresh();
    } else {
      const d = (await res.json()) as { error?: string };
      setToast({ open: true, message: d.error ?? "Update failed" });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[28px] font-extrabold tracking-tight text-[#121829]">Admin Users</h1>
        <p className="text-sm text-[#5A6175]">
          Only Owners can edit settings, payment methods, and admin users. Staff can manage orders, templates, and prompts.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-5 space-y-4">
          <h2 className="text-base font-extrabold text-[#121829]">Invite or Create Admin</h2>
          <form onSubmit={inviteAdmin} className="space-y-3">
            <Input label="Full Name" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
            <Input label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            <Select
              label="Role"
              value={role}
              onChange={(e) => setRole(e.target.value as "owner" | "staff")}
              options={[
                { value: "staff", label: "Staff" },
                { value: "owner", label: "Owner" },
              ]}
            />
            <Input
              label="Initial Password (optional — leave blank to email invite)"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <Button type="submit" variant="primary" fullWidth disabled={busy}>
              {busy ? "Adding..." : "Add admin user"}
            </Button>
          </form>
        </Card>

        <Card className="lg:col-span-7 space-y-3">
          <h2 className="text-base font-extrabold text-[#121829]">Team Members</h2>
          <ul className="divide-y divide-[#e5e2db]">
            {users.map((u) => (
              <li key={u.id} className="py-3 flex items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-[#121829]">{u.full_name}</span>
                    <Badge variant={u.role === "owner" ? "orange" : "default"}>{u.role}</Badge>
                    {!u.is_active ? <Badge variant="muted">Disabled</Badge> : null}
                  </div>
                  <p className="text-xs text-[#5A6175]">{u.email}</p>
                </div>
                {u.user_id !== currentUserId ? (
                  <Button variant="outline" size="sm" onClick={() => toggleActive(u)}>
                    {u.is_active ? "Disable" : "Enable"}
                  </Button>
                ) : (
                  <span className="text-xs text-[#5A6175]">You</span>
                )}
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Toast open={toast.open} message={toast.message} onClose={() => setToast({ open: false, message: "" })} />
    </div>
  );
}
