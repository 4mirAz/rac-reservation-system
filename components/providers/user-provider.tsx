"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { setCacheScope } from "@/lib/client-cache";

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

  // Selaraskan cache scope jika pengguna bertukar peranan demo atau log masuk akaun lain
  setCacheScope(initialProfile?.id ?? null);

  useEffect(() => {
    setProfile(initialProfile);
    setCacheScope(initialProfile?.id ?? null);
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
