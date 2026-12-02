"use client";

import React, { createContext, useContext, useState, useEffect, useRef } from "react";
import { setCacheScope, getCached, setCached } from "@/lib/client-cache";

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  role: "staff" | "admin" | "it_admin";
  status: "pending" | "active" | "suspended";
  department?: string | null;
  phone?: string | null;
  preferred_language?: string | null;
}

interface UserContextValue {
  profile: UserProfile | null;
  setProfile: React.Dispatch<React.SetStateAction<UserProfile | null>>;
}

const UserContext = createContext<UserContextValue>({
  profile: null,
  setProfile: () => {},
});

export function UserProvider({
  initialProfile,
  children,
}: {
  initialProfile: UserProfile | null;
  children: React.ReactNode;
}) {
  const [profile, setProfile] = useState<UserProfile | null>(initialProfile);
  const preloadedUserRef = useRef<string | null>(null);

  // Selaraskan cache scope jika pengguna bertukar peranan demo atau log masuk akaun lain
  setCacheScope(initialProfile?.id ?? null);

  useEffect(() => {
    setProfile(initialProfile);
    const uid = initialProfile?.id ?? null;
    setCacheScope(uid);

    if (!uid || preloadedUserRef.current === uid) return;
    preloadedUserRef.current = uid;

    // Panaskan cache semua tab lain di latar belakang supaya pertukaran halaman berlaku serta-merta (0ms)
    const timer = setTimeout(() => {
      fetch("/api/preload", { credentials: "same-origin" })
        .then((r) => (r.ok ? r.json() : null))
        .then((payload) => {
          if (!payload?.ok || preloadedUserRef.current !== uid) return;
          if (payload.resources && !getCached("resources")) {
            setCached("resources", payload.resources);
          }
          if (payload.notifications && !getCached("notifications")) {
            setCached("notifications", payload.notifications);
          }
          if (payload.bookings && !getCached("bookings:all:")) {
            setCached("bookings:all:", payload.bookings);
          }
          if (payload.waitingList && !getCached("waiting-list")) {
            setCached("waiting-list", payload.waitingList);
          }
          if (payload.approvals && !getCached("approvals")) {
            setCached("approvals", payload.approvals);
          }
          if (payload.users?.length && !getCached("admin-users")) {
            setCached("admin-users", payload.users);
          }
          if (payload.reports && !getCached("reports")) {
            setCached("reports", payload.reports);
          }
        })
        .catch(() => {});
    }, 80);

    return () => clearTimeout(timer);
  }, [initialProfile]);

  return (
    <UserContext.Provider value={{ profile, setProfile }}>
      {children}
    </UserContext.Provider>
  );
}

export function useCurrentUser() {
  return useContext(UserContext);
}
