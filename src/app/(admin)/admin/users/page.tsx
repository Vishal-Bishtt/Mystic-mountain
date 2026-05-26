"use client";

import React, { useEffect, useState } from "react";
import { Loader2, User, Mail, ShieldAlert, Award } from "lucide-react";
import { toast } from "sonner";

interface UserRecord {
  _id: string;
  name: string;
  email: string;
  role: "admin" | "guest" | "user";
  createdAt: string;
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchUsers = async () => {
    try {
      const res = await fetch("/api/users");
      const data = await res.json();
      if (data.success) {
        setUsers(data.data);
      } else {
        toast.error(data.message || "Failed to load guest registry");
      }
    } catch (error) {
      console.error("Error fetching users:", error);
      toast.error("Error connecting to users API");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  return (
    <div className="space-y-8 animate-fade-in text-neutral-100 font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-6">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-light uppercase tracking-wider">
            Guest Registry
          </h1>
          <p className="text-xs text-neutral-500 font-light">
            Monitor registered profiles, account validation states, and vip tiers.
          </p>
        </div>
      </div>

      {loading ? (
        <div className="py-24 text-center text-neutral-500 space-y-3">
          <Loader2 className="h-8 w-8 text-primary animate-spin mx-auto" />
          <p className="text-xs uppercase tracking-widest">Retrieving resort registry...</p>
        </div>
      ) : users.length === 0 ? (
        <div className="py-20 text-center text-neutral-500 border border-dashed border-white/5 bg-neutral-950/20 rounded-xl">
          <User className="h-8 w-8 text-neutral-600 mx-auto" />
          <p className="text-xs">No registered accounts found in database.</p>
        </div>
      ) : (
        <div className="bg-neutral-900 border border-white/5 rounded-xl overflow-hidden shadow-sm">
          <table className="w-full border-collapse text-left text-xs font-light text-neutral-400">
            <thead>
              <tr className="border-b border-white/5 bg-neutral-950 uppercase tracking-widest text-[9px] text-neutral-500">
                <th className="p-4 font-semibold">User Name</th>
                <th className="p-4 font-semibold">Email</th>
                <th className="p-4 font-semibold">Role Tier</th>
                <th className="p-4 font-semibold">Registration Date</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => {
                const registrationDate = new Date(user.createdAt).toLocaleDateString(undefined, {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                });

                return (
                  <tr key={user._id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                    <td className="p-4 font-semibold text-neutral-200">
                      <div className="flex items-center space-x-2.5">
                        <div className="h-7 w-7 bg-primary/10 rounded-full flex items-center justify-center text-primary border border-primary/20 shrink-0">
                          <User className="h-3.5 w-3.5" />
                        </div>
                        <span>{user.name}</span>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center space-x-1.5">
                        <Mail className="h-3 w-3 text-neutral-600" />
                        <span>{user.email}</span>
                      </div>
                    </td>
                    <td className="p-4">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[8px] uppercase tracking-wider font-bold ${
                          user.role === "admin"
                            ? "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                            : user.role === "guest"
                            ? "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                            : "bg-neutral-500/10 text-neutral-400 border border-neutral-500/20"
                        }`}
                      >
                        {user.role === "admin" ? (
                          <>
                            <ShieldAlert className="h-2.5 w-2.5" />
                            <span>Administrator</span>
                          </>
                        ) : user.role === "guest" ? (
                          <>
                            <Award className="h-2.5 w-2.5" />
                            <span>Premium Guest</span>
                          </>
                        ) : (
                          <span>Valued Guest</span>
                        )}
                      </span>
                    </td>
                    <td className="p-4">{registrationDate}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
