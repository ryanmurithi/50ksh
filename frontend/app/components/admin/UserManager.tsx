"use client";

import { useEffect, useState } from "react";
import { api } from "@/app/lib/api";

interface UserRow {
  id: string;
  username: string;
  email: string;
  points: number;
  role: string;
  banned: boolean;
}

export function UserManager() {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const res = await api.get("/api/admin/users");
      if (res.ok) {
        const data = await res.json();
        setUsers(Array.isArray(data) ? data : []);
      }
      setLoading(false);
    })();
  }, []);

  async function toggleBan(user: UserRow) {
    const res = await api.patch(`/api/admin/users/${user.id}/ban`, {
      banned: !user.banned,
    });
    if (res.ok) {
      setUsers((prev) =>
        prev.map((u) => (u.id === user.id ? { ...u, banned: !u.banned } : u))
      );
    }
  }

  if (loading) {
    return <div className="h-48 animate-pulse rounded-xl bg-muted" />;
  }

  return (
    <div className="rounded-xl border border-border bg-card overflow-hidden">
      <h2 className="p-4 font-semibold">Users</h2>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="px-4 py-2 text-left text-sm font-medium">Username</th>
              <th className="px-4 py-2 text-left text-sm font-medium">Email</th>
              <th className="px-4 py-2 text-right text-sm font-medium">Points</th>
              <th className="px-4 py-2 text-left text-sm font-medium">Role</th>
              <th className="px-4 py-2 text-left text-sm font-medium">Status</th>
              <th className="px-4 py-2 text-right text-sm font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-b border-border last:border-0">
                <td className="px-4 py-2 font-medium">{u.username}</td>
                <td className="px-4 py-2 text-muted-foreground">{u.email}</td>
                <td className="px-4 py-2 text-right">{u.points.toLocaleString()}</td>
                <td className="px-4 py-2">{u.role}</td>
                <td className="px-4 py-2">{u.banned ? "Banned" : "Active"}</td>
                <td className="px-4 py-2 text-right">
                  <button
                    type="button"
                    onClick={() => toggleBan(u)}
                    className={`text-sm ${u.banned ? "text-yes hover:underline" : "text-no hover:underline"}`}
                  >
                    {u.banned ? "Unban" : "Ban"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
