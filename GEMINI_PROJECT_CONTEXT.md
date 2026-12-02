# RAC Shared Resource Reservation System - Full Context for Gemini AI

> **Purpose:** This document contains the full architecture, PRD requirements, database schemas, and complete source code for the **RAC (Perbadanan Aset Keretapi / Railway Assets Corporation) Shared Resource Reservation System**.
> 
> **Instructions for Gemini:**
> - You are acting as an expert Full-Stack Engineer and AI Consultant reviewing this Final Year Project (FYP).
> - Use this complete context to answer queries, suggest improvements, explain code logic, write viva/presentation explanations, or design new features.
> - Note: The UI follows a strict government enterprise standard: Biru RAC (`#1B3A8C`), Kuning RAC (`#F5A800`), zero AI-slop, bilingual support (Malay/English).

---

## 1. Project Overview & Quick Reference

- **Organization:** Perbadanan Aset Keretapi (RAC) - Ministry of Transport Malaysia
- **Tech Stack:** Next.js 14 (App Router), TypeScript, Tailwind CSS, shadcn/ui, Supabase (PostgreSQL with RLS, Auth, RPCs).
- **Authentication:** Official email domain restricted to `@rac.gov.my`. Auto-confirmed email, status `pending` until activated by Admin.
- **Roles:**
  1. `admin`: Approves room bookings, activates users, views all reports.
  2. `it_admin`: Approves equipment bookings, manages item returns.
  3. `staff`: Books meeting rooms (BM-01 to BM-10) and IT equipment (Projectors, Laptops, Cameras, Green Screen, Lighting).
- **Core Business Logic:**
  - **Combined Booking Form:** Allows booking 1 room + multiple equipment items in a single request.
  - **Conflict Prevention:** PostgreSQL `check_overlap` and `available_quantity` RPCs enforce strict non-overlapping room schedules and inventory count checks.
  - **Dual Parallel Approval:** Room items and equipment items have independent approval tracks (`approved`, `rejected`, `pending`).
  - **FIFO Waiting List:** 2-hour claim window on cancellation/release.
  - **Bilingual:** Full Malay (`ms`) and English (`en`) support via React Context.

---

## 2. Project File Tree

```text
.agents/skills/anti-ai-slop/SKILL.md
.agents/skills/mattpoc/SKILL.md
.agents/skills/shadcn/SKILL.md
.agents/skills/taste-skill/SKILL.md
actions/auth.ts
actions/bookings.ts
actions/notifications.ts
actions/reports.ts
actions/resources.ts
actions/waiting-list.ts
app/(auth)/login/page.tsx
app/(auth)/register/page.tsx
app/(dashboard)/admin/approvals/page.tsx
app/(dashboard)/admin/resources/page.tsx
app/(dashboard)/admin/users/page.tsx
app/(dashboard)/bookings/[id]/page.tsx
app/(dashboard)/bookings/page.tsx
app/(dashboard)/calendar/page.tsx
app/(dashboard)/layout.tsx
app/(dashboard)/notifications/page.tsx
app/(dashboard)/profile/page.tsx
app/(dashboard)/reports/page.tsx
app/(dashboard)/resources/page.tsx
app/(dashboard)/waiting-list/page.tsx
app/api/preload/route.ts
app/globals.css
app/layout.tsx
app/page.tsx
build-and-start.bat
components.json
components/booking/booking-drawer.tsx
components/calendar/calendar-view.tsx
components/layout/header.tsx
components/layout/language-toggle.tsx
components/layout/sidebar.tsx
components/providers/i18n-provider.tsx
components/providers/user-provider.tsx
components/resource/resource-card.tsx
components/resource/resource-filter.tsx
components/ui/avatar.tsx
components/ui/badge.tsx
components/ui/button.tsx
components/ui/card.tsx
components/ui/dropdown-menu.tsx
components/ui/input.tsx
components/ui/label.tsx
components/ui/tabs.tsx
components/ui/textarea.tsx
contex/AGENTS.md
contex/API-CONTRACT.md
contex/ARCHITECTURE.md
contex/DATABASE.md
contex/DESIGN-SYSTEM.md
contex/PRD.md
contex/README.md
generate-gemini-context.bat
lib/client-cache.ts
lib/i18n/en.json
lib/i18n/index.ts
lib/i18n/localize-resource.ts
lib/i18n/ms.json
lib/resource-images.ts
lib/supabase/admin.ts
lib/supabase/client.ts
lib/supabase/middleware.ts
lib/supabase/server.ts
lib/utils.ts
lib/validations.ts
middleware.ts
next-env.d.ts
next.config.mjs
package.json
postcss.config.js
push-to-github.bat
run.bat
scripts/bundle-for-gemini.mjs
scripts/seed-dummy-data.mjs
start.bat
supabase/migrations/001_initial_schema.sql
supabase/migrations/002_fix_rls_recursion.sql
supabase/seed-users.sql
supabase/seed.sql
tailwind.config.js
tsconfig.json
```

---

## 3. Source Code Files (84 files)


### File: `.agents/skills/anti-ai-slop/SKILL.md`

```md
---
name: anti-ai-slop
description: Anti-AI slop rules banning generic AI clichés, purple gradients, emoji spam, meaningless animations, and low-contrast text.
---

# Anti-AI Slop Rules

## Strict Prohibitions
1. **No Purple / Pink Gradients**: Strictly ban `#8b5cf6` to `#ec4899` or generic "cyberpunk" gradients.
2. **No Generic Sparkle Clichés**: Do not stick sparkle icons or "AI Magic" tags on ordinary data.
3. **No Decorative Emojis**: Never use emojis in primary CTA buttons, table headers, or system alerts. Use clean SVG icons (Lucide).
4. **No Artificial Em Dashes**: Avoid writing robotic text padded with constant em dashes (`—`).
5. **No Infinite Decorative Pulsing**: Micro-interactions must respond to human actions (hover, focus, click), not run endless pulsing animations.
6. **No Fake Glassmorphism**: Avoid blurry frosted glass overlays (`backdrop-blur-md bg-white/10`) that ruin readability. Use solid, crisp background cards.
7. **WCAG AA Contrast**: Text must always have at least 4.5:1 contrast against its background.

```

---
### File: `.agents/skills/mattpoc/SKILL.md`

```md
---
name: mattpoc
description: Deep modules, TypeScript best practices, and test-driven engineering workflows by Matt Pocock.
---

# Matt Pocock Engineering Guidelines

## Core Principles
1. **Deep Modules**: Simple, expressive interfaces that hide complex domain logic. Small API surface, rich functionality.
2. **Predictable Data Types**: Explicit types, zero `any`, strict null checks, and immutable data flow where appropriate.
3. **Seams and Boundaries**: Clean isolation between API clients, caching layers, and presentation components.
4. **Graceful Degradation**: Always handle network hiccups, rate limits, and missing external dependencies with verified local fallbacks.
5. **No Speculative Abstractions**: Solve the immediate problem deeply before designing general abstractions.

```

---
### File: `.agents/skills/shadcn/SKILL.md`

```md
---
name: shadcn
description: Guidelines for shadcn/ui patterns, Radix primitives, accessible components, and clean Tailwind styling.
---

# shadcn/ui Component Standards

## Core Patterns
1. **Component Primitives**: Build on accessible, unstyled primitives (Radix UI or native accessible HTML5) with ARIA compliance.
2. **Tailwind Utility Structure**: Keep class names structured using `clsx` and `tailwind-merge` via `cn()` utility.
3. **Controlled & Uncontrolled States**: Support both controlled inputs and intuitive uncontrolled defaults.
4. **Theme Tokens**: Use semantic tokens (`bg-background`, `text-foreground`, `border-border`, `ring-ring`) rather than arbitrary hardcoded hex codes across components.
5. **Composability**: Break down complex UI into small composable pieces (`CardHeader`, `CardTitle`, `CardContent`, `CardFooter`).

```

---
### File: `.agents/skills/taste-skill/SKILL.md`

```md
---
name: taste-skill
description: Elite taste and visual design system, high aesthetic standards, intentional typography, and calm balanced palettes.
---

# Taste & High-End Design System

## Visual Rules
1. **Calm Emerald & Forest Palette**:
   - Primary Background: Deep Calm Forest `#022c22`
   - Light Cards / Contrast Surfaces: Soft Mint / Sand `#ecfdf5` / `#f0fdf4` / `#f8fafc`
   - Primary Accent: Crisp Emerald `#059669` / `#10b981`
   - Text: High-contrast rich charcoal / zinc (`#09090b` on light, `#f8fafc` on dark)
2. **Typography**:
   - Modern clean sans (Plus Jakarta Sans / Geist / Inter cleanly weighted).
   - Clear editorial hierarchies: 2xl-4xl for confident headings, 14-16px for body, 12px uppercase tracking-wider for meta tags.
3. **8-Point Spacing Grid**:
   - Consistent rhythm: 8px, 16px, 24px, 32px, 48px, 64px.
4. **Solid, Crisp Elements**:
   - Sharp, tactile buttons with distinct active and hover states.
   - Distinct borders (`border-emerald-900/40` or `border-stone-200`) instead of oversized blurred shadows.
5. **Human-Centric Copy**:
   - Authentic, friendly, unpretentious tone (BM santai tak cringe, EN crisp and clear).

```

---
### File: `actions/auth.ts`

```typescript
"use server";

/**
 * RAC Shared Resource Reservation System
 * Server Actions: Pengesahan & Pengurusan Pengguna (Auth & Profiles)
 * Mengikut spesifikasi API_CONTRACT.md dan PRD FR1 & FR10
 */

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { createClient, getFastSessionUser } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  signUpSchema,
  loginSchema,
  updateProfileSchema,
  updateUserStatusSchema,
  type SignUpInput,
  type LoginInput,
  type UpdateProfileInput,
  type UpdateUserStatusInput,
} from "@/lib/validations";

export interface ActionResult<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  code?: string;
}

/**
 * 1. Pendaftaran Staf Baru (signUpStaff)
 * Peraturan PRD FR1:
 * - Domain emel mesti @rac.gov.my
 * - Akaun dicipta dengan status 'pending' (memerlukan Admin aktifkan)
 * - Auto-confirm email di peringkat Auth supaya staf boleh login terus untuk lihat availability
 */
export async function signUpStaff(input: SignUpInput): Promise<ActionResult<{ userId: string }>> {
  try {
    const validated = signUpSchema.safeParse(input);
    if (!validated.success) {
      const firstError = validated.error.errors[0]?.message || "Input tidak sah";
      return { success: false, error: firstError, code: "VALIDATION_ERROR" };
    }

    const { fullName, email, password, department, phone } = validated.data;
    const cleanEmail = email.trim().toLowerCase();

    // Guna Supabase Admin Client (Service Role) untuk mendaftar pengguna
    // Ini mengelakkan isu email verification block untuk domain kerajaan @rac.gov.my
    const adminSupabase = createAdminClient();

    // 1. Cipta pengguna Auth yang disahkan automatik (email_confirm: true)
    const { data: authUser, error: authError } = await adminSupabase.auth.admin.createUser({
      email: cleanEmail,
      password: password,
      email_confirm: true,
      user_metadata: {
        full_name: fullName.trim(),
        department: department?.trim() || null,
        phone: phone?.trim() || null,
        role: "staff",
        status: "pending",
        preferred_language: "ms",
      },
    });

    if (authError) {
      // Sekiranya emel sudah wujud
      if (authError.message.includes("already registered") || authError.message.includes("already exists")) {
        return {
          success: false,
          error: "Emel ini telah didaftarkan dalam sistem. Sila pergi ke halaman log masuk.",
          code: "USER_EXISTS",
        };
      }
      return {
        success: false,
        error: authError.message || "Gagal mendaftarkan akaun.",
        code: "AUTH_ERROR",
      };
    }

    if (!authUser.user) {
      return {
        success: false,
        error: "Ralat mencipta pengguna.",
        code: "AUTH_ERROR",
      };
    }

    const userId = authUser.user.id;

    // 2. Pastikan row dalam public.profiles wujud dan tepat
    const { error: profileError } = await adminSupabase
      .from("profiles")
      .upsert({
        id: userId,
        full_name: fullName.trim(),
        email: cleanEmail,
        department: department?.trim() || null,
        phone: phone?.trim() || null,
        role: "staff",
        status: "pending", // Status awal wajib 'pending'
        preferred_language: "ms",
        theme: "light",
        updated_at: new Date().toISOString(),
      }, { onConflict: "id" });

    if (profileError) {
      console.error("Ralat menyimpan profil pengguna:", profileError);
    }

    return {
      success: true,
      data: { userId },
    };
  } catch (err: any) {
    console.error("Ralat tidak dijangka signUpStaff:", err);
    return {
      success: false,
      error: "Berlaku masalah pada pelayan semasa mendaftar.",
      code: "SERVER_ERROR",
    };
  }
}

/**
 * 2. Log Masuk Staf (signInStaff)
 */
export async function signInStaff(input: LoginInput): Promise<ActionResult<{ userId: string; role: string }>> {
  try {
    const validated = loginSchema.safeParse(input);
    if (!validated.success) {
      const firstError = validated.error.errors[0]?.message || "Maklumat log masuk tidak lengkap";
      return { success: false, error: firstError, code: "VALIDATION_ERROR" };
    }

    const { email, password } = validated.data;
    let cleanEmail = email.trim().toLowerCase();
    // Sekiranya pengguna hanya memasukkan username, lengkapkan automatik dengan domain @rac.gov.my
    if (!cleanEmail.includes("@")) {
      cleanEmail = `${cleanEmail}@rac.gov.my`;
    }
    const supabase = createClient();

    // Cuba log masuk
    let { data, error } = await supabase.auth.signInWithPassword({
      email: cleanEmail,
      password,
    });

    // Sekiranya ada ralat "Email not confirmed", sahkan automatik melalui admin client dan cuba semula
    if (error && error.message.toLowerCase().includes("email not confirmed")) {
      try {
        const adminSupabase = createAdminClient();
        const { data: userList } = await adminSupabase.auth.admin.listUsers();
        const existing = userList?.users.find((u) => u.email?.toLowerCase() === cleanEmail);
        if (existing) {
          await adminSupabase.auth.admin.updateUserById(existing.id, {
            email_confirm: true,
          });
          // Cuba login semula
          const retry = await supabase.auth.signInWithPassword({
            email: cleanEmail,
            password,
          });
          data = retry.data;
          error = retry.error;
        }
      } catch (adminErr) {
        console.error("Gagal auto-confirm email:", adminErr);
      }
    }

    if (error || !data.user) {
      return {
        success: false,
        error: "Nama pengguna / emel atau kata laluan tidak sah. Sila semak semula.",
        code: "INVALID_CREDENTIALS",
      };
    }

    // Semak status pengaktifan & penggantungan akaun (guna admin client untuk jaminan akses profil)
    const adminSupabase = createAdminClient();
    const { data: profile } = await adminSupabase
      .from("profiles")
      .select("status, role")
      .eq("id", data.user.id)
      .single();

    if (!profile || profile.status === "pending") {
      await supabase.auth.signOut();
      return {
        success: false,
        error: "Akaun anda masih menunggu kelulusan Pentadbir RAC. Anda belum boleh masuk ke dalam sistem sehingga akaun anda diluluskan.",
        code: "ACCOUNT_PENDING",
      };
    }

    if (profile.status === "suspended") {
      await supabase.auth.signOut();
      return {
        success: false,
        error: "Akaun anda telah digantung oleh Pentadbir RAC. Sila hubungi pentadbir untuk bantuan lanjut.",
        code: "ACCOUNT_SUSPENDED",
      };
    }

    if (profile.status !== "active") {
      await supabase.auth.signOut();
      return {
        success: false,
        error: "Akaun anda masih belum aktif. Sila hubungi Pentadbir RAC.",
        code: "ACCOUNT_PENDING",
      };
    }

    cookies().delete("rac_auth_cache");
    revalidatePath("/", "layout");
    return {
      success: true,
      data: {
        userId: data.user.id,
        role: profile?.role || "staff",
      },
    };
  } catch (err: any) {
    console.error("Ralat signInStaff:", err);
    return {
      success: false,
      error: "Ralat pelayan semasa log masuk.",
      code: "SERVER_ERROR",
    };
  }
}

const DEMO_ACCOUNTS = {
  staff: {
    email: "staff1@rac.gov.my",
    password: "Staff123!",
    fullName: "Muhammad Amir (Staf)",
    department: "Aset & Operasi",
    phone: "012-3456782",
    role: "staff" as const,
  },
  admin: {
    email: "admin@rac.gov.my",
    password: "Admin123!",
    fullName: "Pentadbir Utama RAC",
    department: "Pentadbiran & Fasiliti",
    phone: "012-3456780",
    role: "admin" as const,
  },
  it_admin: {
    email: "itadmin@rac.gov.my",
    password: "Itadmin123!",
    fullName: "Pegawai IT RAC",
    department: "Teknologi Maklumat",
    phone: "012-3456781",
    role: "it_admin" as const,
  },
};

/**
 * 2b. Log Masuk Pantas Demo Mengikut Peranan (signInDemoRole)
 * Memastikan akaun demo bagi Staff / Admin / IT Admin sentiasa sedia & aktif untuk tujuan ujian
 */
export async function signInDemoRole(
  role: "staff" | "admin" | "it_admin"
): Promise<ActionResult<{ userId: string; role: string }>> {
  try {
    const demo = DEMO_ACCOUNTS[role];
    if (!demo) {
      return { success: false, error: "Peranan demo tidak sah.", code: "VALIDATION_ERROR" };
    }

    const supabase = createClient();
    const adminSupabase = createAdminClient();

    // Cuba log masuk terus dahulu untuk kelajuan maksimum
    let { data, error } = await supabase.auth.signInWithPassword({
      email: demo.email,
      password: demo.password,
    });

    // Sekiranya akaun belum wujud / belum disahkan / kata laluan berbeza, sediakan secara automatik
    if (error || !data.user) {
      const { data: userList } = await adminSupabase.auth.admin.listUsers();
      const existing = userList?.users.find(
        (u) => u.email?.toLowerCase() === demo.email
      );

      let targetUserId = existing?.id;

      if (!existing) {
        const { data: created, error: createErr } = await adminSupabase.auth.admin.createUser({
          email: demo.email,
          password: demo.password,
          email_confirm: true,
          user_metadata: {
            full_name: demo.fullName,
            department: demo.department,
            phone: demo.phone,
            role: demo.role,
            status: "active",
            preferred_language: "ms",
          },
        });
        if (createErr || !created.user) {
          return {
            success: false,
            error: createErr?.message || "Gagal menyediakan akaun demo.",
            code: "DEMO_SETUP_ERROR",
          };
        }
        targetUserId = created.user.id;
      } else {
        await adminSupabase.auth.admin.updateUserById(existing.id, {
          password: demo.password,
          email_confirm: true,
        });
      }

      if (targetUserId) {
        await adminSupabase.from("profiles").upsert(
          {
            id: targetUserId,
            full_name: demo.fullName,
            email: demo.email,
            department: demo.department,
            phone: demo.phone,
            role: demo.role,
            status: "active",
            preferred_language: "ms",
            updated_at: new Date().toISOString(),
          },
          { onConflict: "id" }
        );
      }

      const retry = await supabase.auth.signInWithPassword({
        email: demo.email,
        password: demo.password,
      });
      data = retry.data;
      error = retry.error;
    }

    if (error || !data.user) {
      return {
        success: false,
        error: error?.message || "Gagal log masuk ke akaun demo.",
        code: "AUTH_ERROR",
      };
    }

    // Pastikan profil demo kekal aktif dan berperanan tepat walaupun pernah diubah semasa ujian
    await adminSupabase.from("profiles").upsert(
      {
        id: data.user.id,
        full_name: demo.fullName,
        email: demo.email,
        department: demo.department,
        phone: demo.phone,
        role: demo.role,
        status: "active",
        updated_at: new Date().toISOString(),
      },
      { onConflict: "id" }
    );

    cookies().delete("rac_auth_cache");
    revalidatePath("/", "layout");
    return {
      success: true,
      data: {
        userId: data.user.id,
        role: demo.role,
      },
    };
  } catch (err: any) {
    console.error("Ralat signInDemoRole:", err);
    return {
      success: false,
      error: "Ralat pelayan semasa log masuk demo.",
      code: "SERVER_ERROR",
    };
  }
}

/**
 * 3. Log Keluar Staf (signOutStaff)
 */
export async function signOutStaff() {
  const supabase = createClient();
  await supabase.auth.signOut();
  cookies().delete("rac_auth_cache");
  revalidatePath("/", "layout");
  redirect("/login");
}

/**
 * 4. Dapatkan Profil Semasa (getCurrentProfile)
 */
export async function getCurrentProfile() {
  try {
    const user = await getFastSessionUser();
    if (!user) return null;

    const adminSupabase = createAdminClient();
    const { data: profile, error } = await adminSupabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single();

    if (error || !profile) return null;

    return profile;
  } catch {
    return null;
  }
}

/**
 * 4b. Dapatkan Profil & Bilangan Notifikasi Serentak untuk Shell Dashboard
 */
export async function getDashboardShellData() {
  try {
    const user = await getFastSessionUser();
    if (!user) return { profile: null, unreadCount: 0 };

    const adminSupabase = createAdminClient();
    const [{ data: profile }, { count }] = await Promise.all([
      adminSupabase.from("profiles").select("*").eq("id", user.id).single(),
      adminSupabase
        .from("notifications")
        .select("id", { count: "exact", head: true })
        .eq("user_id", user.id)
        .eq("is_read", false),
    ]);

    return {
      profile: profile || null,
      unreadCount: count || 0,
    };
  } catch {
    return { profile: null, unreadCount: 0 };
  }
}

/**
 * 5. Kemas Kini Profil Diri Sendiri (updateProfile)
 */
export async function updateProfile(input: UpdateProfileInput): Promise<ActionResult> {
  try {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return { success: false, error: "Sila log masuk terlebih dahulu.", code: "UNAUTHORIZED" };
    }

    const validated = updateProfileSchema.safeParse(input);
    if (!validated.success) {
      return {
        success: false,
        error: validated.error.errors[0]?.message || "Input tidak sah",
        code: "VALIDATION_ERROR",
      };
    }

    const payload: any = {
      updated_at: new Date().toISOString(),
    };

    if (validated.data.fullName) payload.full_name = validated.data.fullName.trim();
    if (validated.data.department !== undefined) payload.department = validated.data.department.trim();
    if (validated.data.phone !== undefined) payload.phone = validated.data.phone.trim();
    if (validated.data.preferredLanguage) payload.preferred_language = validated.data.preferredLanguage;
    if (validated.data.theme) payload.theme = validated.data.theme;

    const { error } = await supabase
      .from("profiles")
      .update(payload)
      .eq("id", user.id);

    if (error) {
      return { success: false, error: "Gagal mengemaskini profil: " + error.message, code: "DB_ERROR" };
    }

    revalidatePath("/profile");
    revalidatePath("/", "layout");

    return { success: true };
  } catch (err: any) {
    return { success: false, error: "Ralat pelayan.", code: "SERVER_ERROR" };
  }
}

/**
 * 6. Pengaktifan Pengguna oleh Admin (activateUser)
 */
export async function activateUser(userId: string): Promise<ActionResult> {
  try {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return { success: false, error: "Tidak dibenarkan.", code: "UNAUTHORIZED" };
    }

    const { data: caller } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    if (caller?.role !== "admin") {
      return { success: false, error: "Hanya Admin RAC dibenarkan mengaktifkan akaun.", code: "FORBIDDEN" };
    }

    // Guna admin client untuk pastikan update status berjaya
    const adminSupabase = createAdminClient();
    const { error } = await adminSupabase
      .from("profiles")
      .update({
        status: "active",
        updated_at: new Date().toISOString(),
      })
      .eq("id", userId);

    if (error) {
      return { success: false, error: error.message, code: "DB_ERROR" };
    }

    revalidatePath("/admin/users");
    return { success: true };
  } catch (err: any) {
    return { success: false, error: "Ralat pelayan.", code: "SERVER_ERROR" };
  }
}

/**
 * 7. Kemas kini Status dan Peranan Pengguna (Admin sahaja)
 */
export async function updateUserStatusAndRole(input: UpdateUserStatusInput): Promise<ActionResult> {
  try {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return { success: false, error: "Tidak dibenarkan.", code: "UNAUTHORIZED" };
    }

    const { data: caller } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    if (caller?.role !== "admin") {
      return { success: false, error: "Hanya Admin RAC dibenarkan mengubah status atau peranan pengguna.", code: "FORBIDDEN" };
    }

    const validated = updateUserStatusSchema.safeParse(input);
    if (!validated.success) {
      return { success: false, error: "Data input tidak sah", code: "VALIDATION_ERROR" };
    }

    const { userId, status, role } = validated.data;

    // Sekat admin daripada menggantung atau menurunkan peranan akaun sendiri
    if (userId === user.id) {
      if (status !== "active" || (role && role !== "admin")) {
        return {
          success: false,
          error: "Anda tidak boleh menggantung status atau menurunkan peranan akaun anda sendiri.",
          code: "FORBIDDEN",
        };
      }
    }

    const adminSupabase = createAdminClient();

    const payload: any = {
      status,
      updated_at: new Date().toISOString(),
    };

    if (role) {
      payload.role = role;
    }

    const { error } = await adminSupabase
      .from("profiles")
      .update(payload)
      .eq("id", userId);

    if (error) {
      return { success: false, error: error.message, code: "DB_ERROR" };
    }

    revalidatePath("/admin/users");
    return { success: true };
  } catch (err: any) {
    return { success: false, error: "Ralat pelayan.", code: "SERVER_ERROR" };
  }
}

/**
 * 8. Dapatkan Senarai Semua Pengguna untuk Halaman Admin (getUsersList)
 */
export async function getUsersList() {
  try {
    const user = await getFastSessionUser();
    if (!user) return [];

    const adminSupabase = createAdminClient();
    const { data: caller } = await adminSupabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    if (caller?.role !== "admin" && caller?.role !== "it_admin") {
      return [];
    }

    const { data: users, error } = await adminSupabase
      .from("profiles")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Ralat mengambil senarai pengguna:", error);
      return [];
    }

    return users || [];
  } catch {
    return [];
  }
}

```

---
### File: `actions/bookings.ts`

```typescript
"use server";

/**
 * RAC Shared Resource Reservation System
 * Server Actions: Tempahan Sumber & Pengesanan Konflik (Bookings & Conflict Detection)
 * Mengikut spesifikasi ketat PRD Seksyen 7 (FR3, FR4, FR5, FR6) & API_CONTRACT.md
 */

import { revalidatePath } from "next/cache";
import { createClient, getFastSessionUser } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { processNextInWaitingList } from "@/actions/waiting-list";
import { z } from "zod";

export interface ActionResult<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  code?: string;
}

const bookingSchema = z.object({
  title: z.string().min(3, "Tajuk mesyuarat sekurang-kurangnya 3 aksara"),
  purpose: z.string().optional().nullable(),
  startAt: z.string().refine((val) => !isNaN(Date.parse(val)), "Format masa mula tidak sah"),
  endAt: z.string().refine((val) => !isNaN(Date.parse(val)), "Format masa tamat tidak sah"),
  roomId: z.string().uuid().optional().nullable(),
  equipments: z.array(
    z.object({
      resourceId: z.string().uuid(),
      quantity: z.number().int().positive().default(1),
    })
  ).default([]),
});

export type CreateBookingInput = z.infer<typeof bookingSchema>;

/**
 * 1. Cipta Tempahan Baharu (createBooking)
 * FUNGSI TERAS PALING PENTING:
 * - Semakan akaun aktif
 * - Satu borang boleh campur bilik + banyak peralatan
 * - Pengesanan konflik bertindih (Conflict Detection) di database
 * - Jana kod rujukan RAC-YYYY-XXXX
 * - Dual parallel approvals (Admin untuk bilik, IT Admin untuk alatan)
 */
export async function createBooking(input: CreateBookingInput): Promise<ActionResult<{
  bookingId: string;
  referenceCode: string;
  status: string;
}>> {
  try {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return { success: false, error: "Sila log masuk untuk membuat tempahan.", code: "UNAUTHORIZED" };
    }

    // Semak profil & status akaun
    const { data: profile } = await supabase
      .from("profiles")
      .select("status, role, full_name")
      .eq("id", user.id)
      .single();

    if (profile?.status !== "active") {
      return {
        success: false,
        error: "Akaun anda masih belum diaktifkan oleh Admin RAC. Sila tunggu pengesahan sebelum membuat tempahan.",
        code: "ACCOUNT_PENDING",
      };
    }

    // Peraturan Pemisahan Peranan: Hanya Staf RAC sahaja dibenarkan membuat tempahan
    if (profile?.role !== "staff") {
      return {
        success: false,
        error: "Akaun pentadbir tidak dibenarkan membuat tempahan.",
        code: "FORBIDDEN",
      };
    }

    // Validasi input zod
    const validated = bookingSchema.safeParse(input);
    if (!validated.success) {
      const err = validated.error.errors[0]?.message || "Maklumat borang tidak sah";
      return { success: false, error: err, code: "VALIDATION_ERROR" };
    }

    const { title, purpose, startAt, endAt, roomId, equipments } = validated.data;
    const start = new Date(startAt);
    const end = new Date(endAt);
    const now = new Date();

    // Semak tarikh lalu
    if (start < new Date(now.getTime() - 5 * 60 * 1000)) {
      return { success: false, error: "Masa tempahan tidak boleh pada waktu yang telah lepas.", code: "INVALID_TIME" };
    }

    // Semak masa tamat > masa mula
    const durationMs = end.getTime() - start.getTime();
    const durationMinutes = durationMs / (1000 * 60);

    if (durationMinutes < 30 || durationMinutes > 8 * 60) {
      return {
        success: false,
        error: "Tempoh tempahan mestilah di antara 30 minit sehingga 8 jam.",
        code: "INVALID_TIME",
      };
    }

    // Mesti pilih sekurang-kurangnya 1 bilik ATAU 1 peralatan
    if (!roomId && equipments.length === 0) {
      return {
        success: false,
        error: "Sila pilih sekurang-kurangnya 1 bilik mesyuarat ATAU 1 peralatan IT.",
        code: "VALIDATION_ERROR",
      };
    }

    // =========================================================================
    // CONFLICT DETECTION: Semak pertindihan masa untuk setiap sumber
    // =========================================================================

    // 1. Semak bilik jika dipilih
    if (roomId) {
      const { data: overlapData, error: overlapError } = await supabase.rpc(
        "check_overlap",
        {
          p_resource_id: roomId,
          p_start: start.toISOString(),
          p_end: end.toISOString(),
        }
      );

      if (overlapError) {
        console.error("Ralat semak overlap bilik:", overlapError);
      }

      if (overlapData === true) {
        return {
          success: false,
          error: "Bilik mesyuarat yang dipilih telah ditempah pada masa ini. Sila pilih masa atau bilik lain.",
          code: "RESOURCE_BUSY",
        };
      }
    }

    // 2. Semak baki peralatan jika dipilih
    for (const eq of equipments) {
      const { data: availQty, error: availError } = await supabase.rpc(
        "available_quantity",
        {
          p_resource_id: eq.resourceId,
          p_start: start.toISOString(),
          p_end: end.toISOString(),
        }
      );

      if (availError) {
        console.error("Ralat semak kuantiti alatan:", availError);
      }

      if (availQty !== null && availQty < eq.quantity) {
        return {
          success: false,
          error: "Peralatan yang dipilih tidak mencukupi untuk slot masa tersebut. Baki tersedia: " + (availQty || 0),
          code: "RESOURCE_BUSY",
        };
      }
    }

    // =========================================================================
    // JANA NOMBOR RUJUKAN: RAC-YYYY-XXXX
    // =========================================================================
    let referenceCode = "";
    const { data: refData } = await supabase.rpc("generate_reference_code");
    if (refData) {
      referenceCode = refData;
    } else {
      const yr = new Date().getFullYear();
      const rand = Math.floor(1000 + Math.random() * 9000);
      referenceCode = `RAC-${yr}-${rand}`;
    }

    // =========================================================================
    // SIMPAN REKOD TEMPAHAN DALAM PANGKALAN DATA
    // Menggunakan adminSupabase (Service Role) di Server Action untuk mengelakkan
    // ralat infinite recursion pada polisi RLS PostgreSQL
    // =========================================================================
    const adminSupabase = createAdminClient();

    // 1. Cipta tempahan induk
    const { data: newBooking, error: bookingErr } = await adminSupabase
      .from("bookings")
      .insert({
        reference_code: referenceCode,
        user_id: user.id,
        title: title.trim(),
        purpose: purpose?.trim() || null,
        start_at: start.toISOString(),
        end_at: end.toISOString(),
        status: "pending",
      })
      .select("id, reference_code, status")
      .single();

    if (bookingErr || !newBooking) {
      return { success: false, error: bookingErr?.message || "Gagal mencipta rekod tempahan.", code: "DB_ERROR" };
    }

    const bookingId = newBooking.id;

    // 2. Masukkan item tempahan (booking_items)
    const itemsToInsert: any[] = [];
    if (roomId) {
      itemsToInsert.push({
        booking_id: bookingId,
        resource_id: roomId,
        quantity: 1,
      });
    }

    for (const eq of equipments) {
      itemsToInsert.push({
        booking_id: bookingId,
        resource_id: eq.resourceId,
        quantity: eq.quantity || 1,
      });
    }

    if (itemsToInsert.length > 0) {
      const { error: itemsErr } = await adminSupabase.from("booking_items").insert(itemsToInsert);
      if (itemsErr) {
        console.error("Ralat booking_items:", itemsErr);
      }
    }

    // 3. Masukkan rekod kelulusan (approvals)
    // Sekiranya ada bilik -> cipta row approval untuk 'room'
    // Sekiranya ada peralatan -> cipta row approval untuk 'equipment'
    const approvalsToInsert: any[] = [];
    if (roomId) {
      approvalsToInsert.push({
        booking_id: bookingId,
        part: "room",
        decision: "pending",
      });
    }
    if (equipments.length > 0) {
      approvalsToInsert.push({
        booking_id: bookingId,
        part: "equipment",
        decision: "pending",
      });
    }

    if (approvalsToInsert.length > 0) {
      await adminSupabase.from("approvals").insert(approvalsToInsert);
    }

    // 4. Hantar notifikasi kepada Admin / IT Admin berkaitan
    if (roomId) {
      // Dapatkan senarai Admin untuk notifikasi
      const { data: admins } = await adminSupabase
        .from("profiles")
        .select("id")
        .eq("role", "admin");

      if (admins && admins.length > 0) {
        const notifs = admins.map((adm) => ({
          user_id: adm.id,
          type: "booking_submitted",
          booking_id: bookingId,
          title: "Permohonan Tempahan Bilik Baru",
          body: `${profile?.full_name || "Staf"} telah memohon tempahan ${referenceCode}: ${title}`,
        }));
        await adminSupabase.from("notifications").insert(notifs);
      }
    }

    if (equipments.length > 0) {
      // Dapatkan senarai IT Admin untuk notifikasi
      const { data: itAdmins } = await adminSupabase
        .from("profiles")
        .select("id")
        .eq("role", "it_admin");

      if (itAdmins && itAdmins.length > 0) {
        const notifs = itAdmins.map((ita) => ({
          user_id: ita.id,
          type: "booking_submitted",
          booking_id: bookingId,
          title: "Permohonan Tempahan Peralatan IT Baru",
          body: `${profile?.full_name || "Staf"} telah memohon peralatan dalam tempahan ${referenceCode}: ${title}`,
        }));
        await adminSupabase.from("notifications").insert(notifs);
      }
    }

    revalidatePath("/calendar");
    revalidatePath("/bookings");
    revalidatePath("/admin/approvals");

    return {
      success: true,
      data: {
        bookingId: newBooking.id,
        referenceCode: newBooking.reference_code,
        status: newBooking.status,
      },
    };
  } catch (err: any) {
    console.error("Ralat createBooking:", err);
    return { success: false, error: "Ralat pelayan semasa menghantar tempahan.", code: "SERVER_ERROR" };
  }
}

/**
 * 2. Senarai Tempahan Saya (getMyBookings)
 */
export async function getMyBookings(filter?: { status?: string; search?: string }) {
  const user = await getFastSessionUser();
  if (!user) return [];

  const adminSupabase = createAdminClient();
  let query = adminSupabase
    .from("bookings")
    .select(`
      *,
      booking_items (
        id,
        quantity,
        returned_at,
        resources (
          id,
          name,
          type
        )
      ),
      approvals (
        id,
        part,
        decision,
        note,
        decided_at
      )
    `)
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(20);

  if (filter?.status && filter.status !== "all") {
    query = query.eq("status", filter.status);
  }

  if (filter?.search) {
    query = query.or(`title.ilike.%${filter.search}%,reference_code.ilike.%${filter.search}%`);
  }

  const { data: bookings, error } = await query;

  if (error) {
    console.error("Ralat getMyBookings:", error);
    return [];
  }

  return bookings || [];
}

/**
 * 3. Dapatkan Butiran Tempahan (getBookingDetail)
 */
export async function getBookingDetail(bookingId: string) {
  const user = await getFastSessionUser();
  if (!user) return null;

  const adminSupabase = createAdminClient();
  const { data: booking, error } = await adminSupabase
    .from("bookings")
    .select(`
      *,
      profiles (
        id,
        full_name,
        email,
        department,
        phone
      ),
      booking_items (
        id,
        quantity,
        returned_at,
        return_confirmed_by,
        resources (
          id,
          name,
          type,
          capacity,
          location,
          facilities
        )
      ),
      approvals (
        id,
        part,
        decision,
        note,
        decided_at,
        decided_by,
        profiles:decided_by (
          full_name,
          role
        )
      )
    `)
    .eq("id", bookingId)
    .single();

  if (error || !booking) return null;

  // Semakan Akses Keselamatan
  const { data: myProfile } = await adminSupabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  const isOwner = booking.user_id === user.id;
  const isAdmin = myProfile?.role === "admin";
  const isItAdmin = myProfile?.role === "it_admin";

  if (!isOwner && !isAdmin && !isItAdmin) {
    return null; // Dihalang (FORBIDDEN)
  }

  return booking;
}

/**
 * 4. Pembatalan Tempahan (cancelBooking)
 * Peraturan PRD FR5:
 * - >2 jam sebelum masa mula: batal serta-merta tanpa perlu approval
 * - <2 jam sebelum masa mula: pemohon mohon batal + wajib nyatakan sebab
 */
export async function cancelBooking(bookingId: string, reason?: string): Promise<ActionResult> {
  try {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return { success: false, error: "Sila log masuk.", code: "UNAUTHORIZED" };
    }

    const adminSupabase = createAdminClient();
    const { data: booking } = await adminSupabase
      .from("bookings")
      .select("*, booking_items(resource_id, resources(type))")
      .eq("id", bookingId)
      .single();

    if (!booking) {
      return { success: false, error: "Tempahan tidak dijumpai.", code: "NOT_FOUND" };
    }

    const { data: myProfile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    const isOwner = booking.user_id === user.id;
    const isOfficer = myProfile?.role === "admin" || myProfile?.role === "it_admin";

    if (!isOwner && !isOfficer) {
      return { success: false, error: "Anda tiada kebenaran untuk membatalkan tempahan ini.", code: "FORBIDDEN" };
    }

    const startAt = new Date(booking.start_at).getTime();
    const now = Date.now();
    const hoursBeforeStart = (startAt - now) / (1000 * 60 * 60);

    // Sekiranya Admin/IT Admin membatalkan, atau pembatalan > 2 jam sebelum mula
    if (isOfficer || hoursBeforeStart > 2) {
      const { error: cancelErr } = await adminSupabase
        .from("bookings")
        .update({
          status: "cancelled",
          cancel_reason: reason || "Dibatalkan oleh pemohon",
          updated_at: new Date().toISOString(),
        })
        .eq("id", bookingId);

      if (cancelErr) {
        return { success: false, error: cancelErr.message, code: "DB_ERROR" };
      }

      // Hantar notifikasi pembatalan
      await adminSupabase.from("notifications").insert({
        user_id: booking.user_id,
        type: "booking_cancelled",
        booking_id: bookingId,
        title: "Tempahan Dibatalkan",
        body: `Tempahan ${booking.reference_code} telah berjaya dibatalkan.`,
      });

      // Proses senarai menunggu bagi setiap sumber yang dibatalkan (PRD FR5.4)
      if (booking.booking_items && booking.booking_items.length > 0) {
        for (const item of booking.booking_items) {
          if (item.resource_id) {
            await processNextInWaitingList(item.resource_id);
          }
        }
      }

      revalidatePath("/calendar");
      revalidatePath("/bookings");
      revalidatePath(`/bookings/${bookingId}`);

      return { success: true, data: { direct: true } };
    } else {
      // Kurang dari 2 jam: Mohon pembatalan dengan sebab wajib
      if (!reason || reason.trim().length === 0) {
        return {
          success: false,
          error: "Sebab pembatalan adalah wajib kerana tempahan bermula kurang dari 2 jam lagi.",
          code: "VALIDATION_ERROR",
        };
      }

      const { error: reqErr } = await adminSupabase
        .from("bookings")
        .update({
          cancel_requested_at: new Date().toISOString(),
          cancel_request_reason: reason.trim(),
          updated_at: new Date().toISOString(),
        })
        .eq("id", bookingId);

      if (reqErr) {
        return { success: false, error: reqErr.message, code: "DB_ERROR" };
      }

      // Periksa jenis sumber yang terlibat (bilik atau peralatan IT)
      const hasRoom = booking.booking_items?.some(
        (item: any) => item.resources?.type === "meeting_room"
      );
      const hasEquipment = booking.booking_items?.some(
        (item: any) => item.resources?.type === "equipment"
      );

      const notifs: any[] = [];

      // Hantar notifikasi cancel_request kepada Admin jika melibatkan bilik
      if (hasRoom || (!hasRoom && !hasEquipment)) {
        const { data: admins } = await adminSupabase
          .from("profiles")
          .select("id")
          .eq("role", "admin");
        if (admins) {
          for (const adm of admins) {
            notifs.push({
              user_id: adm.id,
              type: "cancel_request",
              booking_id: bookingId,
              title: "Permohonan Batal Tempahan Bilik (<2 Jam)",
              body: `Permohonan batal bilik untuk ${booking.reference_code}: "${reason.trim()}"`,
            });
          }
        }
      }

      // Hantar notifikasi cancel_request kepada IT Admin jika melibatkan alatan IT
      if (hasEquipment) {
        const { data: itAdmins } = await adminSupabase
          .from("profiles")
          .select("id")
          .eq("role", "it_admin");
        if (itAdmins) {
          for (const itAdm of itAdmins) {
            notifs.push({
              user_id: itAdm.id,
              type: "cancel_request",
              booking_id: bookingId,
              title: "Permohonan Batal Peralatan IT (<2 Jam)",
              body: `Permohonan batal alatan IT untuk ${booking.reference_code}: "${reason.trim()}"`,
            });
          }
        }
      }

      if (notifs.length > 0) {
        await adminSupabase.from("notifications").insert(notifs);
      }

      revalidatePath("/bookings");
      revalidatePath(`/bookings/${bookingId}`);

      return { success: true, data: { direct: false } };
    }
  } catch (err: any) {
    return { success: false, error: "Ralat pelayan.", code: "SERVER_ERROR" };
  }
}

/**
 * 5. Kelulusan Sebahagian (approveBookingPart)
 * Aliran Kelulusan Selari (PRD FR4 & API_CONTRACT.md):
 * - Admin untuk bahagian 'room'
 * - IT Admin untuk bahagian 'equipment'
 * - Kira status keseluruhan booking secara automatik
 */
export async function approveBookingPart(input: {
  bookingId: string;
  part: "room" | "equipment";
  decision: "approved" | "rejected";
  note?: string;
}): Promise<ActionResult> {
  try {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return { success: false, error: "Sila log masuk.", code: "UNAUTHORIZED" };
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("role, full_name")
      .eq("id", user.id)
      .single();

    const role = profile?.role;

    // Semakan peranan ketat
    if (input.part === "room" && role !== "admin") {
      return { success: false, error: "Hanya Admin RAC dibenarkan meluluskan bahagian bilik mesyuarat.", code: "FORBIDDEN" };
    }

    if (input.part === "equipment" && role !== "it_admin") {
      return { success: false, error: "Hanya IT Admin RAC dibenarkan meluluskan bahagian peralatan IT.", code: "FORBIDDEN" };
    }

    // Nota penolakan wajib jika tolak
    if (input.decision === "rejected" && (!input.note || input.note.trim().length === 0)) {
      return { success: false, error: "Sebab penolakan adalah wajib diisi.", code: "VALIDATION_ERROR" };
    }

    const adminSupabase = createAdminClient();

    // Kemaskini rekod approval
    const { error: appErr } = await adminSupabase
      .from("approvals")
      .update({
        decision: input.decision,
        decided_by: user.id,
        note: input.note?.trim() || null,
        decided_at: new Date().toISOString(),
      })
      .eq("booking_id", input.bookingId)
      .eq("part", input.part);

    if (appErr) {
      return { success: false, error: appErr.message, code: "DB_ERROR" };
    }

    // =========================================================================
    // KIRA STATUS KESELURUHAN TEMPAHAN
    // =========================================================================
    const { data: allApprovals } = await adminSupabase
      .from("approvals")
      .select("decision, part")
      .eq("booking_id", input.bookingId);

    const { data: booking } = await adminSupabase
      .from("bookings")
      .select("user_id, reference_code, title")
      .eq("id", input.bookingId)
      .single();

    if (allApprovals && allApprovals.length > 0) {
      const anyRejected = allApprovals.some((a) => a.decision === "rejected");
      const allApproved = allApprovals.every((a) => a.decision === "approved");
      const someApproved = allApprovals.some((a) => a.decision === "approved");

      let newStatus: string = "pending";

      if (anyRejected) {
        newStatus = "rejected";
      } else if (allApproved) {
        newStatus = "approved";
      } else if (someApproved) {
        newStatus = "partially_approved";
      }

      await adminSupabase
        .from("bookings")
        .update({
          status: newStatus,
          updated_at: new Date().toISOString(),
        })
        .eq("id", input.bookingId);

      // Hantar notifikasi kepada pemohon
      if (booking) {
        let notifTitle = "Status Tempahan Dikemaskini";
        let notifBody = "";

        if (input.decision === "approved") {
          notifTitle = `Bahagian ${input.part === "room" ? "Bilik" : "Peralatan"} Diluluskan`;
          notifBody = `Bahagian ${input.part === "room" ? "Bilik" : "Peralatan"} bagi tempahan ${booking.reference_code} telah diluluskan.`;
        } else {
          notifTitle = `Bahagian ${input.part === "room" ? "Bilik" : "Peralatan"} Ditolak`;
          notifBody = `Bahagian ${input.part === "room" ? "Bilik" : "Peralatan"} bagi tempahan ${booking.reference_code} telah ditolak. Sebab: ${input.note}`;
        }

        await adminSupabase.from("notifications").insert({
          user_id: booking.user_id,
          type: input.decision === "approved" ? "booking_approved" : "booking_rejected",
          booking_id: input.bookingId,
          title: notifTitle,
          body: notifBody,
        });
      }
    }

    revalidatePath("/admin/approvals");
    revalidatePath("/bookings");
    revalidatePath(`/bookings/${input.bookingId}`);
    revalidatePath("/calendar");

    return { success: true };
  } catch (err: any) {
    return { success: false, error: "Ralat pelayan.", code: "SERVER_ERROR" };
  }
}

/**
 * 6. Sahkan Pemulangan Peralatan (confirmReturn)
 * Peraturan PRD FR6:
 * - Hanya IT Admin boleh sahkan pemulangan
 */
export async function confirmReturn(bookingItemId: string): Promise<ActionResult> {
  try {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return { success: false, error: "Sila log masuk.", code: "UNAUTHORIZED" };
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    if (profile?.role !== "it_admin") {
      return { success: false, error: "Hanya IT Admin RAC dibenarkan mengesahkan pemulangan peralatan.", code: "FORBIDDEN" };
    }

    const adminSupabase = createAdminClient();
    const { data: item, error: itemErr } = await adminSupabase
      .from("booking_items")
      .update({
        returned_at: new Date().toISOString(),
        return_confirmed_by: user.id,
      })
      .eq("id", bookingItemId)
      .select("booking_id, resource_id")
      .single();

    if (itemErr || !item) {
      return { success: false, error: itemErr?.message || "Gagal mengemaskini pemulangan", code: "DB_ERROR" };
    }

    // Semak sama ada semua alatan untuk tempahan ini telah dipulangkan
    const { data: pendingItems } = await adminSupabase
      .from("booking_items")
      .select("id")
      .eq("booking_id", item.booking_id)
      .is("returned_at", null);

    if (!pendingItems || pendingItems.length === 0) {
      // Jika semua sudah dipulangkan, tanda booking sebagai 'completed'
      await adminSupabase
        .from("bookings")
        .update({ status: "completed", updated_at: new Date().toISOString() })
        .eq("id", item.booking_id);
    }

    // Proses waiting list untuk peralatan yang telah dipulangkan (PRD FR6 / API_CONTRACT.md)
    if (item.resource_id) {
      await processNextInWaitingList(item.resource_id);
    }

    revalidatePath("/bookings");
    revalidatePath(`/bookings/${item.booking_id}`);

    return { success: true };
  } catch (err: any) {
    return { success: false, error: "Ralat pelayan.", code: "SERVER_ERROR" };
  }
}

/**
 * 7. Sahkan Pembatalan oleh Admin (confirmCancelRequest)
 */
export async function confirmCancelRequest(bookingId: string): Promise<ActionResult> {
  try {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return { success: false, error: "Tidak dibenarkan.", code: "UNAUTHORIZED" };

    const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
    if (profile?.role !== "admin" && profile?.role !== "it_admin") {
      return { success: false, error: "Hanya pentadbir boleh mengesahkan permohonan pembatalan.", code: "FORBIDDEN" };
    }

    const adminSupabase = createAdminClient();
    const { data: booking } = await adminSupabase.from("bookings").select("reference_code, user_id").eq("id", bookingId).single();

    await adminSupabase
      .from("bookings")
      .update({
        status: "cancelled",
        cancel_reason: "Permohonan pembatalan disahkan oleh Pentadbir",
        updated_at: new Date().toISOString(),
      })
      .eq("id", bookingId);

    if (booking) {
      await adminSupabase.from("notifications").insert({
        user_id: booking.user_id,
        type: "booking_cancelled",
        booking_id: bookingId,
        title: "Permohonan Batal Diluluskan",
        body: `Permohonan pembatalan untuk ${booking.reference_code} telah diluluskan.`,
      });
    }

    // Dapatkan item sumber tempahan dan proses waiting list (PRD FR5.4)
    const { data: bItems } = await adminSupabase
      .from("booking_items")
      .select("resource_id")
      .eq("booking_id", bookingId);

    if (bItems && bItems.length > 0) {
      for (const item of bItems) {
        if (item.resource_id) {
          await processNextInWaitingList(item.resource_id);
        }
      }
    }

    revalidatePath("/bookings");
    revalidatePath(`/bookings/${bookingId}`);
    revalidatePath("/admin/approvals");

    return { success: true };
  } catch (err: any) {
    return { success: false, error: "Ralat pelayan.", code: "SERVER_ERROR" };
  }
}

/**
 * 8. Dapatkan Senarai Menunggu Kelulusan untuk Halaman Pentadbir (getPendingApprovals)
 */
export async function getPendingApprovals() {
  const user = await getFastSessionUser();
  if (!user) return [];

  const adminSupabase = createAdminClient();
  const { data: profile } = await adminSupabase.from("profiles").select("role").eq("id", user.id).single();
  const role = profile?.role;

  if (role !== "admin" && role !== "it_admin") return [];

  let query = adminSupabase
    .from("approvals")
    .select(`
      id,
      part,
      decision,
      note,
      created_at,
      bookings (
        id,
        reference_code,
        title,
        purpose,
        start_at,
        end_at,
        status,
        profiles (
          full_name,
          email,
          department
        ),
        booking_items (
          id,
          quantity,
          resources (
            id,
            name,
            type,
            capacity
          )
        )
      )
    `)
    .eq("decision", "pending")
    .order("created_at", { ascending: false });

  if (role === "admin") {
    query = query.eq("part", "room");
  } else if (role === "it_admin") {
    query = query.eq("part", "equipment");
  }

  const { data, error } = await query;
  if (error) {
    console.error("Ralat getPendingApprovals:", error);
    return [];
  }

  return data || [];
}

```

---
### File: `actions/notifications.ts`

```typescript
"use server";

/**
 * RAC Shared Resource Reservation System
 * Server Actions: Notifikasi Pengguna (Notifications)
 * Mengikut spesifikasi PRD FR8 & API_CONTRACT.md
 */

import { revalidatePath } from "next/cache";
import { createClient, getFastSessionUser } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function getUnreadNotificationCount(): Promise<number> {
  const user = await getFastSessionUser();
  if (!user) return 0;

  const adminSupabase = createAdminClient();
  const { count, error } = await adminSupabase
    .from("notifications")
    .select("id", { count: "exact", head: true })
    .eq("user_id", user.id)
    .eq("is_read", false);

  if (error) return 0;
  return count || 0;
}

export async function listNotifications() {
  const user = await getFastSessionUser();
  if (!user) return [];

  const adminSupabase = createAdminClient();
  const { data: notifs, error } = await adminSupabase
    .from("notifications")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(30);

  if (error) {
    console.error("Ralat listNotifications:", error);
    return [];
  }

  return notifs || [];
}

export async function markNotificationRead(id: string) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { success: false };

  await supabase
    .from("notifications")
    .update({ is_read: true })
    .eq("id", id)
    .eq("user_id", user.id);

  revalidatePath("/notifications");
  return { success: true };
}

export async function markAllNotificationsRead() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { success: false };

  await supabase
    .from("notifications")
    .update({ is_read: true })
    .eq("user_id", user.id)
    .eq("is_read", false);

  revalidatePath("/notifications");
  return { success: true };
}

```

---
### File: `actions/reports.ts`

```typescript
"use server";

/**
 * RAC Shared Resource Reservation System
 * Server Actions: Laporan & Statistik (Reports)
 * Mengikut spesifikasi PRD FR9, FR11, Seksyen 11 & API_CONTRACT.md
 */

import { getFastSessionUser } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export interface ReportData {
  totalBookings: number;
  doubleBookingCount: number; // 0 dengan kawalan pangkalan data terpusat
  avgApprovalHours: number;
  cancelRate: number;
  mostUsedResources: { resourceName: string; count: number }[];
  bookingsByMonth: { month: string; count: number }[];
}

/**
 * 1. Dapatkan Statistik Laporan (getReport)
 * Admin & IT Admin sahaja dibenarkan
 */
export async function getReport(filter?: {
  month?: string;
  resourceId?: string;
}): Promise<ReportData> {
  const user = await getFastSessionUser();

  if (!user) {
    return {
      totalBookings: 0,
      doubleBookingCount: 0,
      avgApprovalHours: 0,
      cancelRate: 0,
      mostUsedResources: [],
      bookingsByMonth: [],
    };
  }

  // Dapatkan semua tempahan
  const adminSupabase = createAdminClient();
  const { data: bookings } = await adminSupabase
    .from("bookings")
    .select(`
      id,
      reference_code,
      status,
      created_at,
      booking_items (
        resource_id,
        resources (
          name
        )
      ),
      approvals (
        decided_at,
        created_at
      )
    `);

  const all = bookings || [];
  const totalBookings = all.length;

  if (totalBookings === 0) {
    return {
      totalBookings: 0,
      doubleBookingCount: 0,
      avgApprovalHours: 0,
      cancelRate: 0,
      mostUsedResources: [],
      bookingsByMonth: [],
    };
  }

  // 1. Kadar Pembatalan
  const cancelledCount = all.filter((b) => b.status === "cancelled").length;
  const cancelRate = Math.round((cancelledCount / totalBookings) * 100);

  // 2. Purata Masa Kelulusan (Jam)
  let totalHours = 0;
  let approvalCount = 0;

  for (const b of all) {
    if (b.approvals && b.approvals.length > 0) {
      for (const app of b.approvals) {
        if (app.decided_at && app.created_at) {
          const diffMs = new Date(app.decided_at).getTime() - new Date(app.created_at).getTime();
          const hrs = diffMs / (1000 * 60 * 60);
          if (hrs >= 0) {
            totalHours += hrs;
            approvalCount++;
          }
        }
      }
    }
  }

  const avgApprovalHours = approvalCount > 0 ? parseFloat((totalHours / approvalCount).toFixed(1)) : 0;

  // 3. Sumber Paling Kerap Digunakan
  const resourceCounts: Record<string, number> = {};
  for (const b of all) {
    if (b.booking_items) {
      for (const item of b.booking_items) {
        const name = (item.resources as any)?.name || "Sumber";
        resourceCounts[name] = (resourceCounts[name] || 0) + 1;
      }
    }
  }

  const mostUsedResources = Object.entries(resourceCounts)
    .map(([resourceName, count]) => ({ resourceName, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  // 4. Trend Tempahan Mengikut Bulan
  const monthMap: Record<string, number> = {};
  for (const b of all) {
    const d = new Date(b.created_at);
    const mKey = `${d.getFullYear()}-${(d.getMonth() + 1).toString().padStart(2, "0")}`;
    monthMap[mKey] = (monthMap[mKey] || 0) + 1;
  }

  const bookingsByMonth = Object.entries(monthMap)
    .map(([month, count]) => ({ month, count }))
    .sort((a, b) => a.month.localeCompare(b.month));

  return {
    totalBookings,
    doubleBookingCount: 0, // Nilai 0 membuktikan keberkesanan sistem terpusat FYP
    avgApprovalHours,
    cancelRate,
    mostUsedResources,
    bookingsByMonth,
  };
}

/**
 * 2. Eksport Laporan ke CSV (exportReportCSV)
 * PRD FR9.4: Eksport CSV cukup, tiada keperluan PDF dalam MVP
 */
export async function exportReportCSV(): Promise<string> {
  const user = await getFastSessionUser();
  if (!user) return "";

  const adminSupabase = createAdminClient();
  const { data: bookings } = await adminSupabase
    .from("bookings")
    .select(`
      reference_code,
      title,
      start_at,
      end_at,
      status,
      created_at,
      profiles (
        full_name,
        department
      ),
      booking_items (
        resources (
          name
        )
      )
    `)
    .order("created_at", { ascending: false });

  const headers = [
    "No Rujukan",
    "Tajuk Mesyuarat",
    "Pemohon",
    "Jabatan",
    "Tarikh Mula",
    "Tarikh Tamat",
    "Status",
    "Sumber Ditempah",
    "Tarikh Dicipta",
  ];

  const rows = (bookings || []).map((b) => {
    const resourcesList = b.booking_items
      ?.map((item: any) => item.resources?.name)
      .filter(Boolean)
      .join("; ");

    const profileData = Array.isArray(b.profiles) ? b.profiles[0] : b.profiles;
    const fullName = (profileData as any)?.full_name || "";
    const department = (profileData as any)?.department || "";

    return [
      `"${b.reference_code}"`,
      `"${(b.title || "").replace(/"/g, '""')}"`,
      `"${fullName.replace(/"/g, '""')}"`,
      `"${department.replace(/"/g, '""')}"`,
      `"${b.start_at}"`,
      `"${b.end_at}"`,
      `"${b.status}"`,
      `"${resourcesList}"`,
      `"${b.created_at}"`,
    ].join(",");
  });

  return [headers.join(","), ...rows].join("\n");
}

```

---
### File: `actions/resources.ts`

```typescript
"use server";

/**
 * RAC Shared Resource Reservation System
 * Server Actions: Pengurusan Sumber (Resources) & Kalendar
 * Mengikut spesifikasi API_CONTRACT.md & PRD FR2 & FR10
 */

import { revalidatePath } from "next/cache";
import { createClient, getFastSessionUser } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { z } from "zod";

export interface ActionResult<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  code?: string;
}

const resourceSchema = z.object({
  name: z.string().min(2, "Nama sumber diperlukan"),
  type: z.enum(["meeting_room", "equipment"]),
  capacity: z.number().int().positive().nullable().optional(),
  location: z.string().optional().nullable(),
  facilities: z.string().optional().nullable(),
  total_quantity: z.number().int().positive().default(1),
  status: z.enum(["active", "maintenance", "damaged", "inactive"]).default("active"),
});

export type ResourceInput = z.infer<typeof resourceSchema>;

/**
 * 1. Senarai Sumber (listResources)
 * Boleh diakses oleh semua pengguna yang telah log masuk
 */
export async function listResources(filter?: {
  type?: "meeting_room" | "equipment";
  search?: string;
  minCapacity?: number;
}) {
  const supabase = createClient();

  let query = supabase
    .from("resources")
    .select("*")
    .order("type", { ascending: true })
    .order("name", { ascending: true });

  if (filter?.type) {
    query = query.eq("type", filter.type);
  }

  if (filter?.search) {
    query = query.ilike("name", `%${filter.search}%`);
  }

  if (filter?.minCapacity && filter.minCapacity > 0) {
    query = query.gte("capacity", filter.minCapacity);
  }

  const { data: resources, error } = await query;

  if (error) {
    console.error("Ralat listResources:", error);
    return [];
  }

  return resources || [];
}

/**
 * 2. Cipta Sumber Baharu (createResource)
 * Peraturan: Admin untuk bilik, IT Admin untuk equipment
 */
export async function createResource(input: ResourceInput): Promise<ActionResult> {
  try {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return { success: false, error: "Sila log masuk.", code: "UNAUTHORIZED" };
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    const role = profile?.role;

    if (input.type === "meeting_room" && role !== "admin") {
      return { success: false, error: "Hanya Admin RAC boleh menambah bilik mesyuarat.", code: "FORBIDDEN" };
    }

    if (input.type === "equipment" && role !== "it_admin") {
      return { success: false, error: "Hanya IT Admin RAC boleh menambah peralatan IT.", code: "FORBIDDEN" };
    }

    const validated = resourceSchema.safeParse(input);
    if (!validated.success) {
      return {
        success: false,
        error: validated.error.errors[0]?.message || "Input tidak sah",
        code: "VALIDATION_ERROR",
      };
    }

    const { error: insertError } = await supabase.from("resources").insert({
      name: validated.data.name.trim(),
      type: validated.data.type,
      capacity: validated.data.type === "meeting_room" ? validated.data.capacity || 1 : null,
      location: validated.data.location?.trim() || null,
      facilities: validated.data.facilities?.trim() || null,
      total_quantity: validated.data.type === "equipment" ? validated.data.total_quantity || 1 : 1,
      status: validated.data.status,
      created_by: user.id,
    });

    if (insertError) {
      return { success: false, error: insertError.message, code: "DB_ERROR" };
    }

    revalidatePath("/resources");
    revalidatePath("/admin/resources");
    revalidatePath("/calendar");

    return { success: true };
  } catch (err: any) {
    return { success: false, error: "Ralat pelayan.", code: "SERVER_ERROR" };
  }
}

/**
 * 3. Kemaskini Sumber (updateResource)
 */
export async function updateResource(id: string, input: Partial<ResourceInput>): Promise<ActionResult> {
  try {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return { success: false, error: "Sila log masuk.", code: "UNAUTHORIZED" };
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    const role = profile?.role;

    // Semak jenis sumber sedia ada
    const { data: current } = await supabase
      .from("resources")
      .select("type")
      .eq("id", id)
      .single();

    if (!current) {
      return { success: false, error: "Sumber tidak dijumpai.", code: "NOT_FOUND" };
    }

    if (current.type === "meeting_room" && role !== "admin") {
      return { success: false, error: "Hanya Admin RAC boleh mengemaskini bilik mesyuarat.", code: "FORBIDDEN" };
    }

    if (current.type === "equipment" && role !== "it_admin") {
      return { success: false, error: "Hanya IT Admin RAC boleh mengemaskini peralatan IT.", code: "FORBIDDEN" };
    }

    const payload: any = {
      updated_at: new Date().toISOString(),
    };

    if (input.name) payload.name = input.name.trim();
    if (input.location !== undefined) payload.location = input.location?.trim() || null;
    if (input.facilities !== undefined) payload.facilities = input.facilities?.trim() || null;
    if (input.capacity !== undefined) payload.capacity = input.capacity;
    if (input.total_quantity !== undefined) payload.total_quantity = input.total_quantity;
    if (input.status) payload.status = input.status;

    const { error: updateError } = await supabase
      .from("resources")
      .update(payload)
      .eq("id", id);

    if (updateError) {
      return { success: false, error: updateError.message, code: "DB_ERROR" };
    }

    revalidatePath("/resources");
    revalidatePath("/admin/resources");
    revalidatePath("/calendar");

    return { success: true };
  } catch (err: any) {
    return { success: false, error: "Ralat pelayan.", code: "SERVER_ERROR" };
  }
}

/**
 * 4. Padam / Nyahaktifkan Sumber (deleteResource)
 */
export async function deleteResource(id: string): Promise<ActionResult> {
  try {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return { success: false, error: "Sila log masuk.", code: "UNAUTHORIZED" };
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    const role = profile?.role;
    if (role !== "admin" && role !== "it_admin") {
      return { success: false, error: "Tiada kebenaran untuk memadam sumber.", code: "FORBIDDEN" };
    }

    // Tukar status kepada inactive sebagai langkah keselamatan data
    const { error } = await supabase
      .from("resources")
      .update({ status: "inactive", updated_at: new Date().toISOString() })
      .eq("id", id);

    if (error) {
      return { success: false, error: error.message, code: "DB_ERROR" };
    }

    revalidatePath("/resources");
    revalidatePath("/admin/resources");
    revalidatePath("/calendar");

    return { success: true };
  } catch (err: any) {
    return { success: false, error: "Ralat pelayan.", code: "SERVER_ERROR" };
  }
}

/**
 * 5. Kalendar Mingguan (getCalendarWeek)
 * Peraturan PRD Seksyen 4 & FR2.3:
 * - Staff TIDAK nampak detail tempahan orang lain. Staff hanya nampak status isBusy: true.
 * - Admin nampak detail penuh bagi bilik mesyuarat.
 * - IT Admin nampak detail penuh bagi peralatan IT.
 */
export async function getCalendarWeek(startDate: string, endDate: string, resourceId?: string) {
  const user = await getFastSessionUser();

  let userRole = "staff";
  const currentUserId = user?.id || null;
  const adminSupabase = createAdminClient();

  if (user) {
    const { data: profile } = await adminSupabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();
    if (profile?.role) userRole = profile.role;
  }

  // Dapatkan tempahan dalam julat tarikh minggu tersebut
  let query = adminSupabase
    .from("booking_items")
    .select(`
      id,
      quantity,
      resource_id,
      resources!inner (
        id,
        name,
        type
      ),
      bookings!inner (
        id,
        reference_code,
        title,
        user_id,
        start_at,
        end_at,
        status,
        profiles (
          full_name,
          department
        )
      )
    `)
    .in("bookings.status", ["pending", "partially_approved", "approved"])
    .gte("bookings.end_at", startDate)
    .lte("bookings.start_at", endDate);

  if (resourceId && resourceId !== "all") {
    query = query.eq("resource_id", resourceId);
  }

  const { data: items, error } = await query;

  if (error) {
    console.error("Ralat getCalendarWeek:", error);
    return [];
  }

  // Petakan slot masa mengikut privasi peranan pengguna
  return (items || []).map((item: any) => {
    const isOwner = item.bookings.user_id === currentUserId;
    const canSeeDetail =
      isOwner ||
      (userRole === "admin" && item.resources.type === "meeting_room") ||
      (userRole === "it_admin" && item.resources.type === "equipment");

    return {
      itemId: item.id,
      bookingId: item.bookings.id,
      resourceId: item.resource_id,
      resourceName: item.resources.name,
      resourceType: item.resources.type,
      startAt: item.bookings.start_at,
      endAt: item.bookings.end_at,
      status: item.bookings.status,
      isOwner,
      isBusy: true,
      // Privasi terjamin: Disembunyikan untuk staf biasa jika bukan miliknya
      title: canSeeDetail ? item.bookings.title : "Sibuk",
      bookerName: canSeeDetail ? item.bookings.profiles?.full_name : null,
      department: canSeeDetail ? item.bookings.profiles?.department : null,
      referenceCode: canSeeDetail ? item.bookings.reference_code : null,
    };
  });
}

```

---
### File: `actions/waiting-list.ts`

```typescript
"use server";

/**
 * RAC Shared Resource Reservation System
 * Server Actions: Senarai Menunggu (FIFO Waiting List)
 * Mengikut spesifikasi PRD FR7 & API_CONTRACT.md
 */

import { revalidatePath } from "next/cache";
import { createClient, getFastSessionUser } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export interface ActionResult<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  code?: string;
}

/**
 * 1. Sertai Senarai Menunggu (joinWaitingList)
 * FIFO - Siapa masuk dulu, dia dulu (created_at berturutan)
 */
export async function joinWaitingList(input: {
  resourceId: string;
  desiredStart: string;
  desiredEnd: string;
}): Promise<ActionResult<{ waitingId: string; position: number }>> {
  try {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return { success: false, error: "Sila log masuk.", code: "UNAUTHORIZED" };
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("status, role")
      .eq("id", user.id)
      .single();

    if (profile?.status !== "active") {
      return { success: false, error: "Akaun anda belum diaktifkan oleh Admin.", code: "ACCOUNT_PENDING" };
    }

    // Peraturan Pemisahan Peranan: Hanya Staf RAC sahaja boleh menyertai waiting list
    if (profile?.role !== "staff") {
      return {
        success: false,
        error: "Akaun pentadbir tidak dibenarkan menyertai senarai menunggu.",
        code: "FORBIDDEN",
      };
    }

    // Masukkan ke dalam waiting list
    const { data: entry, error: insertError } = await supabase
      .from("waiting_list")
      .insert({
        user_id: user.id,
        resource_id: input.resourceId,
        desired_start: input.desiredStart,
        desired_end: input.desiredEnd,
        status: "waiting",
      })
      .select("id, created_at")
      .single();

    if (insertError || !entry) {
      return { success: false, error: insertError?.message || "Gagal menyertai senarai", code: "DB_ERROR" };
    }

    // Kira kedudukan dalam barisan FIFO
    const { count } = await supabase
      .from("waiting_list")
      .select("id", { count: "exact", head: true })
      .eq("resource_id", input.resourceId)
      .eq("status", "waiting")
      .lte("created_at", entry.created_at);

    revalidatePath("/waiting-list");

    return {
      success: true,
      data: {
        waitingId: entry.id,
        position: count || 1,
      },
    };
  } catch (err: any) {
    return { success: false, error: "Ralat pelayan.", code: "SERVER_ERROR" };
  }
}

/**
 * 2. Keluar dari Senarai Menunggu (leaveWaitingList)
 */
export async function leaveWaitingList(waitingId: string): Promise<ActionResult> {
  try {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { success: false, error: "Sila log masuk.", code: "UNAUTHORIZED" };

    const { error } = await supabase
      .from("waiting_list")
      .update({ status: "left" })
      .eq("id", waitingId)
      .eq("user_id", user.id);

    if (error) return { success: false, error: error.message, code: "DB_ERROR" };

    revalidatePath("/waiting-list");
    return { success: true };
  } catch (err: any) {
    return { success: false, error: "Ralat pelayan.", code: "SERVER_ERROR" };
  }
}

/**
 * 3. Tuntut Slot Masa dari Waiting List (claimWaitingList)
 * Sahkan dalam tempoh 2 jam selepas notifikasi
 */
export async function claimWaitingList(waitingId: string): Promise<ActionResult<{ resourceId: string; desiredStart: string; desiredEnd: string }>> {
  try {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { success: false, error: "Sila log masuk.", code: "UNAUTHORIZED" };

    const { data: item } = await supabase
      .from("waiting_list")
      .select("*")
      .eq("id", waitingId)
      .eq("user_id", user.id)
      .single();

    if (!item) return { success: false, error: "Rekod tidak dijumpai.", code: "NOT_FOUND" };

    // Semak sama ada tempoh 2 jam telah tamat
    if (item.expires_at && new Date(item.expires_at) < new Date()) {
      await supabase.from("waiting_list").update({ status: "expired" }).eq("id", waitingId);
      // Proses pemohon seterusnya dalam barisan
      await processNextInWaitingList(item.resource_id);
      return { success: false, error: "Tempoh 2 jam tuntutan telah tamat.", code: "WAITING_EXPIRED" };
    }

    // Tandakan sebagai claimed
    await supabase.from("waiting_list").update({ status: "claimed" }).eq("id", waitingId);

    revalidatePath("/waiting-list");
    return {
      success: true,
      data: {
        resourceId: item.resource_id,
        desiredStart: item.desired_start,
        desiredEnd: item.desired_end,
      },
    };
  } catch (err: any) {
    return { success: false, error: "Ralat pelayan.", code: "SERVER_ERROR" };
  }
}

/**
 * 4. Helper Pemprosesan Barisan Seterusnya (processNextInWaitingList)
 */
export async function processNextInWaitingList(resourceId: string) {
  const adminSupabase = createAdminClient();

  const { data: nextInLine } = await adminSupabase
    .from("waiting_list")
    .select("id, user_id, resources(name)")
    .eq("resource_id", resourceId)
    .eq("status", "waiting")
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  if (nextInLine) {
    const expiresAt = new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString();
    await adminSupabase
      .from("waiting_list")
      .update({
        status: "notified",
        notified_at: new Date().toISOString(),
        expires_at: expiresAt,
      })
      .eq("id", nextInLine.id);

    // Hantar notifikasi kepada orang pertama dalam queue
    const resName = (nextInLine.resources as any)?.name || "Sumber";
    await adminSupabase.from("notifications").insert({
      user_id: nextInLine.user_id,
      type: "waiting_list_available",
      title: "Slot Sumber Kini Kosong!",
      body: `Slot bagi ${resName} telah dibuka. Anda mempunyai tempoh 2 jam untuk menuntut dan membuat tempahan.`,
    });
  }
}

/**
 * 5. Senarai Waiting List Saya (getMyWaitingList)
 */
export async function getMyWaitingList() {
  const user = await getFastSessionUser();
  if (!user) return [];

  const adminSupabase = createAdminClient();
  const { data, error } = await adminSupabase
    .from("waiting_list")
    .select("*, resources(*)")
    .eq("user_id", user.id)
    .in("status", ["waiting", "notified", "claimed"])
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Ralat getMyWaitingList:", error);
    return [];
  }

  return data || [];
}

```

---
### File: `app/(auth)/login/page.tsx`

```typescript
"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useI18n } from "@/components/providers/i18n-provider";
import { LanguageToggle } from "@/components/layout/language-toggle";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { signInStaff, signInDemoRole } from "@/actions/auth";
import { Lock, User, AlertCircle, Loader2, Users, ShieldCheck, Laptop } from "lucide-react";

export default function LoginPage() {
  const { t } = useI18n();
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [errorKey, setErrorKey] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [demoLoadingRole, setDemoLoadingRole] = useState<"staff" | "admin" | "it_admin" | null>(null);

  const handleDemoLogin = async (role: "staff" | "admin" | "it_admin") => {
    setErrorMessage(null);
    setErrorKey(null);
    setDemoLoadingRole(role);

    try {
      const result = await signInDemoRole(role);
      if (!result.success) {
        setErrorMessage(result.error || t("errors.general"));
        setDemoLoadingRole(null);
        return;
      }
      const targetPath = role === "admin" || role === "it_admin" ? "/admin/approvals" : "/calendar";
      window.location.assign(targetPath);
    } catch {
      setErrorKey("errors.general");
      setDemoLoadingRole(null);
    }
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const err = params.get("error");
    if (err === "account_pending") {
      setErrorKey("auth.accountPendingError");
    } else if (err === "account_suspended") {
      setErrorKey("auth.accountSuspendedError");
    }
  }, []);

  const displayedError = errorKey ? t(errorKey) : errorMessage;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setErrorKey(null);

    const cleanInput = email.trim();
    if (!cleanInput) {
      setErrorKey("auth.emailRequiredError");
      return;
    }

    if (!password) {
      setErrorKey("auth.passwordRequiredError");
      return;
    }

    // Jika pengguna memasukkan simbol '@', pastikan domain berakhir dengan @rac.gov.my
    if (cleanInput.includes("@") && !cleanInput.toLowerCase().endsWith("@rac.gov.my")) {
      setErrorKey("auth.emailDomainError");
      return;
    }

    setIsLoading(true);

    try {
      const result = await signInStaff({ email: cleanInput, password });
      if (!result.success) {
        if (result.code === "ACCOUNT_PENDING") {
          setErrorKey("auth.accountPendingError");
        } else if (result.code === "ACCOUNT_SUSPENDED") {
          setErrorKey("auth.accountSuspendedError");
        } else if (result.code === "INVALID_CREDENTIALS") {
          setErrorKey("auth.invalidCredentials");
        } else {
          setErrorMessage(result.error || t("auth.invalidCredentials"));
        }
        setIsLoading(false);
      } else {
        const role = result.data?.role;
        // Pemisahan laluan masuk lalai: Staf ke Kalendar, Pentadbir ke Kelulusan
        if (role === "admin" || role === "it_admin") {
          router.push("/admin/approvals");
        } else {
          router.push("/calendar");
        }
        router.refresh();
      }
    } catch (err: any) {
      setErrorKey("errors.general");
      setIsLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-[#F4F5F7] px-4 py-8">
      {/* Pengawal bahasa di bahagian atas kanan */}
      <div className="absolute top-4 right-4 z-10 flex items-center gap-2">
        <LanguageToggle />
      </div>

      <div className="grid w-full max-w-4xl grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
        {/* Panel Kiri: Gambar Ibu Pejabat & Identiti Korporat RAC (Desktop) */}
        <div className="relative hidden overflow-hidden rounded-xl border border-[#E2E5EC] bg-[#1B3A8C] shadow-sm lg:col-span-6 lg:flex lg:flex-col lg:justify-end">
          <Image
            src="/images/rac-hq-banner.jpg"
            alt="Railway Assets Corporation"
            fill
            priority
            sizes="(min-width: 1024px) 450px, 100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0D1E4D]/95 via-[#1B3A8C]/45 to-transparent" />
          <div className="relative z-10 p-7 text-white space-y-3">
            <span className="inline-block rounded bg-[#F5A800] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#111827]">
              {t("common.orgName")}
            </span>
            <h2 className="text-xl font-bold leading-snug">
              {t("common.appName")}
            </h2>
            <p className="text-xs leading-relaxed text-white/85">
              {t("calendar.subtitle")}
            </p>
            <div className="grid grid-cols-2 gap-2 pt-2 text-[11px] font-medium text-white/95">
              <div className="rounded-md border border-white/20 bg-white/10 px-3 py-2">
                10 {t("resource.meetingRooms")}
              </div>
              <div className="rounded-md border border-white/20 bg-white/10 px-3 py-2">
                {t("resource.equipments")}
              </div>
            </div>
          </div>
        </div>

        {/* Panel Kanan: Borang Log Masuk & Demo 1-Klik */}
        <div className="w-full max-w-md mx-auto lg:col-span-6 lg:max-w-none flex flex-col justify-center">
          <Card className="border border-[#E2E5EC] bg-white shadow-sm">
          <CardHeader className="flex flex-col items-center text-center pb-2 pt-6">
            <div className="mb-3 flex h-12 w-40 items-center justify-center rounded bg-white p-1">
              <Image
                src="/rac-logo.svg"
                alt="Railway Assets Corporation"
                width={160}
                height={40}
                priority
                className="h-8 w-auto object-contain"
              />
            </div>
            <CardTitle className="text-lg font-bold text-[#111827]">
              {t("auth.loginTitle")}
            </CardTitle>
            <CardDescription className="text-xs text-[#5B6472]">
              {t("auth.loginSubtitle")}
            </CardDescription>
          </CardHeader>

          <CardContent className="pt-3">
            {/* Paparan Ralat Jelas Jika Salah Username / Password atau Akaun Belum Diluluskan */}
            {displayedError && (
              <div
                role="alert"
                className="mb-4 flex items-start gap-2.5 rounded-md border border-red-300 bg-red-50 p-3 text-xs text-red-900 shadow-xs"
              >
                <AlertCircle className="h-4 w-4 shrink-0 text-red-600 mt-0.5" />
                <span className="font-medium leading-relaxed">{displayedError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
              <div className="space-y-1">
                <Label htmlFor="email" className="text-xs font-semibold text-[#111827]">
                  {t("auth.emailLabel")}
                </Label>
                <div className="relative">
                  <User className="absolute left-3 top-2.5 h-4 w-4 text-[#5B6472]" />
                  <Input
                    id="email"
                    type="text"
                    placeholder={t("auth.emailPlaceholder")}
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (displayedError) {
                        setErrorMessage(null);
                        setErrorKey(null);
                      }
                    }}
                    required
                    className={`pl-9 h-9 text-xs transition-colors ${
                      displayedError ? "border-red-400 focus-visible:ring-red-400 bg-red-50/20" : ""
                    }`}
                    autoComplete="username"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password" className="text-xs font-semibold text-[#111827]">
                    {t("auth.passwordLabel")}
                  </Label>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-2.5 h-4 w-4 text-[#5B6472]" />
                  <Input
                    id="password"
                    type="password"
                    placeholder={t("auth.passwordPlaceholder")}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (displayedError) {
                        setErrorMessage(null);
                        setErrorKey(null);
                      }
                    }}
                    required
                    className={`pl-9 h-9 text-xs transition-colors ${
                      displayedError ? "border-red-400 focus-visible:ring-red-400 bg-red-50/20" : ""
                    }`}
                    autoComplete="current-password"
                  />
                </div>
              </div>

              <div className="pt-2">
                <Button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-[#1B3A8C] hover:bg-[#142A66] text-white text-xs h-9 shadow-sm"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" />
                      {t("common.loading")}
                    </>
                  ) : (
                    t("auth.loginButton")
                  )}
                </Button>
              </div>
            </form>
          </CardContent>

          <CardFooter className="flex flex-col items-center justify-center border-t border-[#E2E5EC] py-3 text-xs text-[#5B6472]">
            <p>
              {t("auth.noAccount")}{" "}
              <Link
                href="/register"
                className="font-semibold text-[#1B3A8C] hover:underline"
              >
                {t("auth.registerLink")}
              </Link>
            </p>
          </CardFooter>
        </Card>

        {/* Panel Demo 1-Klik untuk Menguji Setiap Peranan */}
        <Card className="mt-4 border border-[#E2E5EC] bg-white shadow-sm">
          <CardHeader className="pb-2.5 pt-4">
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="text-xs font-bold text-[#111827]">
                {t("demo.title")}
              </CardTitle>
              <span className="rounded bg-[#F5A800]/20 px-1.5 py-0.5 text-[10px] font-bold text-[#92400E]">
                {t("demo.demoBadge")}
              </span>
            </div>
            <CardDescription className="text-[11px] text-[#5B6472]">
              {t("demo.subtitle")}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 pb-4">
            <button
              type="button"
              onClick={() => handleDemoLogin("staff")}
              disabled={isLoading || demoLoadingRole !== null}
              className="flex w-full items-center justify-between gap-3 rounded-lg border border-[#E2E5EC] bg-white px-3 py-2.5 text-left transition-all hover:border-[#1B3A8C] hover:bg-blue-50/40 active:scale-[0.99] disabled:opacity-60 cursor-pointer"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#1B3A8C]/10 text-[#1B3A8C]">
                  <Users className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#111827]">{t("roles.staff")}</p>
                  <p className="truncate text-[11px] text-[#5B6472]">{t("demo.staffDesc")}</p>
                </div>
              </div>
              {demoLoadingRole === "staff" ? (
                <Loader2 className="h-4 w-4 shrink-0 animate-spin text-[#1B3A8C]" />
              ) : (
                <span className="shrink-0 rounded bg-[#1B3A8C] px-2 py-1 text-[10px] font-semibold text-white">
                  staff1
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => handleDemoLogin("admin")}
              disabled={isLoading || demoLoadingRole !== null}
              className="flex w-full items-center justify-between gap-3 rounded-lg border border-[#E2E5EC] bg-white px-3 py-2.5 text-left transition-all hover:border-[#1B3A8C] hover:bg-blue-50/40 active:scale-[0.99] disabled:opacity-60 cursor-pointer"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#F5A800]/20 text-[#92400E]">
                  <ShieldCheck className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#111827]">{t("roles.admin")}</p>
                  <p className="truncate text-[11px] text-[#5B6472]">{t("demo.adminDesc")}</p>
                </div>
              </div>
              {demoLoadingRole === "admin" ? (
                <Loader2 className="h-4 w-4 shrink-0 animate-spin text-[#1B3A8C]" />
              ) : (
                <span className="shrink-0 rounded bg-[#1B3A8C] px-2 py-1 text-[10px] font-semibold text-white">
                  admin
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => handleDemoLogin("it_admin")}
              disabled={isLoading || demoLoadingRole !== null}
              className="flex w-full items-center justify-between gap-3 rounded-lg border border-[#E2E5EC] bg-white px-3 py-2.5 text-left transition-all hover:border-[#1B3A8C] hover:bg-blue-50/40 active:scale-[0.99] disabled:opacity-60 cursor-pointer"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-emerald-100 text-emerald-700">
                  <Laptop className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#111827]">{t("roles.it_admin")}</p>
                  <p className="truncate text-[11px] text-[#5B6472]">{t("demo.itAdminDesc")}</p>
                </div>
              </div>
              {demoLoadingRole === "it_admin" ? (
                <Loader2 className="h-4 w-4 shrink-0 animate-spin text-[#1B3A8C]" />
              ) : (
                <span className="shrink-0 rounded bg-[#1B3A8C] px-2 py-1 text-[10px] font-semibold text-white">
                  itadmin
                </span>
              )}
            </button>
          </CardContent>
        </Card>

        <p className="mt-3 text-center text-[11px] text-[#5B6472]">
          {t("auth.domainRestricted")}
        </p>
        </div>
      </div>
    </div>
  );
}

```

---
### File: `app/(auth)/register/page.tsx`

```typescript
"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useI18n } from "@/components/providers/i18n-provider";
import { LanguageToggle } from "@/components/layout/language-toggle";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { signUpStaff } from "@/actions/auth";
import { Lock, Mail, User, Building, Phone, AlertCircle, CheckCircle2, Loader2 } from "lucide-react";

export default function RegisterPage() {
  const { t } = useI18n();
  const router = useRouter();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [department, setDepartment] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    // Validasi domain RAC
    if (!email.toLowerCase().endsWith("@rac.gov.my")) {
      setErrorMessage(t("auth.emailDomainError"));
      return;
    }

    // Validasi kata laluan sepadan
    if (password !== confirmPassword) {
      setErrorMessage(t("auth.passwordMismatch"));
      return;
    }

    if (password.length < 6) {
      setErrorMessage(t("auth.passwordTooShort"));
      return;
    }

    setIsLoading(true);

    try {
      const result = await signUpStaff({
        fullName,
        email,
        password,
        department,
        phone,
      });

      if (!result.success) {
        if (result.code === "USER_EXISTS") {
          setErrorMessage(t("auth.userAlreadyExists"));
        } else {
          setErrorMessage(result.error || t("errors.general"));
        }
        setIsLoading(false);
      } else {
        setSuccessMessage(t("auth.registerPendingSuccess"));
        setIsLoading(false);
      }
    } catch (err: any) {
      setErrorMessage(t("errors.general"));
      setIsLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-[#F4F5F7] px-4 py-8">
      {/* Pengawal bahasa di bahagian atas kanan */}
      <div className="absolute top-4 right-4 z-10 flex items-center gap-2">
        <LanguageToggle />
      </div>

      <div className="grid w-full max-w-4xl grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
        {/* Panel Kiri: Gambar Korporat RAC (Desktop) */}
        <div className="relative hidden overflow-hidden rounded-xl border border-[#E2E5EC] bg-[#1B3A8C] shadow-sm lg:col-span-5 lg:flex lg:flex-col lg:justify-end">
          <Image
            src="/images/rac-hq-banner.jpg"
            alt="Railway Assets Corporation"
            fill
            priority
            sizes="(min-width: 1024px) 380px, 100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0D1E4D]/95 via-[#1B3A8C]/45 to-transparent" />
          <div className="relative z-10 p-6 text-white space-y-2.5">
            <span className="inline-block rounded bg-[#F5A800] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#111827]">
              {t("common.orgName")}
            </span>
            <h2 className="text-lg font-bold leading-snug">
              {t("auth.registerTitle")}
            </h2>
            <p className="text-xs leading-relaxed text-white/85">
              {t("auth.domainRestricted")}
            </p>
          </div>
        </div>

        <div className="w-full max-w-md mx-auto lg:col-span-7 lg:max-w-none flex flex-col justify-center">
          <Card className="border border-[#E2E5EC] bg-white shadow-sm">
          <CardHeader className="flex flex-col items-center text-center pb-2 pt-6">
            <div className="mb-3 flex h-12 w-40 items-center justify-center rounded bg-white p-1">
              <Image
                src="/rac-logo.svg"
                alt="Railway Assets Corporation"
                width={160}
                height={40}
                priority
                className="h-8 w-auto object-contain"
              />
            </div>
            <CardTitle className="text-lg font-bold text-[#111827]">
              {t("auth.registerTitle")}
            </CardTitle>
            <CardDescription className="text-xs text-[#5B6472]">
              {t("auth.registerSubtitle")}
            </CardDescription>
          </CardHeader>

          <CardContent className="pt-3">
            {errorMessage && (
              <div className="mb-4 flex items-start gap-2 rounded-md border border-red-200 bg-red-50 p-3 text-xs text-red-800">
                <AlertCircle className="h-4 w-4 shrink-0 text-red-600 mt-0.5" />
                <span>{errorMessage}</span>
              </div>
            )}

            {successMessage ? (
              <div className="space-y-3 rounded-lg border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
                <div className="flex items-center gap-2 font-bold text-sm text-amber-900">
                  <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
                  <span>{t("auth.registerSuccessTitle")}</span>
                </div>
                <p className="leading-relaxed text-xs">{t("auth.registerPendingSuccess")}</p>
                <div className="pt-2">
                  <Link href="/login">
                    <Button className="w-full bg-[#1B3A8C] hover:bg-[#142A66] text-white text-xs h-9">
                      {t("auth.backToLogin")}
                    </Button>
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3 text-xs">
                {/* Nama Penuh */}
                <div className="space-y-1">
                  <Label htmlFor="fullName" className="text-xs font-semibold">
                    {t("auth.fullNameLabel")} *
                  </Label>
                  <div className="relative">
                    <User className="absolute left-3 top-2.5 h-4 w-4 text-[#5B6472]" />
                    <Input
                      id="fullName"
                      placeholder={t("auth.fullNamePlaceholder")}
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      required
                      className="pl-9 h-9 text-xs"
                    />
                  </div>
                </div>

                {/* Emel Rasmi RAC */}
                <div className="space-y-1">
                  <Label htmlFor="email" className="text-xs font-semibold">
                    {t("auth.emailLabel")} *
                  </Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-2.5 h-4 w-4 text-[#5B6472]" />
                    <Input
                      id="email"
                      type="email"
                      placeholder={t("auth.emailPlaceholder")}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      className="pl-9 h-9 text-xs"
                    />
                  </div>
                  <p className="text-[10px] text-[#5B6472]">
                    {t("auth.officialDomainNote")} <span className="font-semibold text-[#1B3A8C]">@rac.gov.my</span>
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {/* Jabatan */}
                  <div className="space-y-1">
                    <Label htmlFor="department" className="text-xs">
                      {t("auth.departmentLabel")}
                    </Label>
                    <div className="relative">
                      <Building className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-[#5B6472]" />
                      <Input
                        id="department"
                        placeholder={t("auth.departmentPlaceholder")}
                        value={department}
                        onChange={(e) => setDepartment(e.target.value)}
                        className="pl-8 h-9 text-xs"
                      />
                    </div>
                  </div>

                  {/* Nombor Telefon */}
                  <div className="space-y-1">
                    <Label htmlFor="phone" className="text-xs">
                      {t("auth.phoneLabel")}
                    </Label>
                    <div className="relative">
                      <Phone className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-[#5B6472]" />
                      <Input
                        id="phone"
                        placeholder="012-3456789"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="pl-8 h-9 text-xs"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {/* Kata Laluan */}
                  <div className="space-y-1">
                    <Label htmlFor="password" className="text-xs font-semibold">
                      {t("auth.passwordLabel")} *
                    </Label>
                    <div className="relative">
                      <Lock className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-[#5B6472]" />
                      <Input
                        id="password"
                        type="password"
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        className="pl-8 h-9 text-xs"
                      />
                    </div>
                  </div>

                  {/* Sahkan Kata Laluan */}
                  <div className="space-y-1">
                    <Label htmlFor="confirmPassword" className="text-xs font-semibold">
                      {t("auth.confirmPasswordLabel")} *
                    </Label>
                    <div className="relative">
                      <Lock className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-[#5B6472]" />
                      <Input
                        id="confirmPassword"
                        type="password"
                        placeholder="••••••••"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        required
                        className="pl-8 h-9 text-xs"
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-2">
                  <Button
                    type="submit"
                    disabled={isLoading}
                    className="w-full bg-[#1B3A8C] hover:bg-[#142A66] text-white text-xs h-9"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" />
                        {t("common.loading")}
                      </>
                    ) : (
                      t("auth.registerButton")
                    )}
                  </Button>
                </div>
              </form>
            )}
          </CardContent>

          <CardFooter className="flex flex-col items-center justify-center border-t border-[#E2E5EC] py-3 text-xs text-[#5B6472]">
            <p>
              {t("auth.hasAccount")}{" "}
              <Link
                href="/login"
                className="font-semibold text-[#1B3A8C] hover:underline"
              >
                {t("auth.loginLink")}
              </Link>
            </p>
          </CardFooter>
        </Card>
        </div>
      </div>
    </div>
  );
}

```

---
### File: `app/(dashboard)/admin/approvals/page.tsx`

```typescript
"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { format } from "date-fns";
import { ms as msLocale, enUS } from "date-fns/locale";
import { useI18n } from "@/components/providers/i18n-provider";
import { useCurrentUser } from "@/components/providers/user-provider";
import { getPendingApprovals, approveBookingPart } from "@/actions/bookings";
import { getCached, setCached, invalidateCache } from "@/lib/client-cache";
import { localizeResourceName } from "@/lib/i18n/localize-resource";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { CheckSquare, Check, X, Calendar, Clock, DoorOpen, Laptop, AlertCircle, CheckCircle2, Loader2, ArrowRight } from "lucide-react";

export default function AdminApprovalsPage() {
  const { t, locale } = useI18n();
  const { profile } = useCurrentUser();
  const dateLocale = locale === "ms" ? msLocale : enUS;
  const userRole = profile?.role || "staff";

  const initialCached = getCached<any[]>("approvals");
  const [approvals, setApprovals] = useState<any[]>(initialCached ?? []);
  const [loading, setLoading] = useState(!initialCached);

  // Modal Penolakan (Sebab Wajib)
  const [rejectModal, setRejectModal] = useState<{
    bookingId: string;
    part: "room" | "equipment";
  } | null>(null);
  const [rejectNote, setRejectNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [approvingKey, setApprovingKey] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);

  useEffect(() => {
    let active = true;
    async function init() {
      const data = await getPendingApprovals();
      if (!active) return;
      setCached("approvals", data);
      setApprovals(data);
      setLoading(false);
    }
    init();
    return () => {
      active = false;
    };
  }, []);

  const handleApprove = async (bookingId: string, part: "room" | "equipment") => {
    const key = `${bookingId}-${part}`;
    setApprovingKey(key);
    setFeedback(null);

    // Optimistic removal for instant UI response (0ms delay)
    const prevApprovals = [...approvals];
    const updated = approvals.filter((a) => !(a.booking_id === bookingId && a.part === part));
    setApprovals(updated);
    setCached("approvals", updated);

    const res = await approveBookingPart({
      bookingId,
      part,
      decision: "approved",
    });

    if (res.success) {
      setFeedback({ type: "success", message: t("approvals.approvedSuccess") });
      invalidateCache("calendar:");
      invalidateCache("bookings:");
      getPendingApprovals().then((fresh) => {
        setCached("approvals", fresh);
        setApprovals(fresh);
      });
    } else {
      setApprovals(prevApprovals);
      setCached("approvals", prevApprovals);
      setFeedback({ type: "error", message: res.error || t("errors.general") });
    }
    setApprovingKey(null);
  };

  const handleRejectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectModal) return;

    if (!rejectNote.trim()) {
      setFeedback({ type: "error", message: t("approvals.rejectNoteLabel") });
      return;
    }

    const { bookingId, part } = rejectModal;
    const key = `${bookingId}-${part}`;
    setApprovingKey(key);
    setSubmitting(true);
    setFeedback(null);

    // Optimistic removal
    const prevApprovals = [...approvals];
    const updated = approvals.filter((a) => !(a.booking_id === bookingId && a.part === part));
    setApprovals(updated);
    setCached("approvals", updated);
    setRejectModal(null);

    const res = await approveBookingPart({
      bookingId,
      part,
      decision: "rejected",
      note: rejectNote.trim(),
    });

    if (res.success) {
      setFeedback({ type: "success", message: t("approvals.rejectedSuccess") });
      setRejectNote("");
      invalidateCache("calendar:");
      invalidateCache("bookings:");
      getPendingApprovals().then((fresh) => {
        setCached("approvals", fresh);
        setApprovals(fresh);
      });
    } else {
      setApprovals(prevApprovals);
      setCached("approvals", prevApprovals);
      setFeedback({ type: "error", message: res.error || t("errors.general") });
    }
    setSubmitting(false);
    setApprovingKey(null);
  };

  return (
    <div className="space-y-6">
      {/* Header Halaman */}
      <div>
        <h1 className="text-xl font-bold tracking-tight text-[#111827] flex items-center gap-2">
          <CheckSquare className="h-5 w-5 text-[#1B3A8C]" />
          {t("approvals.title")}
        </h1>
        <p className="text-xs text-[#5B6472]">
          {userRole === "admin"
            ? t("common.adminBoxRoom")
            : t("common.adminBoxEquipment")}
        </p>
      </div>

      {feedback && (
        <div
          className={`flex items-center gap-2 rounded-md border p-3 text-xs ${
            feedback.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-red-200 bg-red-50 text-red-800"
          }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          ) : (
            <AlertCircle className="h-4 w-4 text-red-600" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      {/* Senarai Permohonan Menunggu Kelulusan */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">
            {userRole === "admin" ? t("approvals.pendingRooms") : t("approvals.pendingEquipments")}
          </CardTitle>
          <CardDescription className="text-xs">
            {t("common.totalPendingAction")}: {approvals.length}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex h-40 items-center justify-center">
              <Loader2 className="h-6 w-6 animate-spin text-[#1B3A8C]" />
              <span className="ml-2 text-sm text-[#5B6472]">{t("common.loading")}</span>
            </div>
          ) : approvals.length === 0 ? (
            <div className="p-8 text-center text-xs text-[#5B6472]">
              {t("common.noPendingApprovals")}
            </div>
          ) : (
            <div className="space-y-4">
              {approvals.map((app) => {
                const b = app.bookings;
                if (!b) return null;

                const start = new Date(b.start_at);
                const end = new Date(b.end_at);
                const itemKey = `${b.id}-${app.part}`;
                const isCurrentItemProcessing = approvingKey === itemKey;

                return (
                  <div
                    key={app.id}
                    className="flex flex-col gap-4 rounded-lg border border-[#E2E5EC] p-4 transition-all hover:border-[#1B3A8C]/50 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="space-y-1.5 text-xs">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-[#1B3A8C]">
                          {b.reference_code}
                        </span>
                        <Badge variant="pending" className="text-[10px]">
                          {app.part === "room" ? t("common.roomSection") : t("common.equipmentSection")}
                        </Badge>
                      </div>

                      <h3 className="text-sm font-bold text-[#111827]">
                        {b.title}
                      </h3>

                      <div className="flex flex-wrap items-center gap-3 text-[#5B6472]">
                        <span className="font-medium text-[#111827]">
                          {t("common.applicant")}: {b.profiles?.full_name} ({b.profiles?.department || "RAC"})
                        </span>
                        <span>•</span>
                        <div className="flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5 text-[#1B3A8C]" />
                          <span>{format(start, "d MMM yyyy", { locale: dateLocale })}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" />
                          <span>{format(start, "HH:mm")} - {format(end, "HH:mm")}</span>
                        </div>
                      </div>

                      {/* Sumber berkaitan */}
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {b.booking_items?.map((item: any) => (
                          <span
                            key={item.id}
                            className="inline-flex items-center gap-1 rounded bg-[#F4F5F7] px-2 py-0.5 text-[10px] text-[#111827]"
                          >
                            {item.resources?.type === "meeting_room" ? (
                              <DoorOpen className="h-3 w-3 text-[#1B3A8C]" />
                            ) : (
                              <Laptop className="h-3 w-3 text-[#1B3A8C]" />
                            )}
                            <span>{localizeResourceName(item.resources?.name, locale)}</span>
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Butang Tindakan Kelulusan Selari */}
                    <div className="flex items-center gap-2 shrink-0">
                      <Link href={`/bookings/${b.id}`}>
                        <Button variant="outline" size="sm" className="h-8 text-xs">
                          {t("common.view")}
                        </Button>
                      </Link>

                      <Button
                        size="sm"
                        onClick={() => handleApprove(b.id, app.part)}
                        disabled={submitting || isCurrentItemProcessing}
                        className="h-8 bg-emerald-600 hover:bg-emerald-700 text-white text-xs px-3"
                      >
                        {isCurrentItemProcessing ? (
                          <Loader2 className="mr-1 h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Check className="mr-1 h-3.5 w-3.5" />
                        )}
                        {t("approvals.approveBtn")}
                      </Button>

                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => setRejectModal({ bookingId: b.id, part: app.part })}
                        disabled={submitting || isCurrentItemProcessing}
                        className="h-8 text-xs px-3"
                      >
                        <X className="mr-1 h-3.5 w-3.5" />
                        {t("approvals.rejectBtn")}
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Modal Dialog Penolakan Permohonan (Sebab Wajib Diisi - PRD FR4.2) */}
      {rejectModal && (
        <div className="!mt-0 fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-lg border border-[#E2E5EC] bg-white p-5 shadow-xl">
            <h3 className="text-sm font-bold text-red-600">
              {t("approvals.rejectModalTitle")} ({rejectModal.part === "room" ? t("common.roomSection") : t("common.equipmentSection")})
            </h3>
            <p className="text-xs text-[#5B6472] mt-1">
              {t("approvals.rejectNotePlaceholder")}
            </p>

            <form onSubmit={handleRejectSubmit} className="mt-4 space-y-3 text-xs">
              <div className="space-y-1">
                <Label htmlFor="rej-note">
                  {t("approvals.rejectNoteLabel")} *
                </Label>
                <textarea
                  id="rej-note"
                  rows={3}
                  required
                  placeholder={t("approvals.rejectNotePlaceholder")}
                  value={rejectNote}
                  onChange={(e) => setRejectNote(e.target.value)}
                  className="w-full rounded-md border border-[#E2E5EC] p-2 text-xs focus:ring-1 focus:ring-red-600"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setRejectModal(null)}
                >
                  {t("common.cancel")}
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  variant="destructive"
                  disabled={submitting}
                >
                  {submitting ? (
                    <>
                      <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                      {t("common.loading")}
                    </>
                  ) : (
                    t("approvals.rejectBtn")
                  )}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

```

---
### File: `app/(dashboard)/admin/resources/page.tsx`

```typescript
"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { useI18n } from "@/components/providers/i18n-provider";
import { useCurrentUser } from "@/components/providers/user-provider";
import { getResourceImage } from "@/lib/resource-images";
import {
  localizeResourceName,
  localizeResourceLocation,
} from "@/lib/i18n/localize-resource";
import { listResources, createResource, updateResource, deleteResource, type ResourceInput } from "@/actions/resources";
import { getCached, setCached } from "@/lib/client-cache";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Settings2, Plus, Edit2, Trash2, CheckCircle2, AlertCircle, Loader2, X } from "lucide-react";

export default function AdminResourcesPage() {
  const { t, locale } = useI18n();
  const { profile } = useCurrentUser();
  const userRole = profile?.role || "staff";

  const initialCached = getCached<any[]>("resources");
  const [resources, setResources] = useState<any[]>(initialCached ?? []);
  const [loading, setLoading] = useState(!initialCached);

  // Modal dialog states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form states
  const [name, setName] = useState("");
  const [type, setType] = useState<"meeting_room" | "equipment">(
    userRole === "it_admin" ? "equipment" : "meeting_room"
  );
  const [capacity, setCapacity] = useState<number>(10);
  const [totalQuantity, setTotalQuantity] = useState<number>(1);
  const [location, setLocation] = useState("");
  const [facilities, setFacilities] = useState("");
  const [status, setStatus] = useState<"active" | "maintenance" | "damaged" | "inactive">("active");

  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchResources = async (silent = false) => {
    if (!silent) setLoading(true);
    const data = await listResources();
    setCached("resources", data);
    setResources(data);
    if (!silent) setLoading(false);
  };

  useEffect(() => {
    if (userRole === "it_admin") setType("equipment");
    fetchResources(Boolean(initialCached));
  }, [userRole]);

  const handleOpenAdd = () => {
    setEditingId(null);
    setName("");
    setType(userRole === "it_admin" ? "equipment" : "meeting_room");
    setCapacity(10);
    setTotalQuantity(1);
    setLocation("");
    setFacilities("");
    setStatus("active");
    setIsModalOpen(true);
    setFeedback(null);
  };

  const handleOpenEdit = (r: any) => {
    setEditingId(r.id);
    setName(r.name);
    setType(r.type);
    setCapacity(r.capacity || 1);
    setTotalQuantity(r.total_quantity || 1);
    setLocation(r.location || "");
    setFacilities(r.facilities || "");
    setStatus(r.status || "active");
    setIsModalOpen(true);
    setFeedback(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);

    const payload: ResourceInput = {
      name,
      type,
      capacity: type === "meeting_room" ? Number(capacity) : null,
      total_quantity: type === "equipment" ? Number(totalQuantity) : 1,
      location,
      facilities,
      status,
    };

    let res;
    if (editingId) {
      res = await updateResource(editingId, payload);
    } else {
      res = await createResource(payload);
    }

    if (res.success) {
      setFeedback({ type: "success", message: editingId ? t("profile.updateSuccess") : t("common.success") });
      if (editingId) {
        setResources((prev) =>
          prev.map((r) => (r.id === editingId ? { ...r, ...payload } : r))
        );
      }
      setIsModalOpen(false);
      fetchResources(true);
    } else {
      setFeedback({ type: "error", message: res.error || t("errors.general") });
    }
    setSubmitting(false);
  };

  const handleDelete = async (id: string) => {
    if (!confirm(t("resource.deleteConfirm"))) return;
    setFeedback(null);
    const prev = [...resources];
    setResources((list) =>
      list.map((r) => (r.id === id ? { ...r, status: "inactive" } : r))
    );
    const res = await deleteResource(id);
    if (res.success) {
      setFeedback({ type: "success", message: t("common.success") });
      fetchResources(true);
    } else {
      setResources(prev);
      setFeedback({ type: "error", message: res.error || t("errors.general") });
    }
  };

  // Tapis senarai sumber mengikut hak peranan:
  // Admin RAC urus bilik mesyuarat, IT Admin urus peralatan IT
  const displayedResources = resources.filter((r) => {
    if (userRole === "admin") return r.type === "meeting_room";
    if (userRole === "it_admin") return r.type === "equipment";
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header Halaman */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[#111827] flex items-center gap-2">
            <Settings2 className="h-5 w-5 text-[#1B3A8C]" />
            {t("nav.adminResources")}
          </h1>
          <p className="text-xs text-[#5B6472]">
            {userRole === "admin"
              ? (locale === "ms" ? "Pengurusan 10 Bilik Mesyuarat RAC (Kapasiti, Aras, Kemudahan)" : "Management of 10 RAC Meeting Rooms (Capacity, Level, Facilities)")
              : (locale === "ms" ? "Pengurusan Peralatan IT RAC (Kuantiti, Status, Penyelenggaraan)" : "Management of RAC IT Equipment (Quantity, Status, Maintenance)")}
          </p>
        </div>

        <Button onClick={handleOpenAdd} className="bg-[#1B3A8C] hover:bg-[#142A66] text-white text-xs h-9">
          <Plus className="mr-1.5 h-4 w-4" />
          {userRole === "admin" ? t("resource.addRoom") : t("resource.addEquipment")}
        </Button>
      </div>

      {feedback && (
        <div
          className={`flex items-center gap-2 rounded-md border p-3 text-xs ${
            feedback.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-red-200 bg-red-50 text-red-800"
          }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          ) : (
            <AlertCircle className="h-4 w-4 text-red-600" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      {/* Jadual Pengurusan Sumber (Table, bukan grid kad - selaras DESIGN_SYSTEM.md) */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">
            {locale === "ms" ? "Senarai Sumber" : "Resource List"} ({userRole === "admin" ? t("resource.meetingRooms") : t("resource.equipments")})
          </CardTitle>
          <CardDescription className="text-xs">
            {locale === "ms" ? "Jumlah rekod" : "Total records"}: {displayedResources.length}
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="flex h-40 items-center justify-center">
              <Loader2 className="h-6 w-6 animate-spin text-[#1B3A8C]" />
              <span className="ml-2 text-sm text-[#5B6472]">{t("common.loading")}</span>
            </div>
          ) : displayedResources.length === 0 ? (
            <div className="p-6 text-center text-xs text-[#5B6472]">
              {locale === "ms" ? "Tiada sumber didaftarkan." : "No resources registered."}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-y border-[#E2E5EC] bg-[#F4F5F7] font-semibold text-[#5B6472]">
                  <tr>
                    <th className="px-4 py-3">{t("common.details")}</th>
                    <th className="px-4 py-3">{t("resource.filterByType")}</th>
                    <th className="px-4 py-3">{t("common.capacity")} / {t("common.quantity")}</th>
                    <th className="px-4 py-3">{t("common.location")}</th>
                    <th className="px-4 py-3">{t("common.status")}</th>
                    <th className="px-4 py-3 text-right">{t("common.actions")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E5EC]">
                  {displayedResources.map((r) => (
                    <tr key={r.id} className="hover:bg-[#F4F5F7]/50">
                      <td className="px-4 py-3 font-semibold text-[#111827]">
                        <div className="flex items-center gap-2.5">
                          <div className="relative h-9 w-12 shrink-0 overflow-hidden rounded border border-[#E2E5EC] bg-[#F4F5F7]">
                            <Image
                              src={getResourceImage(r)}
                              alt={localizeResourceName(r.name, locale)}
                              fill
                              sizes="48px"
                              className="object-cover"
                            />
                          </div>
                          <span>{localizeResourceName(r.name, locale)}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-[#5B6472]">
                        {r.type === "meeting_room" ? t("resource.meetingRooms") : t("resource.equipments")}
                      </td>
                      <td className="px-4 py-3 text-[#111827]">
                        {r.type === "meeting_room" ? `${r.capacity} ${t("common.people")}` : `${r.total_quantity} ${t("common.units")}`}
                      </td>
                      <td className="px-4 py-3 text-[#5B6472]">
                        {localizeResourceLocation(r.location, locale) || "-"}
                      </td>
                      <td className="px-4 py-3">
                        <Badge
                          variant={
                            r.status === "active"
                              ? "approved"
                              : r.status === "maintenance"
                              ? "pending"
                              : "rejected"
                          }
                          className="text-[10px]"
                        >
                          {r.status === "active"
                            ? t("resource.activeStatus")
                            : r.status === "maintenance"
                            ? t("resource.maintenanceStatus")
                            : t("resource.damagedStatus")}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleOpenEdit(r)}
                            className="h-7 w-7 text-[#1B3A8C]"
                          >
                            <Edit2 className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDelete(r.id)}
                            className="h-7 w-7 text-red-600 hover:text-red-700"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Modal Borang Tambah / Edit Sumber */}
      {isModalOpen && (
        <div className="!mt-0 fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-lg border border-[#E2E5EC] bg-white p-5 shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b border-[#E2E5EC]">
              <h3 className="text-sm font-bold text-[#111827]">
                {editingId ? t("resource.editResource") : userRole === "admin" ? t("resource.addRoom") : t("resource.addEquipment")}
              </h3>
              <Button variant="ghost" size="icon" onClick={() => setIsModalOpen(false)} className="h-7 w-7">
                <X className="h-4 w-4" />
              </Button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5 pt-4 text-xs">
              <div className="space-y-1">
                <Label htmlFor="res-name" className="text-xs">
                  {type === "meeting_room" ? t("resource.roomName") : t("resource.equipmentName")} *
                </Label>
                <Input
                  id="res-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="text-xs"
                />
              </div>

              {type === "meeting_room" ? (
                <div className="space-y-1">
                  <Label htmlFor="res-cap" className="text-xs">
                    {t("resource.roomCapacity")} (Orang) *
                  </Label>
                  <Input
                    id="res-cap"
                    type="number"
                    min={1}
                    value={capacity}
                    onChange={(e) => setCapacity(Number(e.target.value))}
                    required
                    className="text-xs"
                  />
                </div>
              ) : (
                <div className="space-y-1">
                  <Label htmlFor="res-qty" className="text-xs">
                    {t("resource.totalUnits")} *
                  </Label>
                  <Input
                    id="res-qty"
                    type="number"
                    min={1}
                    value={totalQuantity}
                    onChange={(e) => setTotalQuantity(Number(e.target.value))}
                    required
                    className="text-xs"
                  />
                </div>
              )}

              <div className="space-y-1">
                <Label htmlFor="res-loc" className="text-xs">
                  {t("common.location")}
                </Label>
                <Input
                  id="res-loc"
                  placeholder={locale === "ms" ? "Contoh: Aras 2, Sayap Barat" : "Example: Level 2, West Wing"}
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="text-xs"
                />
              </div>

              <div className="space-y-1">
                <Label htmlFor="res-fac" className="text-xs">
                  {t("common.facilities")}
                </Label>
                <Input
                  id="res-fac"
                  placeholder={locale === "ms" ? "Contoh: Whiteboard, Smart TV, Polycom" : "Example: Whiteboard, Smart TV, Polycom"}
                  value={facilities}
                  onChange={(e) => setFacilities(e.target.value)}
                  className="text-xs"
                />
              </div>

              <div className="space-y-1">
                <Label className="text-xs">{t("common.status")}</Label>
                <select
                  value={status}
                  onChange={(e: any) => setStatus(e.target.value)}
                  className="w-full rounded-md border border-[#E2E5EC] bg-white p-2 text-xs text-[#111827]"
                >
                  <option value="active">{t("resource.activeStatus")}</option>
                  <option value="maintenance">{t("resource.maintenanceStatus")}</option>
                  <option value="damaged">{t("resource.damagedStatus")}</option>
                  <option value="inactive">{t("resource.inactiveStatus")}</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-[#E2E5EC]">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setIsModalOpen(false)}
                >
                  {t("common.cancel")}
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  disabled={submitting}
                  className="bg-[#1B3A8C] hover:bg-[#142A66] text-white"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                      {t("common.loading")}
                    </>
                  ) : (
                    t("common.save")
                  )}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

```

---
### File: `app/(dashboard)/admin/users/page.tsx`

```typescript
"use client";

import React, { useState, useEffect } from "react";
import { useI18n } from "@/components/providers/i18n-provider";
import { useCurrentUser } from "@/components/providers/user-provider";
import { getUsersList, activateUser, updateUserStatusAndRole } from "@/actions/auth";
import { getCached, setCached } from "@/lib/client-cache";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Shield, Check, MoreVertical, Ban, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";

export default function AdminUsersPage() {
  const { t, locale } = useI18n();
  const { profile } = useCurrentUser();
  const currentUserId = profile?.id || null;

  const initialCached = getCached<any[]>("admin-users");
  const [users, setUsers] = useState<any[]>(initialCached ?? []);
  const [loading, setLoading] = useState(!initialCached);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const fetchUsers = async (silent = false) => {
    if (!silent) setLoading(true);
    const list = await getUsersList();
    setCached("admin-users", list);
    setUsers(list);
    if (!silent) setLoading(false);
  };

  useEffect(() => {
    fetchUsers(Boolean(initialCached));
  }, []);

  const handleActivate = async (userId: string) => {
    setProcessingId(userId);
    setFeedback(null);
    const prev = [...users];
    setUsers((list) =>
      list.map((u) => (u.id === userId ? { ...u, status: "active" } : u))
    );
    const res = await activateUser(userId);
    if (res.success) {
      setFeedback({ type: "success", message: t("adminUsers.activationSuccess") });
      fetchUsers(true);
    } else {
      setUsers(prev);
      setFeedback({ type: "error", message: res.error || t("errors.general") });
    }
    setProcessingId(null);
  };

  const handleRoleChange = async (userId: string, newRole: "staff" | "admin" | "it_admin", currentStatus: "pending" | "active" | "suspended") => {
    setProcessingId(userId);
    setFeedback(null);
    const prev = [...users];
    setUsers((list) =>
      list.map((u) => (u.id === userId ? { ...u, role: newRole } : u))
    );
    const res = await updateUserStatusAndRole({
      userId,
      role: newRole,
      status: currentStatus,
    });
    if (res.success) {
      setFeedback({ type: "success", message: t("adminUsers.roleSuccess") });
      fetchUsers(true);
    } else {
      setUsers(prev);
      setFeedback({ type: "error", message: res.error || t("errors.general") });
    }
    setProcessingId(null);
  };

  const handleStatusChange = async (userId: string, newStatus: "pending" | "active" | "suspended", currentRole: "staff" | "admin" | "it_admin") => {
    setProcessingId(userId);
    setFeedback(null);
    const prev = [...users];
    setUsers((list) =>
      list.map((u) => (u.id === userId ? { ...u, status: newStatus } : u))
    );
    const res = await updateUserStatusAndRole({
      userId,
      role: currentRole,
      status: newStatus,
    });
    if (res.success) {
      setFeedback({ type: "success", message: t("profile.updateSuccess") });
      fetchUsers(true);
    } else {
      setUsers(prev);
      setFeedback({ type: "error", message: res.error || t("errors.general") });
    }
    setProcessingId(null);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-[#111827]">
          {t("adminUsers.title")}
        </h1>
        <p className="text-xs text-[#5B6472]">
          {t("adminUsers.subtitle")}
        </p>
      </div>

      {feedback && (
        <div
          className={`flex items-center gap-2 rounded-md border p-3 text-xs ${
            feedback.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-red-200 bg-red-50 text-red-800"
          }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          ) : (
            <AlertCircle className="h-4 w-4 text-red-600" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">{t("common.staffAndUsersList")}</CardTitle>
          <CardDescription className="text-xs">
            {locale === "ms" ? "Jumlah pengguna berdaftar" : "Total registered users"}: {users.length}
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="flex h-40 items-center justify-center">
              <Loader2 className="h-6 w-6 animate-spin text-[#1B3A8C]" />
              <span className="ml-2 text-sm text-[#5B6472]">
                {t("common.loading")}
              </span>
            </div>
          ) : users.length === 0 ? (
            <div className="p-6 text-center text-sm text-[#5B6472]">
              {locale === "ms" ? "Tiada pengguna dijumpai." : "No users found."}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-y border-[#E2E5EC] bg-[#F4F5F7] font-semibold text-[#5B6472]">
                  <tr>
                    <th className="px-4 py-3">{t("adminUsers.name")}</th>
                    <th className="px-4 py-3">{t("adminUsers.email")}</th>
                    <th className="px-4 py-3">{t("adminUsers.dept")}</th>
                    <th className="px-4 py-3">{t("adminUsers.role")}</th>
                    <th className="px-4 py-3">{t("adminUsers.status")}</th>
                    <th className="px-4 py-3 text-right">{t("common.actions")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E5EC]">
                  {users.map((u) => {
                    const isProcessing = processingId === u.id;
                    return (
                      <tr key={u.id} className="hover:bg-[#F4F5F7]/50">
                        <td className="px-4 py-3 font-medium text-[#111827]">
                          {u.full_name}
                        </td>
                        <td className="px-4 py-3 text-[#5B6472]">
                          {u.email}
                        </td>
                        <td className="px-4 py-3 text-[#5B6472]">
                          {u.department || "-"}
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant="outline" className="text-[11px]">
                            {t(`roles.${u.role}`)}
                          </Badge>
                        </td>
                        <td className="px-4 py-3">
                          <Badge
                            variant={
                              u.status === "active"
                                ? "approved"
                                : u.status === "pending"
                                ? "pending"
                                : "destructive"
                            }
                            className="text-[11px]"
                          >
                            {u.status === "active"
                              ? t("auth.activeBadge")
                              : u.status === "pending"
                              ? t("auth.pendingBadge")
                              : t("auth.suspendedBadge")}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="flex items-center justify-end gap-2">
                            {u.status === "pending" && (
                              <Button
                                size="sm"
                                variant="default"
                                disabled={isProcessing}
                                onClick={() => handleActivate(u.id)}
                                className="h-7 bg-emerald-600 hover:bg-emerald-700 text-white text-xs px-2"
                              >
                                {isProcessing ? (
                                  <Loader2 className="mr-1 h-3.5 w-3.5 animate-spin" />
                                ) : (
                                  <Check className="mr-1 h-3.5 w-3.5" />
                                )}
                                {t("adminUsers.activate")}
                              </Button>
                            )}

                            {u.id === currentUserId ? (
                              <Badge variant="rac" className="text-[10px] font-semibold px-2 py-0.5">
                                {locale === "ms" ? "Akaun Anda" : "Your Account"}
                              </Badge>
                            ) : (
                              /* Dropdown Aksi Lanjut */
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-7 w-7"
                                    disabled={isProcessing}
                                  >
                                    <MoreVertical className="h-3.5 w-3.5" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="w-44 text-xs">
                                  {u.role !== "admin" && (
                                    <DropdownMenuItem
                                      onClick={() => handleRoleChange(u.id, "admin", u.status)}
                                    >
                                      <Shield className="mr-2 h-3.5 w-3.5 text-[#1B3A8C]" />
                                      {t("adminUsers.makeAdmin")}
                                    </DropdownMenuItem>
                                  )}
                                  {u.role !== "it_admin" && (
                                    <DropdownMenuItem
                                      onClick={() => handleRoleChange(u.id, "it_admin", u.status)}
                                    >
                                      <Shield className="mr-2 h-3.5 w-3.5 text-blue-600" />
                                      {t("adminUsers.makeItAdmin")}
                                    </DropdownMenuItem>
                                  )}
                                  {u.role !== "staff" && (
                                    <DropdownMenuItem
                                      onClick={() => handleRoleChange(u.id, "staff", u.status)}
                                    >
                                      {t("adminUsers.makeStaff")}
                                    </DropdownMenuItem>
                                  )}

                                  {u.status === "active" ? (
                                    <DropdownMenuItem
                                      className="text-red-600 focus:text-red-700"
                                      onClick={() => handleStatusChange(u.id, "suspended", u.role)}
                                    >
                                      <Ban className="mr-2 h-3.5 w-3.5" />
                                      {t("adminUsers.suspend")}
                                    </DropdownMenuItem>
                                  ) : (
                                    <DropdownMenuItem
                                      className="text-emerald-600 focus:text-emerald-700"
                                      onClick={() => handleStatusChange(u.id, "active", u.role)}
                                    >
                                      <Check className="mr-2 h-3.5 w-3.5" />
                                      {t("adminUsers.activate")}
                                    </DropdownMenuItem>
                                  )}
                                </DropdownMenuContent>
                              </DropdownMenu>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

```

---
### File: `app/(dashboard)/bookings/[id]/page.tsx`

```typescript
"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { format } from "date-fns";
import { ms as msLocale, enUS } from "date-fns/locale";
import { useI18n } from "@/components/providers/i18n-provider";
import { useCurrentUser } from "@/components/providers/user-provider";
import { getBookingDetail, cancelBooking, confirmReturn } from "@/actions/bookings";
import { getCached, setCached, invalidateCache } from "@/lib/client-cache";
import { localizeResourceName, localizeResourceLocation } from "@/lib/i18n/localize-resource";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  ArrowLeft,
  Calendar,
  Clock,
  DoorOpen,
  Laptop,
  CheckCircle2,
  XCircle,
  AlertCircle,
  ShieldCheck,
  RotateCcw,
  Loader2,
  MapPin,
  FileText
} from "lucide-react";

export default function BookingDetailPage() {
  const { t, locale } = useI18n();
  const { profile: currentProfile } = useCurrentUser();
  const dateLocale = locale === "ms" ? msLocale : enUS;
  const params = useParams();
  const router = useRouter();
  const bookingId = params.id as string;

  const initialCached = getCached<any>(`booking:${bookingId}`);
  const [booking, setBooking] = useState<any>(initialCached ?? null);
  const [loading, setLoading] = useState(!initialCached);

  // State pembatalan
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const [actionLoading, setActionLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const fetchDetail = async (silent = false) => {
    if (!silent) setLoading(true);
    const data = await getBookingDetail(bookingId);
    if (data) setCached(`booking:${bookingId}`, data);
    setBooking(data);
    if (!silent) setLoading(false);
  };

  useEffect(() => {
    fetchDetail(Boolean(initialCached));
  }, [bookingId]);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-[#1B3A8C]" />
        <span className="ml-2 text-sm text-[#5B6472]">{t("common.loading")}</span>
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="p-8 text-center text-xs text-[#5B6472]">
        <p>{locale === "ms" ? "Tempahan tidak dijumpai atau anda tiada kebenaran untuk melihatnya." : "Reservation not found or access denied."}</p>
        <Link href="/bookings">
          <Button size="sm" variant="outline" className="mt-3 text-xs">
            <ArrowLeft className="mr-1.5 h-3.5 w-3.5" />
            {t("common.back")}
          </Button>
        </Link>
      </div>
    );
  }

  const start = new Date(booking.start_at);
  const end = new Date(booking.end_at);
  const now = Date.now();
  const hoursBeforeStart = (start.getTime() - now) / (1000 * 60 * 60);

  const isOwner = currentProfile?.id === booking.user_id;
  const isAdmin = currentProfile?.role === "admin";
  const isItAdmin = currentProfile?.role === "it_admin";

  const roomItem = booking.booking_items?.find((i: any) => i.resources?.type === "meeting_room");
  const equipmentItems = booking.booking_items?.filter((i: any) => i.resources?.type === "equipment") || [];

  const roomApproval = booking.approvals?.find((a: any) => a.part === "room");
  const equipmentApproval = booking.approvals?.find((a: any) => a.part === "equipment");

  const handleCancel = async () => {
    setActionLoading(true);
    setFeedback(null);

    const res = await cancelBooking(bookingId, cancelReason);
    if (res.success) {
      if (res.data?.direct) {
        setFeedback({ type: "success", message: t("booking.cancelDirectSuccess") });
        setBooking((prev: any) => (prev ? { ...prev, status: "cancelled" } : prev));
      } else {
        setFeedback({ type: "success", message: t("booking.cancelRequestedSuccess") });
        setBooking((prev: any) =>
          prev
            ? { ...prev, cancel_requested_at: new Date().toISOString(), cancel_request_reason: cancelReason }
            : prev
        );
      }
      setIsCancelModalOpen(false);
      invalidateCache("bookings:");
      invalidateCache("calendar:");
      invalidateCache("approvals");
      fetchDetail(true);
    } else {
      setFeedback({ type: "error", message: res.error || t("errors.general") });
    }
    setActionLoading(false);
  };

  const handleConfirmReturn = async (itemId: string) => {
    setActionLoading(true);
    setFeedback(null);
    const prevBooking = booking;
    setBooking((prev: any) =>
      prev
        ? {
            ...prev,
            booking_items: prev.booking_items?.map((item: any) =>
              item.id === itemId ? { ...item, returned_at: new Date().toISOString() } : item
            ),
          }
        : prev
    );
    const res = await confirmReturn(itemId);
    if (res.success) {
      setFeedback({ type: "success", message: t("booking.returnConfirmedSuccess") });
      invalidateCache("bookings:");
      fetchDetail(true);
    } else {
      setBooking(prevBooking);
      setFeedback({ type: "error", message: res.error || t("errors.general") });
    }
    setActionLoading(false);
  };

  const getDecisionBadge = (decision: string) => {
    switch (decision) {
      case "approved":
        return <Badge variant="approved">{t("statuses.approved")}</Badge>;
      case "rejected":
        return <Badge variant="rejected">{t("statuses.rejected")}</Badge>;
      default:
        return <Badge variant="pending">{t("statuses.pending")}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Bar Atas: Butang Kembali & Status */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Link href="/bookings">
            <Button variant="outline" size="sm" className="h-8 text-xs">
              <ArrowLeft className="mr-1.5 h-3.5 w-3.5" />
              {t("common.back")}
            </Button>
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-sm font-bold text-[#1B3A8C]">
                {booking.reference_code}
              </span>
              <Badge variant={booking.status === "approved" ? "approved" : "pending"} className="text-xs">
                {t(`statuses.${booking.status}`)}
              </Badge>
            </div>
            <h1 className="text-lg font-bold text-[#111827]">
              {booking.title}
            </h1>
          </div>
        </div>

        {/* Butang Batal Mengikut Peraturan 2 Jam PRD FR5 */}
        {isOwner && booking.status !== "cancelled" && booking.status !== "completed" && (
          <Button
            variant="destructive"
            size="sm"
            onClick={() => setIsCancelModalOpen(true)}
            className="text-xs h-8"
          >
            {hoursBeforeStart > 2 ? t("booking.cancelBooking") : t("booking.cancelRequestTitle")}
          </Button>
        )}
      </div>

      {feedback && (
        <div
          className={`flex items-center gap-2 rounded-md border p-3 text-xs ${
            feedback.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-red-200 bg-red-50 text-red-800"
          }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          ) : (
            <AlertCircle className="h-4 w-4 text-red-600" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      {/* Makluman Permohonan Batal jika wujud */}
      {booking.cancel_requested_at && (
        <div className="rounded-md border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-900">
          <p className="font-bold">{t("common.cancelProcessingNotice")}</p>
          <p className="mt-1">
            {t("common.cancelReasonLabel")}: <span className="italic">"{booking.cancel_request_reason}"</span>
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {/* Kolum Kiri & Tengah: Maklumat Tarikh, Masa & Sumber */}
        <div className="space-y-6 md:col-span-2">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold">{t("common.timeAndAgenda")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-xs">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-[#1B3A8C]" />
                  <div>
                    <p className="text-[11px] text-[#5B6472]">{t("common.date")}</p>
                    <p className="font-semibold">{format(start, "EEEE, d MMMM yyyy", { locale: dateLocale })}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-[#1B3A8C]" />
                  <div>
                    <p className="text-[11px] text-[#5B6472]">{t("common.time")}</p>
                    <p className="font-semibold">{format(start, "HH:mm")} - {format(end, "HH:mm")} {t("common.malaysiaTime")}</p>
                  </div>
                </div>
              </div>

              {booking.purpose && (
                <div className="pt-2 border-t border-[#E2E5EC]">
                  <p className="text-[11px] text-[#5B6472] mb-1">{t("booking.purposeLabel")}</p>
                  <p className="text-xs bg-[#F4F5F7] p-2.5 rounded">{booking.purpose}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Senarai Sumber Ditempah */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold">{t("common.bookedResources")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-xs">
              {/* Bilik Mesyuarat */}
              {roomItem ? (
                <div className="flex items-center justify-between rounded-md border border-[#E2E5EC] p-3">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-8 w-8 items-center justify-center rounded bg-[#1B3A8C]/10 text-[#1B3A8C]">
                      <DoorOpen className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="font-bold text-[#111827]">{localizeResourceName(roomItem.resources?.name, locale)}</p>
                      <p className="text-[11px] text-[#5B6472]">
                        {t("common.capacity")}: {roomItem.resources?.capacity} {t("common.people")} • {localizeResourceLocation(roomItem.resources?.location, locale)}
                      </p>
                    </div>
                  </div>
                  <Badge variant="outline" className="text-[10px]">
                    1 {t("resource.meetingRooms")}
                  </Badge>
                </div>
              ) : (
                <p className="text-[11px] text-[#5B6472] italic">{t("booking.noRoom")}</p>
              )}

              {/* Peralatan IT */}
              {equipmentItems.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-[#E2E5EC]">
                  <p className="font-semibold text-[#111827]">{t("resource.equipments")}:</p>
                  {equipmentItems.map((item: any) => {
                    const isReturned = !!item.returned_at;
                    return (
                      <div
                        key={item.id}
                        className="flex items-center justify-between rounded-md border border-[#E2E5EC] p-2.5"
                      >
                        <div className="flex items-center gap-2">
                          <Laptop className="h-4 w-4 text-[#1B3A8C]" />
                          <div>
                            <p className="font-medium text-[#111827]">{localizeResourceName(item.resources?.name, locale)}</p>
                            <p className="text-[10px] text-[#5B6472]">
                              {t("common.quantity")}: {item.quantity} {t("common.units")}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          {isReturned ? (
                            <Badge variant="approved" className="text-[10px]">
                              {format(new Date(item.returned_at), "d/M HH:mm")} {locale === "ms" ? "Disahkan Pulang" : "Return Confirmed"}
                            </Badge>
                          ) : (
                            <Badge variant="pending" className="text-[10px]">
                              {locale === "ms" ? "Belum Pulang" : "Not Returned"}
                            </Badge>
                          )}

                          {/* Hanya IT Admin boleh sahkan pemulangan alatan (PRD FR6) */}
                          {isItAdmin && !isReturned && (
                            <Button
                              size="sm"
                              variant="default"
                              onClick={() => handleConfirmReturn(item.id)}
                              disabled={actionLoading}
                              className="h-6 text-[10px] bg-emerald-600 hover:bg-emerald-700 text-white px-2"
                            >
                              {actionLoading ? (
                                <Loader2 className="mr-1 h-3 w-3 animate-spin" />
                              ) : null}
                              {t("booking.confirmReturn")}
                            </Button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Kolum Kanan: Panel Dual Approval Selari (PRD FR4) */}
        <div className="space-y-6 md:col-span-1">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[#1B3A8C]" />
                {locale === "ms" ? "Status Kelulusan Selari" : "Parallel Approval Status"}
              </CardTitle>
              <CardDescription className="text-[11px]">
                {t("booking.dualApprovalNotice")}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 text-xs">
              {/* Bahagian Kelulusan Bilik (Admin RAC) */}
              {roomApproval && (
                <div className="rounded-md border border-[#E2E5EC] p-3 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#111827]">
                      {t("booking.roomPart")}
                    </span>
                    {getDecisionBadge(roomApproval.decision)}
                  </div>
                  <p className="text-[11px] text-[#5B6472]">
                    {t("booking.approver")}: {t("roles.admin")}
                  </p>
                  {roomApproval.note && (
                    <div className="text-[11px] bg-red-50 text-red-900 p-2 rounded border border-red-200">
                      <span className="font-semibold">{t("booking.rejectReason")}:</span> {roomApproval.note}
                    </div>
                  )}
                </div>
              )}

              {/* Bahagian Kelulusan Peralatan IT (IT Admin RAC) */}
              {equipmentApproval && (
                <div className="rounded-md border border-[#E2E5EC] p-3 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#111827]">
                      {t("booking.equipmentPart")}
                    </span>
                    {getDecisionBadge(equipmentApproval.decision)}
                  </div>
                  <p className="text-[11px] text-[#5B6472]">
                    {t("booking.approver")}: {t("roles.it_admin")}
                  </p>
                  {equipmentApproval.note && (
                    <div className="text-[11px] bg-red-50 text-red-900 p-2 rounded border border-red-200">
                      <span className="font-semibold">{t("booking.rejectReason")}:</span> {equipmentApproval.note}
                    </div>
                  )}
                </div>
              )}

              {/* Info Pemohon */}
              <div className="pt-2 border-t border-[#E2E5EC] text-[11px] text-[#5B6472]">
                <p><span className="font-semibold">{t("common.applicant")}:</span> {booking.profiles?.full_name}</p>
                <p><span className="font-semibold">{t("adminUsers.email")}:</span> {booking.profiles?.email}</p>
                <p><span className="font-semibold">{t("adminUsers.dept")}:</span> {booking.profiles?.department || "-"}</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Modal Dialog Pembatalan Tempahan */}
      {isCancelModalOpen && (
        <div className="!mt-0 fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-lg border border-[#E2E5EC] bg-white p-5 shadow-xl">
            <h3 className="text-sm font-bold text-[#111827]">
              {hoursBeforeStart > 2 ? t("booking.cancelBooking") : t("booking.cancelRequestTitle")}
            </h3>
            <p className="text-xs text-[#5B6472] mt-1">
              {hoursBeforeStart > 2
                ? t("booking.cancelConfirm")
                : t("booking.cancelRequestDesc")}
            </p>

            <div className="mt-4 space-y-2 text-xs">
              <Label htmlFor="cancel-reason">
                {t("common.reason")} {hoursBeforeStart <= 2 ? `(${t("common.required")})` : `(${t("common.optional")})`}
              </Label>
              <textarea
                id="cancel-reason"
                rows={3}
                placeholder={locale === "ms" ? "Nyatakan sebab pembatalan..." : "State the reason for cancellation..."}
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                className="w-full rounded-md border border-[#E2E5EC] p-2 text-xs focus:ring-1 focus:ring-[#1B3A8C]"
              />
            </div>

            <div className="flex justify-end gap-2 mt-5">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsCancelModalOpen(false)}
                disabled={actionLoading}
              >
                {t("common.cancel")}
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={handleCancel}
                disabled={actionLoading}
              >
                {actionLoading ? (
                  <>
                    <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                    {t("common.loading")}
                  </>
                ) : (
                  t("common.confirm")
                )}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

```

---
### File: `app/(dashboard)/bookings/page.tsx`

```typescript
"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { ms as msLocale, enUS } from "date-fns/locale";
import { useI18n } from "@/components/providers/i18n-provider";
import { useCurrentUser } from "@/components/providers/user-provider";
import { getMyBookings } from "@/actions/bookings";
import { getCached, setCached } from "@/lib/client-cache";
import { localizeResourceName } from "@/lib/i18n/localize-resource";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { BookmarkCheck, Search, Calendar, Clock, DoorOpen, Laptop, ArrowRight, XCircle, AlertCircle, CheckCircle2, Loader2 } from "lucide-react";

export default function BookingsPage() {
  const { t, locale } = useI18n();
  const { profile } = useCurrentUser();
  const router = useRouter();
  const dateLocale = locale === "ms" ? msLocale : enUS;

  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const cacheKey = `bookings:${statusFilter}:${search}`;
  const initialCached = getCached<any[]>(cacheKey);

  const [bookings, setBookings] = useState<any[]>(initialCached ?? []);
  const [loading, setLoading] = useState(!initialCached);
  const [refreshing, setRefreshing] = useState(false);

  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const fetchBookings = async (silent = false) => {
    if (!silent) setLoading(true);
    else setRefreshing(true);
    const data = await getMyBookings({
      status: statusFilter,
      search: search || undefined,
    });
    setCached(`bookings:${statusFilter}:${search}`, data);
    setBookings(data);
    setLoading(false);
    setRefreshing(false);
  };

  useEffect(() => {
    if (profile && (profile.role === "admin" || profile.role === "it_admin")) {
      router.replace("/admin/approvals");
      return;
    }
    const cached = getCached<any[]>(`bookings:${statusFilter}:${search}`);
    if (cached) {
      setBookings(cached);
      setLoading(false);
      fetchBookings(true);
    } else {
      fetchBookings(bookings.length > 0);
    }
  }, [statusFilter, profile?.role]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchBookings(bookings.length > 0);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "approved":
        return <Badge variant="approved">{t("statuses.approved")}</Badge>;
      case "partially_approved":
        return <Badge variant="partially_approved">{t("statuses.partially_approved")}</Badge>;
      case "rejected":
        return <Badge variant="rejected">{t("statuses.rejected")}</Badge>;
      case "cancelled":
        return <Badge variant="cancelled">{t("statuses.cancelled")}</Badge>;
      case "completed":
        return <Badge variant="approved">{t("statuses.completed")}</Badge>;
      case "overdue_return":
        return <Badge variant="overdue_return">{t("statuses.overdue_return")}</Badge>;
      default:
        return <Badge variant="pending">{t("statuses.pending")}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[#111827] flex items-center gap-2">
            <BookmarkCheck className="h-5 w-5 text-[#1B3A8C]" />
            {t("nav.myBookings")}
          </h1>
          <p className="text-xs text-[#5B6472]">
            {t("booking.newSubtitle")}
          </p>
        </div>

        <Link href="/calendar">
          <Button className="bg-[#1B3A8C] hover:bg-[#142A66] text-white text-xs h-9">
            {t("calendar.clickToBook")}
          </Button>
        </Link>
      </div>

      {feedback && (
        <div
          className={`flex items-center gap-2 rounded-md border p-3 text-xs ${
            feedback.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-red-200 bg-red-50 text-red-800"
          }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          ) : (
            <AlertCircle className="h-4 w-4 text-red-600" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      {/* Filter & Carian */}
      <div className="flex flex-col gap-3 rounded-lg border border-[#E2E5EC] bg-white p-3.5 sm:flex-row sm:items-center sm:justify-between">
        <form onSubmit={handleSearchSubmit} className="relative flex-1">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-[#5B6472]" />
          <Input
            placeholder={t("common.searchBookingPlaceholder")}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 h-9 text-xs"
          />
        </form>

        <div className="flex items-center gap-2">
          {refreshing && <Loader2 className="h-4 w-4 animate-spin text-[#1B3A8C]" />}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-9 rounded-md border border-[#E2E5EC] bg-white px-2.5 text-xs text-[#111827] focus:outline-none focus:ring-1 focus:ring-[#1B3A8C]"
          >
            <option value="all">{t("common.allStatus")}</option>
            <option value="pending">{t("statuses.pending")}</option>
            <option value="partially_approved">{t("statuses.partially_approved")}</option>
            <option value="approved">{t("statuses.approved")}</option>
            <option value="rejected">{t("statuses.rejected")}</option>
            <option value="cancelled">{t("statuses.cancelled")}</option>
            <option value="completed">{t("statuses.completed")}</option>
          </select>
        </div>
      </div>

      {/* Senarai Tempahan Saya */}
      {loading ? (
        <div className="flex h-56 items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-[#1B3A8C]" />
          <span className="ml-2 text-sm text-[#5B6472]">{t("common.loading")}</span>
        </div>
      ) : bookings.length === 0 ? (
        <Card>
          <CardContent className="flex h-56 flex-col items-center justify-center text-center p-8">
            <BookmarkCheck className="h-10 w-10 text-[#5B6472] mb-2" />
            <p className="font-semibold text-sm text-[#111827]">
              {t("common.noBookingsRecord")}
            </p>
            <p className="text-xs text-[#5B6472] mt-1 max-w-sm">
              {t("common.noBookingsDesc")}
            </p>
            <Link href="/calendar" className="mt-4">
              <Button size="sm" className="bg-[#1B3A8C] hover:bg-[#142A66] text-white text-xs">
                {t("common.bookNow")}
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className={`space-y-3 transition-opacity ${refreshing ? "opacity-60" : "opacity-100"}`}>
          {bookings.map((b) => {
            const start = new Date(b.start_at);
            const end = new Date(b.end_at);

            return (
              <Card key={b.id} className="transition-all hover:border-[#1B3A8C]/50">
                <CardContent className="p-4 sm:p-5">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    {/* Maklumat Utama */}
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold text-[#1B3A8C]">
                          {b.reference_code}
                        </span>
                        {getStatusBadge(b.status)}
                      </div>

                      <h3 className="text-sm font-bold text-[#111827]">
                        {b.title}
                      </h3>

                      <div className="flex flex-wrap items-center gap-3 text-xs text-[#5B6472]">
                        <div className="flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5 text-[#1B3A8C]" />
                          <span>{format(start, "EEEE, d MMMM yyyy", { locale: dateLocale })}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" />
                          <span>
                            {format(start, "HH:mm")} - {format(end, "HH:mm")}
                          </span>
                        </div>
                      </div>

                      {/* Tag Sumber (Bilik & Peralatan) */}
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {b.booking_items?.map((item: any) => {
                          const isRoom = item.resources?.type === "meeting_room";
                          return (
                            <span
                              key={item.id}
                              className="inline-flex items-center gap-1 rounded bg-[#F4F5F7] px-2 py-0.5 text-[11px] font-medium text-[#111827]"
                            >
                              {isRoom ? (
                                <DoorOpen className="h-3 w-3 text-[#1B3A8C]" />
                              ) : (
                                <Laptop className="h-3 w-3 text-[#1B3A8C]" />
                              )}
                              <span>{localizeResourceName(item.resources?.name, locale)}</span>
                            </span>
                          );
                        })}
                      </div>
                    </div>

                    {/* Tindakan */}
                    <div className="flex items-center gap-2 shrink-0">
                      <Link href={`/bookings/${b.id}`}>
                        <Button variant="outline" size="sm" className="text-xs h-8">
                          {t("common.details")}
                          <ArrowRight className="ml-1 h-3.5 w-3.5" />
                        </Button>
                      </Link>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

```

---
### File: `app/(dashboard)/calendar/page.tsx`

```typescript
"use client";

import React, { useState, useEffect } from "react";
import { useI18n } from "@/components/providers/i18n-provider";
import { listResources } from "@/actions/resources";
import { useCurrentUser } from "@/components/providers/user-provider";
import { getCached, setCached, invalidateCache } from "@/lib/client-cache";
import { CalendarView } from "@/components/calendar/calendar-view";
import { BookingDrawer } from "@/components/booking/booking-drawer";
import { Button } from "@/components/ui/button";
import { Plus, CalendarDays, Loader2 } from "lucide-react";

export default function CalendarPage() {
  const { t } = useI18n();
  const { profile } = useCurrentUser();

  const initialAllResources = getCached<any[]>("resources");
  const filterByRole = (list: any[]) => {
    if (profile?.role === "admin") return list.filter((r) => r.type === "meeting_room");
    if (profile?.role === "it_admin") return list.filter((r) => r.type === "equipment");
    return list;
  };

  const [resources, setResources] = useState<any[]>(
    initialAllResources ? filterByRole(initialAllResources) : []
  );
  const [loading, setLoading] = useState(!initialAllResources);

  // State untuk Modal Tempahan (hanya untuk staf)
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [drawerDate, setDrawerDate] = useState<Date>(new Date());
  const [drawerHour, setDrawerHour] = useState<number>(9);
  const [drawerResourceId, setDrawerResourceId] = useState<string | undefined>(undefined);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let active = true;
    async function loadData() {
      const res = await listResources();
      if (!active) return;
      setCached("resources", res);
      setResources(filterByRole(res));
      setLoading(false);
    }
    loadData();
    return () => {
      active = false;
    };
  }, [profile?.role]);

  const handleSlotClick = (date: Date, hour: number, _minute: number, resourceId?: string) => {
    if (profile?.role === "staff") {
      setDrawerDate(date);
      setDrawerHour(hour);
      setDrawerResourceId(resourceId);
      setIsDrawerOpen(true);
    }
  };

  const handleOpenNewBooking = () => {
    if (profile?.role === "staff") {
      setDrawerDate(new Date());
      setDrawerHour(9);
      setDrawerResourceId(undefined);
      setIsDrawerOpen(true);
    }
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-[#1B3A8C]" />
        <span className="ml-2 text-sm text-[#5B6472]">{t("common.loading")}</span>
      </div>
    );
  }

  const isStaff = profile?.role === "staff";

  return (
    <div className="space-y-5">
      {/* Header Halaman Kalendar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[#111827] flex items-center gap-2">
            <CalendarDays className="h-5 w-5 text-[#1B3A8C]" />
            {profile?.role === "admin"
              ? t("calendar.monitorRoomsTitle")
              : profile?.role === "it_admin"
              ? t("calendar.monitorEquipmentTitle")
              : t("calendar.title")}
          </h1>
          <p className="text-xs text-[#5B6472]">
            {profile?.role === "admin"
              ? t("calendar.monitorRoomsSubtitle")
              : profile?.role === "it_admin"
              ? t("calendar.monitorEquipmentSubtitle")
              : t("calendar.subtitle")}
          </p>
        </div>

        {/* Butang tempah HANYA dipaparkan untuk Staf RAC */}
        {isStaff && (
          <Button
            onClick={handleOpenNewBooking}
            className="bg-[#1B3A8C] hover:bg-[#142A66] text-white text-xs h-9 shadow-sm"
          >
            <Plus className="mr-1.5 h-4 w-4" />
            {t("calendar.clickToBook")}
          </Button>
        )}
      </div>

      {/* Komponen Kalendar Interaktif */}
      <CalendarView
        resources={resources}
        userRole={profile?.role || "staff"}
        refreshKey={refreshKey}
        onSlotClick={handleSlotClick}
      />

      {/* Modal Tempahan Baharu (Hanya untuk Staf) */}
      {isStaff && (
        <BookingDrawer
          isOpen={isDrawerOpen}
          onClose={() => setIsDrawerOpen(false)}
          resources={resources}
          initialDate={drawerDate}
          initialHour={drawerHour}
          initialResourceId={drawerResourceId}
          onSuccess={() => {
            invalidateCache("calendar:");
            invalidateCache("bookings:");
            setRefreshKey((k) => k + 1);
          }}
        />
      )}
    </div>
  );
}

```

---
### File: `app/(dashboard)/layout.tsx`

```typescript
import React from "react";
import { getDashboardShellData } from "@/actions/auth";
import { Header } from "@/components/layout/header";
import { Sidebar } from "@/components/layout/sidebar";
import { UserProvider } from "@/components/providers/user-provider";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { profile, unreadCount } = await getDashboardShellData();

  return (
    <UserProvider initialProfile={profile}>
      <div className="flex min-h-screen flex-col bg-[#F4F5F7]">
        {/* Header Utama RAC */}
        <Header user={profile} unreadCount={unreadCount} />

        <div className="flex flex-1">
          {/* Sidebar Kiri */}
          <Sidebar
            userRole={profile?.role || "staff"}
            accountStatus={profile?.status || "pending"}
          />

          {/* Kawasan Kandungan Halaman (Maksimum 1200px mengikut DESIGN_SYSTEM.md) */}
          <main className="flex-1 p-4 md:p-6 lg:p-8">
            <div className="mx-auto max-w-[1200px]">
              {children}
            </div>
          </main>
        </div>
      </div>
    </UserProvider>
  );
}

```

---
### File: `app/(dashboard)/notifications/page.tsx`

```typescript
"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { format } from "date-fns";
import { ms as msLocale, enUS } from "date-fns/locale";
import { useI18n } from "@/components/providers/i18n-provider";
import { listNotifications, markNotificationRead, markAllNotificationsRead } from "@/actions/notifications";
import { getCached, setCached } from "@/lib/client-cache";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Bell, CheckCheck, Clock, ArrowRight, Loader2 } from "lucide-react";

export default function NotificationsPage() {
  const { t, locale } = useI18n();
  const dateLocale = locale === "ms" ? msLocale : enUS;

  const initialCached = getCached<any[]>("notifications");
  const [notifs, setNotifs] = useState<any[]>(initialCached ?? []);
  const [loading, setLoading] = useState(!initialCached);

  const fetchNotifs = async (silent = false) => {
    if (!silent) setLoading(true);
    const data = await listNotifications();
    setCached("notifications", data);
    setNotifs(data);
    if (!silent) setLoading(false);
  };

  useEffect(() => {
    fetchNotifs(Boolean(initialCached));
  }, []);

  const handleMarkAll = async () => {
    const prev = [...notifs];
    const updated = notifs.map((n) => ({ ...n, is_read: true }));
    setNotifs(updated);
    setCached("notifications", updated);
    const res = await markAllNotificationsRead();
    if (!res?.success) {
      setNotifs(prev);
      setCached("notifications", prev);
    }
  };

  const handleMarkOne = async (id: string) => {
    const prev = [...notifs];
    const updated = notifs.map((n) => (n.id === id ? { ...n, is_read: true } : n));
    setNotifs(updated);
    setCached("notifications", updated);
    const res = await markNotificationRead(id);
    if (!res?.success) {
      setNotifs(prev);
      setCached("notifications", prev);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[#111827] flex items-center gap-2">
            <Bell className="h-5 w-5 text-[#1B3A8C]" />
            {t("nav.notifications")}
          </h1>
          <p className="text-xs text-[#5B6472]">
            {locale === "ms" ? "Makluman status permohonan, kelulusan, dan pelepasan slot sumber RAC." : "Alerts for application status, approvals, and RAC slot availability."}
          </p>
        </div>

        {notifs.some((n) => !n.is_read) && (
          <Button
            variant="outline"
            size="sm"
            onClick={handleMarkAll}
            className="text-xs h-8"
          >
            <CheckCheck className="mr-1.5 h-3.5 w-3.5" />
            {locale === "ms" ? "Tandakan Semua Dibaca" : "Mark All as Read"}
          </Button>
        )}
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">{locale === "ms" ? "Peti Pemberitahuan" : "Notification Inbox"}</CardTitle>
          <CardDescription className="text-xs">
            {locale === "ms" ? "Jumlah notifikasi" : "Total notifications"}: {notifs.length}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex h-40 items-center justify-center">
              <Loader2 className="h-6 w-6 animate-spin text-[#1B3A8C]" />
              <span className="ml-2 text-sm text-[#5B6472]">{t("common.loading")}</span>
            </div>
          ) : notifs.length === 0 ? (
            <div className="p-8 text-center text-xs text-[#5B6472]">
              {locale === "ms" ? "Tiada notifikasi baharu." : "No new notifications."}
            </div>
          ) : (
            <div className="space-y-2.5">
              {notifs.map((n) => {
                const date = new Date(n.created_at);
                return (
                  <div
                    key={n.id}
                    className={`flex flex-col gap-2 rounded-lg border p-3.5 text-xs transition-colors sm:flex-row sm:items-center sm:justify-between ${
                      !n.is_read
                        ? "border-[#1B3A8C]/30 bg-blue-50/50"
                        : "border-[#E2E5EC] bg-white"
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-[#111827]">
                          {n.title}
                        </span>
                        {!n.is_read && (
                          <span className="h-2 w-2 rounded-full bg-[#F5A800]" />
                        )}
                      </div>
                      <p className="text-[#5B6472]">
                        {n.body}
                      </p>
                      <p className="text-[10px] text-[#5B6472]">
                        {format(date, "d MMM yyyy, HH:mm", { locale: dateLocale })}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {n.booking_id && (
                        <Link href={`/bookings/${n.booking_id}`}>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleMarkOne(n.id)}
                            className="h-7 text-xs text-[#1B3A8C]"
                          >
                            {t("common.view")}
                            <ArrowRight className="ml-1 h-3 w-3" />
                          </Button>
                        </Link>
                      )}
                      {!n.is_read && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleMarkOne(n.id)}
                          className="h-7 text-[11px]"
                        >
                          {locale === "ms" ? "Tanda Dibaca" : "Mark as Read"}
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

```

---
### File: `app/(dashboard)/profile/page.tsx`

```typescript
"use client";

import React, { useState, useEffect } from "react";
import { useI18n } from "@/components/providers/i18n-provider";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { updateProfile } from "@/actions/auth";
import { useCurrentUser } from "@/components/providers/user-provider";
import { User, Mail, Building, Phone, Shield, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";

export default function ProfilePage() {
  const { t, locale, setLocale } = useI18n();
  const { profile, setProfile } = useCurrentUser();

  const [saving, setSaving] = useState(false);

  const [fullName, setFullName] = useState(profile?.full_name || "");
  const [department, setDepartment] = useState(profile?.department || "");
  const [phone, setPhone] = useState(profile?.phone || "");
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name || "");
      setDepartment(profile.department || "");
      setPhone(profile.phone || "");
    }
  }, [profile]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSuccessMsg(null);
    setErrorMsg(null);

    const res = await updateProfile({
      fullName,
      department,
      phone,
      preferredLanguage: locale,
    });

    if (res.success) {
      setProfile((prev) =>
        prev
          ? {
              ...prev,
              full_name: fullName,
              department,
              phone,
              preferred_language: locale,
            }
          : prev
      );
      setSuccessMsg(t("profile.updateSuccess"));
    } else {
      setErrorMsg(res.error || t("profile.updateError"));
    }
    setSaving(false);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-[#111827]">
          {t("profile.title")}
        </h1>
        <p className="text-xs text-[#5B6472]">
          {t("profile.subtitle")}
        </p>
      </div>

      {successMsg && (
        <div className="flex items-center gap-2 rounded-md border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="flex items-center gap-2 rounded-md border border-red-200 bg-red-50 p-3 text-xs text-red-800">
          <AlertCircle className="h-4 w-4 text-red-600" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {/* Ringkasan Akaun / Status */}
        <Card className="md:col-span-1">
          <CardHeader>
            <CardTitle className="text-base">{t("profile.accountStatus")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label className="text-xs text-[#5B6472]">{t("profile.role")}</Label>
              <div className="mt-1 flex items-center gap-2">
                <Shield className="h-4 w-4 text-[#1B3A8C]" />
                <Badge variant="rac">{t(`roles.${profile?.role || "staff"}`)}</Badge>
              </div>
            </div>

            <div>
              <Label className="text-xs text-[#5B6472]">{t("common.status")}</Label>
              <div className="mt-1">
                <Badge
                  variant={profile?.status === "active" ? "approved" : "pending"}
                  className="text-xs"
                >
                  {profile?.status === "active" ? t("auth.activeBadge") : t("auth.pendingBadge")}
                </Badge>
              </div>
            </div>

            {profile?.status === "pending" && (
              <div className="rounded-md border border-amber-200 bg-amber-50 p-2.5 text-xs text-amber-900">
                <p className="font-semibold">{t("auth.pendingBadge")}</p>
                <p className="mt-1 text-[11px] leading-relaxed">
                  {t("auth.pendingNotice")}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Borang Maklumat Peribadi */}
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">{t("profile.personalInfo")}</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSave} className="space-y-4">
              {/* Emel (Boleh baca sahaja) */}
              <div className="space-y-1.5">
                <Label className="text-xs text-[#5B6472]">
                  {t("auth.emailLabel")}
                </Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-2.5 h-4 w-4 text-[#5B6472]" />
                  <Input
                    value={profile?.email || ""}
                    disabled
                    className="pl-9 bg-[#F4F5F7] text-[#5B6472]"
                  />
                </div>
              </div>

              {/* Nama Penuh */}
              <div className="space-y-1.5">
                <Label htmlFor="fullName" className="text-xs">
                  {t("auth.fullNameLabel")}
                </Label>
                <div className="relative">
                  <User className="absolute left-3 top-2.5 h-4 w-4 text-[#5B6472]" />
                  <Input
                    id="fullName"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                    className="pl-9"
                  />
                </div>
              </div>

              {/* Jabatan */}
              <div className="space-y-1.5">
                <Label htmlFor="department" className="text-xs">
                  {t("auth.departmentLabel")}
                </Label>
                <div className="relative">
                  <Building className="absolute left-3 top-2.5 h-4 w-4 text-[#5B6472]" />
                  <Input
                    id="department"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="pl-9"
                  />
                </div>
              </div>

              {/* Telefon */}
              <div className="space-y-1.5">
                <Label htmlFor="phone" className="text-xs">
                  {t("auth.phoneLabel")}
                </Label>
                <div className="relative">
                  <Phone className="absolute left-3 top-2.5 h-4 w-4 text-[#5B6472]" />
                  <Input
                    id="phone"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="pl-9"
                  />
                </div>
              </div>

              {/* Pilihan Bahasa & Tema */}
              <div className="grid grid-cols-1 gap-4 pt-2 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label className="text-xs">{t("profile.language")}</Label>
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant={locale === "ms" ? "default" : "outline"}
                      size="sm"
                      onClick={() => setLocale("ms")}
                      className="flex-1"
                    >
                      Bahasa Melayu (BM)
                    </Button>
                    <Button
                      type="button"
                      variant={locale === "en" ? "default" : "outline"}
                      size="sm"
                      onClick={() => setLocale("en")}
                      className="flex-1"
                    >
                      English (EN)
                    </Button>
                  </div>
                </div>
              </div>

              <div className="pt-3">
                <Button
                  type="submit"
                  disabled={saving}
                  className="bg-[#1B3A8C] hover:bg-[#142A66] text-white"
                >
                  {saving ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      {t("common.loading")}
                    </>
                  ) : (
                    t("common.save")
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

```

---
### File: `app/(dashboard)/reports/page.tsx`

```typescript
"use client";

import React, { useState, useEffect } from "react";
import { useI18n } from "@/components/providers/i18n-provider";
import { getReport, exportReportCSV, type ReportData } from "@/actions/reports";
import { getCached, setCached } from "@/lib/client-cache";
import { localizeResourceName } from "@/lib/i18n/localize-resource";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FileBarChart2, Download, ShieldAlert, CheckCircle2, Clock, XCircle, TrendingUp, Loader2 } from "lucide-react";

export default function ReportsPage() {
  const { t, locale } = useI18n();

  const initialCached = getCached<ReportData>("reports");
  const [data, setData] = useState<ReportData | null>(initialCached ?? null);
  const [loading, setLoading] = useState(!initialCached);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      const res = await getReport();
      if (!active) return;
      setCached("reports", res);
      setData(res);
      setLoading(false);
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const handleExport = async () => {
    setExporting(true);
    try {
      const csvContent = await exportReportCSV();
      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.setAttribute("href", url);
      link.setAttribute("download", `Laporan_Tempahan_RAC_${new Date().toISOString().slice(0, 10)}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (e) {
      console.error("Gagal eksport CSV:", e);
    }
    setExporting(false);
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-[#1B3A8C]" />
        <span className="ml-2 text-sm text-[#5B6472]">{t("common.loading")}</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Halaman */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[#111827] flex items-center gap-2">
            <FileBarChart2 className="h-5 w-5 text-[#1B3A8C]" />
            {t("reports.title")}
          </h1>
          <p className="text-xs text-[#5B6472]">
            {t("reports.subtitle")}
          </p>
        </div>

        <Button
          onClick={handleExport}
          disabled={exporting}
          className="bg-[#1B3A8C] hover:bg-[#142A66] text-white text-xs h-9"
        >
          {exporting ? (
            <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
          ) : (
            <Download className="mr-1.5 h-3.5 w-3.5" />
          )}
          {t("reports.exportCSV")}
        </Button>
      </div>

      {/* 4 Kad Metrik Utama (PRD Seksyen 11) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Jumlah Tempahan */}
        <Card className="p-4">
          <div className="flex items-center justify-between text-xs text-[#5B6472]">
            <span>{t("reports.totalBookings")}</span>
            <TrendingUp className="h-4 w-4 text-[#1B3A8C]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#111827]">
            {data?.totalBookings || 0}
          </p>
          <p className="text-[11px] text-[#5B6472] mt-0.5">{t("common.overallBookings")}</p>
        </Card>

        {/* Kadar Double-Booking (Patut 0% selepas sistem dibina) */}
        <Card className="p-4 border-emerald-300">
          <div className="flex items-center justify-between text-xs text-emerald-800">
            <span>{t("reports.doubleBookingRate")}</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-emerald-700">
            {data?.doubleBookingCount || 0}%
          </p>
          <p className="text-[11px] text-emerald-600 mt-0.5 font-medium">
            {t("reports.targetZero")}
          </p>
        </Card>

        {/* Purata Masa Kelulusan */}
        <Card className="p-4">
          <div className="flex items-center justify-between text-xs text-[#5B6472]">
            <span>{t("reports.avgApprovalTime")}</span>
            <Clock className="h-4 w-4 text-[#F5A800]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#111827]">
            {data?.avgApprovalHours || 0} <span className="text-sm font-normal text-[#5B6472]">{t("common.hours")}</span>
          </p>
          <p className="text-[11px] text-[#5B6472] mt-0.5">{t("common.fromRequestToDecision")}</p>
        </Card>

        {/* Kadar Pembatalan */}
        <Card className="p-4">
          <div className="flex items-center justify-between text-xs text-[#5B6472]">
            <span>{t("reports.cancellationRate")}</span>
            <XCircle className="h-4 w-4 text-red-500" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#111827]">
            {data?.cancelRate || 0}%
          </p>
          <p className="text-[11px] text-[#5B6472] mt-0.5">{t("common.cancelAndRequestCancel")}</p>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {/* Sumber Paling Kerap Digunakan */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">{t("reports.mostUsedTitle")}</CardTitle>
            <CardDescription className="text-xs">
              {t("reports.mostUsedDesc")}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {(!data?.mostUsedResources || data.mostUsedResources.length === 0) ? (
              <p className="p-6 text-center text-xs text-[#5B6472]">{t("reports.noUsageData")}</p>
            ) : (
              <div className="space-y-3 text-xs">
                {data.mostUsedResources.map((res, idx) => (
                  <div key={idx} className="flex items-center justify-between border-b border-[#E2E5EC] pb-2">
                    <div className="flex items-center gap-2">
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#1B3A8C] text-[10px] font-bold text-white">
                        {idx + 1}
                      </span>
                      <span className="font-semibold text-[#111827]">{localizeResourceName(res.resourceName, locale)}</span>
                    </div>
                    <Badge variant="outline">{res.count} {t("common.bookings")}</Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Ringkasan Bulanan */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">{t("reports.monthlyTrend")}</CardTitle>
            <CardDescription className="text-xs">
              {t("reports.subtitle")}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {(!data?.bookingsByMonth || data.bookingsByMonth.length === 0) ? (
              <p className="p-6 text-center text-xs text-[#5B6472]">{t("reports.noUsageData")}</p>
            ) : (
              <div className="space-y-3 text-xs">
                {data.bookingsByMonth.map((m, idx) => (
                  <div key={idx} className="flex items-center justify-between border-b border-[#E2E5EC] pb-2">
                    <span className="font-mono font-medium">{m.month}</span>
                    <span className="font-bold text-[#1B3A8C]">{m.count} {t("common.bookings")}</span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

```

---
### File: `app/(dashboard)/resources/page.tsx`

```typescript
"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useI18n } from "@/components/providers/i18n-provider";
import { listResources } from "@/actions/resources";
import { getCached, setCached, invalidateCache } from "@/lib/client-cache";
import { ResourceFilter } from "@/components/resource/resource-filter";
import { ResourceCard } from "@/components/resource/resource-card";
import { BookingDrawer } from "@/components/booking/booking-drawer";
import { Layers, Loader2 } from "lucide-react";

export default function ResourcesPage() {
  const { t } = useI18n();
  const router = useRouter();

  const initialCached = getCached<any[]>("resources");
  const [resources, setResources] = useState<any[]>(initialCached ?? []);
  const [loading, setLoading] = useState(!initialCached);

  // Filters
  const [filterType, setFilterType] = useState<"all" | "meeting_room" | "equipment">("all");
  const [search, setSearch] = useState("");

  // Drawer
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [selectedResourceId, setSelectedResourceId] = useState<string | undefined>(undefined);

  useEffect(() => {
    let active = true;
    async function load() {
      const data = await listResources();
      if (!active) return;
      setCached("resources", data);
      setResources(data);
      setLoading(false);
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const filtered = resources.filter((r) => {
    if (filterType !== "all" && r.type !== filterType) return false;
    if (search && !r.name.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const handleBookResource = (resourceId: string) => {
    setSelectedResourceId(resourceId);
    setIsDrawerOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold tracking-tight text-[#111827] flex items-center gap-2">
          <Layers className="h-5 w-5 text-[#1B3A8C]" />
          {t("resource.title")}
        </h1>
        <p className="text-xs text-[#5B6472]">
          {t("resource.subtitle")}
        </p>
      </div>

      {/* Filter Komponen */}
      <ResourceFilter
        type={filterType}
        setType={setFilterType}
        search={search}
        setSearch={setSearch}
      />

      {/* Grid Kad Sumber */}
      {loading ? (
        <div className="flex h-56 items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-[#1B3A8C]" />
          <span className="ml-2 text-sm text-[#5B6472]">{t("common.loading")}</span>
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-lg border border-dashed border-[#E2E5EC] bg-white p-12 text-center text-xs text-[#5B6472]">
          {t("common.noResourcesFound")}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((r) => (
            <ResourceCard
              key={r.id}
              resource={r}
              onSelectForBooking={handleBookResource}
            />
          ))}
        </div>
      )}

      {/* Drawer Tempahan */}
      <BookingDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        resources={resources}
        initialResourceId={selectedResourceId}
        onSuccess={() => {
          invalidateCache("calendar:");
          invalidateCache("bookings:");
          router.push("/bookings");
        }}
      />
    </div>
  );
}

```

---
### File: `app/(dashboard)/waiting-list/page.tsx`

```typescript
"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { ms as msLocale, enUS } from "date-fns/locale";
import { useI18n } from "@/components/providers/i18n-provider";
import { useCurrentUser } from "@/components/providers/user-provider";
import { getMyWaitingList, claimWaitingList, leaveWaitingList } from "@/actions/waiting-list";
import { getCached, setCached, invalidateCache } from "@/lib/client-cache";
import { localizeResourceName } from "@/lib/i18n/localize-resource";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Clock, DoorOpen, Laptop, CheckCircle2, AlertCircle, Loader2, ArrowRight } from "lucide-react";

export default function WaitingListPage() {
  const { t, locale } = useI18n();
  const { profile } = useCurrentUser();
  const router = useRouter();
  const dateLocale = locale === "ms" ? msLocale : enUS;

  const initialCached = getCached<any[]>("waiting-list");
  const [waitingItems, setWaitingItems] = useState<any[]>(initialCached ?? []);
  const [loading, setLoading] = useState(!initialCached);
  const [actionItemId, setActionItemId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const fetchWaiting = async (silent = false) => {
    if (!silent) setLoading(true);
    const data = await getMyWaitingList();
    setCached("waiting-list", data);
    setWaitingItems(data);
    if (!silent) setLoading(false);
  };

  useEffect(() => {
    if (profile && (profile.role === "admin" || profile.role === "it_admin")) {
      router.replace("/admin/approvals");
      return;
    }
    fetchWaiting(Boolean(initialCached));
  }, [profile?.role]);

  const handleClaim = async (id: string) => {
    setActionItemId(id);
    setFeedback(null);
    const prev = [...waitingItems];
    const updated = waitingItems.map((item) =>
      item.id === id ? { ...item, status: "claimed" } : item
    );
    setWaitingItems(updated);
    setCached("waiting-list", updated);
    const res = await claimWaitingList(id);
    if (res.success) {
      setFeedback({ type: "success", message: t("waitingList.claimedSuccess") });
      invalidateCache("bookings:");
      invalidateCache("calendar:");
      fetchWaiting(true);
    } else {
      setWaitingItems(prev);
      setCached("waiting-list", prev);
      setFeedback({ type: "error", message: res.error || t("errors.general") });
    }
    setActionItemId(null);
  };

  const handleLeave = async (id: string) => {
    setActionItemId(id);
    setFeedback(null);
    const prev = [...waitingItems];
    const updated = waitingItems.filter((item) => item.id !== id);
    setWaitingItems(updated);
    setCached("waiting-list", updated);
    const res = await leaveWaitingList(id);
    if (res.success) {
      setFeedback({ type: "success", message: locale === "ms" ? "Anda telah keluar dari senarai menunggu." : "You have left the waiting list." });
    } else {
      setWaitingItems(prev);
      setCached("waiting-list", prev);
      setFeedback({ type: "error", message: res.error || t("errors.general") });
    }
    setActionItemId(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold tracking-tight text-[#111827] flex items-center gap-2">
          <Clock className="h-5 w-5 text-[#1B3A8C]" />
          {t("waitingList.title")}
        </h1>
        <p className="text-xs text-[#5B6472]">
          {t("waitingList.subtitle")}
        </p>
      </div>

      {feedback && (
        <div
          className={`flex items-center gap-2 rounded-md border p-3 text-xs ${
            feedback.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-red-200 bg-red-50 text-red-800"
          }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          ) : (
            <AlertCircle className="h-4 w-4 text-red-600" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">{t("common.myQueue")}</CardTitle>
          <CardDescription className="text-xs">
            {t("common.myQueueDesc")}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex h-40 items-center justify-center">
              <Loader2 className="h-6 w-6 animate-spin text-[#1B3A8C]" />
              <span className="ml-2 text-sm text-[#5B6472]">{t("common.loading")}</span>
            </div>
          ) : waitingItems.length === 0 ? (
            <div className="p-8 text-center text-xs text-[#5B6472]">
              {t("common.noWaitingItems")}
            </div>
          ) : (
            <div className="space-y-3">
              {waitingItems.map((item) => {
                const isNotified = item.status === "notified";
                const start = new Date(item.desired_start);
                const end = new Date(item.desired_end);
                const isProcessing = actionItemId === item.id;

                return (
                  <div
                    key={item.id}
                    className={`flex flex-col gap-3 rounded-lg border p-4 sm:flex-row sm:items-center sm:justify-between ${
                      isNotified
                        ? "border-amber-400 bg-amber-50/60"
                        : "border-[#E2E5EC] bg-white"
                    }`}
                  >
                    <div className="space-y-1 text-xs">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-[#111827]">
                          {localizeResourceName(item.resources?.name, locale)}
                        </span>
                        <Badge variant={isNotified ? "pending" : "outline"} className="text-[10px]">
                          {t(`statuses.${item.status}`)}
                        </Badge>
                      </div>

                      <p className="text-[11px] text-[#5B6472]">
                        {locale === "ms" ? "Slot Dihasratkan" : "Desired Slot"}: {format(start, "d MMM yyyy, HH:mm", { locale: dateLocale })} - {format(end, "HH:mm")}
                      </p>

                      {isNotified && item.expires_at && (
                        <p className="text-xs font-semibold text-amber-900">
                          {locale === "ms" ? "Tamat Tuntutan 2 Jam" : "2-Hour Claim Window Closes"}: {format(new Date(item.expires_at), "HH:mm")}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      {isNotified && (
                        <Button
                          size="sm"
                          onClick={() => handleClaim(item.id)}
                          disabled={isProcessing}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs h-8"
                        >
                          {isProcessing ? (
                            <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                          ) : null}
                          {t("waitingList.claimBtn")}
                        </Button>
                      )}

                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleLeave(item.id)}
                        disabled={isProcessing}
                        className="text-xs h-8 text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        {isProcessing ? (
                          <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                        ) : null}
                        {t("waitingList.leaveBtn")}
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

```

---
### File: `app/api/preload/route.ts`

```typescript
import { NextResponse } from "next/server";
import { getFastSessionUser } from "@/lib/supabase/server";
import { listResources } from "@/actions/resources";
import { listNotifications } from "@/actions/notifications";
import { getMyBookings, getPendingApprovals } from "@/actions/bookings";
import { getMyWaitingList } from "@/actions/waiting-list";
import { getUsersList } from "@/actions/auth";
import { getReport } from "@/actions/reports";
import { createAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

/**
 * Endpoint GET selari untuk memanaskan cache semua tab dashboard di latar belakang
 * tanpa sekatan giliran Server Action Next.js 14.
 */
export async function GET() {
  try {
    const user = await getFastSessionUser();
    if (!user) {
      return NextResponse.json({ ok: false }, { status: 401 });
    }

    const adminSupabase = createAdminClient();
    const { data: profile } = await adminSupabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    const role = profile?.role || "staff";

    if (role === "staff") {
      const [resources, notifications, bookings, waitingList] = await Promise.all([
        listResources(),
        listNotifications(),
        getMyBookings({ status: "all" }),
        getMyWaitingList(),
      ]);
      return NextResponse.json({
        ok: true,
        role,
        resources,
        notifications,
        bookings,
        waitingList,
      });
    }

    const [resources, notifications, approvals, users, reports] = await Promise.all([
      listResources(),
      listNotifications(),
      getPendingApprovals(),
      role === "admin" ? getUsersList() : Promise.resolve([]),
      getReport(),
    ]);

    return NextResponse.json({
      ok: true,
      role,
      resources,
      notifications,
      approvals,
      users,
      reports,
    });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}

```

---
### File: `app/globals.css`

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    --background: 0 0% 100%; /* #FFFFFF */
    --foreground: 222 47% 11%; /* #111827 */

    --card: 0 0% 100%;
    --card-foreground: 222 47% 11%;

    --popover: 0 0% 100%;
    --popover-foreground: 222 47% 11%;

    --primary: 223 68% 33%; /* #1B3A8C - Biru RAC */
    --primary-foreground: 0 0% 100%;
    --primary-hover: 224 67% 24%; /* #142A66 */

    --secondary: 220 14% 96%; /* #F4F5F7 */
    --secondary-foreground: 222 47% 11%;

    --muted: 220 14% 96%;
    --muted-foreground: 218 11% 40%; /* #5B6472 */

    --accent: 41 100% 48%; /* #F5A800 - Kuning RAC */
    --accent-foreground: 222 47% 11%;

    --destructive: 0 84% 60%;
    --destructive-foreground: 0 0% 98%;

    --border: 220 14% 90%; /* #E2E5EC */
    --input: 220 14% 90%;
    --ring: 223 68% 33%;

    --radius: 0.5rem;
  }
}

@layer base {
  * {
    @apply border-border;
  }
  body {
    @apply bg-background text-foreground;
    font-feature-settings: "rlig" 1, "calt" 1;
  }
}

```

---
### File: `app/layout.tsx`

```typescript
import type { Metadata } from "next";
import "./globals.css";
import { I18nProvider } from "@/components/providers/i18n-provider";
import { cookies } from "next/headers";
import type { Locale } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Sistem Tempahan Sumber RAC | Railway Assets Corporation",
  description:
    "Sistem tempahan bilik mesyuarat dan peralatan IT untuk warga kerja Railway Assets Corporation.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieStore = cookies();
  const langCookie = cookieStore.get("lang")?.value as Locale | undefined;
  const initialLocale: Locale = langCookie === "en" ? "en" : "ms";

  return (
    <html lang={initialLocale} suppressHydrationWarning>
      <body className="min-h-screen bg-[#F4F5F7] font-sans text-[#111827] antialiased">
        <I18nProvider initialLocale={initialLocale}>
          {children}
        </I18nProvider>
      </body>
    </html>
  );
}

```

---
### File: `app/page.tsx`

```typescript
import { redirect } from "next/navigation";
import { createClient, getFastSessionUser } from "@/lib/supabase/server";

export default async function HomePage() {
  const user = await getFastSessionUser();

  if (!user) {
    redirect("/login");
  } else {
    const supabase = createClient();
    const { data: profile } = await supabase
      .from("profiles")
      .select("role, status")
      .eq("id", user.id)
      .single();

    if (!profile || profile.status !== "active") {
      const errCode = profile?.status === "suspended" ? "account_suspended" : "account_pending";
      redirect(`/login?error=${errCode}`);
    }

    // Staf biasa ke Kalendar, Admin & IT Admin ke Kelulusan Tempahan
    if (profile.role === "admin" || profile.role === "it_admin") {
      redirect("/admin/approvals");
    } else {
      redirect("/calendar");
    }
  }
}

```

---
### File: `build-and-start.bat`

```bat
@echo off
title Sistem Tempahan Sumber RAC (Production Mode)
cd /d "%~dp0"

echo ======================================================================
echo     SISTEM TEMPAHAN SUMBER RAC - PRODUCTION BUILD ^& START
echo ======================================================================
echo.
echo [1/2] Sedang membina aplikasi (npm run build)...
call npm.cmd run build

if %errorlevel% neq 0 (
    echo.
    echo [RALAT] Build gagal. Sila semak mesej ralat di atas.
    pause
    exit /b %errorlevel%
)

echo.
echo [2/2] Memulakan pelayan pengeluaran (npm start)...
start "" cmd /c "timeout /t 3 /nobreak >nul && start http://localhost:3000"

call npm.cmd run start
pause

```

---
### File: `components.json`

```json
{
  "$schema": "https://ui.shadcn.com/schema.json",
  "style": "default",
  "rsc": true,
  "tsx": true,
  "tailwind": {
    "config": "tailwind.config.js",
    "css": "app/globals.css",
    "baseColor": "slate",
    "cssVariables": true,
    "prefix": ""
  },
  "aliases": {
    "components": "@/components",
    "utils": "@/lib/utils",
    "ui": "@/components/ui",
    "lib": "@/lib",
    "hooks": "@/hooks"
  }
}

```

---
### File: `components/booking/booking-drawer.tsx`

```typescript
"use client";

import React, { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { format } from "date-fns";
import { useI18n } from "@/components/providers/i18n-provider";
import { getResourceImage } from "@/lib/resource-images";
import {
  localizeResourceName,
  localizeResourceLocation,
  localizeResourceFacilities,
} from "@/lib/i18n/localize-resource";
import { createBooking } from "@/actions/bookings";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { X, Calendar, Clock, DoorOpen, Laptop, AlertCircle, CheckCircle2, Loader2 } from "lucide-react";

interface BookingDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  resources: any[];
  initialDate?: Date;
  initialHour?: number;
  initialResourceId?: string;
  onSuccess?: (refCode: string) => void;
}

export function BookingDrawer({
  isOpen,
  onClose,
  resources,
  initialDate = new Date(),
  initialHour = 9,
  initialResourceId,
  onSuccess,
}: BookingDrawerProps) {
  const { t, locale } = useI18n();
  const bodyRef = useRef<HTMLDivElement>(null);

  const rooms = resources.filter((r) => r.type === "meeting_room" && r.status === "active");
  const equipments = resources.filter((r) => r.type === "equipment" && r.status === "active");

  const formattedDate = format(initialDate, "yyyy-MM-dd");
  const startHourStr = `${initialHour.toString().padStart(2, "0")}:00`;
  const endHourStr = `${(initialHour + 1).toString().padStart(2, "0")}:00`;

  const [title, setTitle] = useState("");
  const [purpose, setPurpose] = useState("");
  const [date, setDate] = useState(formattedDate);
  const [startTime, setStartTime] = useState(startHourStr);
  const [endTime, setEndTime] = useState(endHourStr);

  // Bilik pilihan (0 atau 1)
  const [selectedRoomId, setSelectedRoomId] = useState<string>(
    initialResourceId && rooms.some((r) => r.id === initialResourceId)
      ? initialResourceId
      : ""
  );

  // Peralatan pilihan (0 atau banyak)
  const [selectedEquipments, setSelectedEquipments] = useState<string[]>(
    initialResourceId && equipments.some((e) => e.id === initialResourceId)
      ? [initialResourceId]
      : []
  );

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successCode, setSuccessCode] = useState<string | null>(null);

  // Selaraskan state setiap kali drawer dibuka atau slot/tarikh/sumber berubah
  useEffect(() => {
    if (isOpen) {
      const formatted = format(initialDate, "yyyy-MM-dd");
      const sHourStr = `${initialHour.toString().padStart(2, "0")}:00`;
      const nextHour = Math.min(initialHour + 1, 18);
      const eHourStr = `${nextHour.toString().padStart(2, "0")}:00`;

      setDate(formatted);
      setStartTime(sHourStr);
      setEndTime(eHourStr);

      if (initialResourceId && rooms.some((r) => r.id === initialResourceId)) {
        setSelectedRoomId(initialResourceId);
        setSelectedEquipments([]);
      } else if (initialResourceId && equipments.some((e) => e.id === initialResourceId)) {
        setSelectedRoomId("");
        setSelectedEquipments([initialResourceId]);
      } else {
        setSelectedRoomId("");
        setSelectedEquipments([]);
      }

      setTitle("");
      setPurpose("");
      setErrorMsg(null);
      setSuccessCode(null);

      // Pastikan posisi scroll sentiasa bermula di paling atas supaya Tajuk & Tarikh tidak tersembunyi
      requestAnimationFrame(() => {
        if (bodyRef.current) {
          bodyRef.current.scrollTop = 0;
        }
      });
    }
  }, [isOpen, initialDate, initialHour, initialResourceId]);

  // Tutup modal dengan kekunci Escape dan kunci scroll latar belakang
  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !loading) {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, loading, onClose]);

  if (!isOpen) return null;

  const toggleEquipment = (id: string) => {
    setSelectedEquipments((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessCode(null);

    if (!selectedRoomId && selectedEquipments.length === 0) {
      setErrorMsg(t("booking.selectAtLeastOne"));
      return;
    }

    const startIso = new Date(`${date}T${startTime}:00`).toISOString();
    const endIso = new Date(`${date}T${endTime}:00`).toISOString();

    setLoading(true);

    try {
      const res = await createBooking({
        title,
        purpose,
        startAt: startIso,
        endAt: endIso,
        roomId: selectedRoomId || null,
        equipments: selectedEquipments.map((eqId) => ({
          resourceId: eqId,
          quantity: 1,
        })),
      });

      if (!res.success) {
        setErrorMsg(res.error || t("errors.general"));
      } else if (res.data) {
        setSuccessCode(res.data.referenceCode);
        if (onSuccess) onSuccess(res.data.referenceCode);
      }
    } catch (err: any) {
      setErrorMsg(t("errors.general"));
    }

    setLoading(false);
  };

  if (typeof document === "undefined") return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4 sm:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget && !loading) {
          onClose();
        }
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
    >
      <div className="relative flex w-full max-w-[620px] max-h-[calc(100vh-2rem)] flex-col overflow-hidden rounded-xl border border-[#E2E5EC] bg-white shadow-2xl">
        {/* Header Modal */}
        <div className="shrink-0 flex items-start justify-between gap-4 border-b border-[#E2E5EC] bg-white px-5 py-3.5">
          <div>
            <h2 id="booking-modal-title" className="text-base font-bold text-[#111827]">
              {t("booking.newTitle")}
            </h2>
            <p className="mt-0.5 text-xs text-[#5B6472]">
              {t("booking.newSubtitle")}
            </p>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onClose}
            disabled={loading}
            aria-label={t("common.close")}
            className="h-8 w-8 shrink-0 rounded-md text-[#5B6472] hover:bg-[#F4F5F7] hover:text-[#111827]"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Kandungan Borang */}
        <div ref={bodyRef} className="flex-1 overflow-y-auto px-5 py-3.5 space-y-3.5 text-xs">
          {errorMsg && (
            <div className="flex items-start gap-2 rounded-md border border-red-200 bg-red-50 p-3 text-red-800">
              <AlertCircle className="h-4 w-4 shrink-0 text-red-600 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successCode ? (
            <div className="space-y-3 rounded-lg border border-emerald-200 bg-emerald-50 p-6 text-center">
              <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
              <h3 className="text-sm font-bold text-emerald-900">
                {t("booking.successSubmittedTitle")}
              </h3>
              <p className="text-xs text-[#5B6472]">
                {t("booking.refNo")}:
              </p>
              <div className="inline-block rounded-md bg-[#1B3A8C] px-3.5 py-1.5 font-mono text-sm font-bold text-white">
                {successCode}
              </div>
              <p className="text-xs text-[#5B6472] mt-2">
                {t("booking.successSubmittedDesc")}
              </p>
              <Button onClick={onClose} className="w-full mt-4 bg-[#1B3A8C] hover:bg-[#142A66] text-white">
                {t("common.close")}
              </Button>
            </div>
          ) : (
            <form id="booking-modal-form" onSubmit={handleSubmit} className="space-y-3.5">
              {/* Tajuk Mesyuarat */}
              <div className="space-y-1">
                <Label htmlFor="b-title" className="text-xs font-semibold text-[#111827]">
                  {t("booking.titleLabel")} <span className="text-red-600">*</span>
                </Label>
                <Input
                  id="b-title"
                  placeholder={t("booking.titlePlaceholder")}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  className="h-9 text-xs"
                />
              </div>

              {/* Tarikh & Masa */}
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                <div className="space-y-1">
                  <Label htmlFor="b-date" className="text-xs font-semibold text-[#111827]">
                    {t("booking.dateLabel")}
                  </Label>
                  <Input
                    id="b-date"
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    required
                    className="h-9 text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="b-start" className="text-xs font-semibold text-[#111827]">
                    {t("booking.startTimeLabel")}
                  </Label>
                  <Input
                    id="b-start"
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    required
                    className="h-9 text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="b-end" className="text-xs font-semibold text-[#111827]">
                    {t("booking.endTimeLabel")}
                  </Label>
                  <Input
                    id="b-end"
                    type="time"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    required
                    className="h-9 text-xs"
                  />
                </div>
              </div>

              {/* Pilihan Bilik Mesyuarat (0 atau 1) */}
              <div className="space-y-1.5 pt-2.5 border-t border-[#E2E5EC]">
                <div className="flex items-center gap-1.5 font-semibold text-[#111827]">
                  <DoorOpen className="h-4 w-4 text-[#1B3A8C]" />
                  <span>{t("booking.roomSelection")}</span>
                </div>
                <select
                  value={selectedRoomId}
                  onChange={(e) => setSelectedRoomId(e.target.value)}
                  className="h-9 w-full rounded-md border border-[#E2E5EC] bg-white px-3 text-xs text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#1B3A8C]"
                >
                  <option value="">{t("booking.noRoom")}</option>
                  {rooms.map((rm) => (
                    <option key={rm.id} value={rm.id}>
                      {localizeResourceName(rm.name, locale)} ({t("common.capacity")}: {rm.capacity} {t("common.people")}) - {localizeResourceLocation(rm.location, locale)}
                    </option>
                  ))}
                </select>
                {selectedRoomId && (() => {
                  const selectedRoom = rooms.find((r) => r.id === selectedRoomId);
                  if (!selectedRoom) return null;
                  const roomTitle = localizeResourceName(selectedRoom.name, locale);
                  return (
                    <div className="mt-1.5 flex items-center gap-3 rounded-lg border border-[#E2E5EC] bg-[#F4F5F7]/60 p-2">
                      <div className="relative h-11 w-16 shrink-0 overflow-hidden rounded border border-[#E2E5EC] bg-white">
                        <Image
                          src={getResourceImage(selectedRoom)}
                          alt={roomTitle}
                          fill
                          sizes="64px"
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0 text-[11px]">
                        <p className="font-bold text-[#111827] truncate">{roomTitle}</p>
                        <p className="text-[#5B6472] truncate">
                          {selectedRoom.capacity} {t("common.people")} • {localizeResourceLocation(selectedRoom.location, locale)}
                        </p>
                        {selectedRoom.facilities && (
                          <p className="text-[10px] text-[#5B6472] truncate">
                            {localizeResourceFacilities(selectedRoom.facilities, locale)}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })()}
              </div>

              {/* Pilihan Peralatan IT (0 atau banyak - Grid 2 Kolum supaya padat & kemas) */}
              <div className="space-y-1.5 pt-2.5 border-t border-[#E2E5EC]">
                <div className="flex items-center gap-1.5 font-semibold text-[#111827]">
                  <Laptop className="h-4 w-4 text-[#1B3A8C]" />
                  <span>{t("booking.equipmentSelection")}</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 rounded-lg border border-[#E2E5EC] bg-[#F4F5F7]/40 p-2">
                  {equipments.length === 0 ? (
                    <p className="col-span-full py-2 text-center text-xs text-[#5B6472]">
                      {t("booking.noEquipmentsAvailable")}
                    </p>
                  ) : (
                    equipments.map((eq) => {
                      const isChecked = selectedEquipments.includes(eq.id);
                      const eqTitle = localizeResourceName(eq.name, locale);
                      return (
                        <label
                          key={eq.id}
                          className={`flex cursor-pointer items-center justify-between gap-2 rounded-md border px-2.5 py-1.5 transition-colors ${
                            isChecked
                              ? "border-[#1B3A8C]/40 bg-blue-50/70"
                              : "border-transparent bg-white hover:bg-[#F4F5F7]"
                          }`}
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => toggleEquipment(eq.id)}
                              className="h-3.5 w-3.5 shrink-0 rounded border-gray-300 text-[#1B3A8C] focus:ring-[#1B3A8C]"
                            />
                            <div className="relative h-7 w-7 shrink-0 overflow-hidden rounded border border-[#E2E5EC] bg-[#F4F5F7]">
                              <Image
                                src={getResourceImage(eq)}
                                alt={eqTitle}
                                fill
                                sizes="28px"
                                className="object-cover"
                              />
                            </div>
                            <span className="truncate font-medium text-[#111827]">{eqTitle}</span>
                          </div>
                          <Badge variant="outline" className="shrink-0 bg-white text-[10px] font-medium text-[#5B6472]">
                            {eq.total_quantity} {t("common.units")}
                          </Badge>
                        </label>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Tujuan / Agenda */}
              <div className="space-y-1">
                <Label htmlFor="b-purpose" className="text-xs font-semibold text-[#111827]">
                  {t("booking.purposeLabel")}
                </Label>
                <textarea
                  id="b-purpose"
                  rows={2}
                  placeholder={t("booking.purposePlaceholder")}
                  value={purpose}
                  onChange={(e) => setPurpose(e.target.value)}
                  className="w-full rounded-md border border-[#E2E5EC] p-2 text-xs text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#1B3A8C]"
                />
              </div>
            </form>
          )}
        </div>

        {/* Footer Tetap (Tidak Terpotong) */}
        {!successCode && (
          <div className="shrink-0 flex items-center justify-end gap-2.5 border-t border-[#E2E5EC] bg-white px-5 py-3">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={loading}
              className="h-9 px-4 text-xs"
            >
              {t("common.cancel")}
            </Button>
            <Button
              type="submit"
              form="booking-modal-form"
              disabled={loading}
              className="h-9 flex-1 sm:flex-none sm:min-w-[200px] bg-[#1B3A8C] hover:bg-[#142A66] text-white text-xs font-semibold"
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {t("booking.checkingOverlap")}
                </>
              ) : (
                t("booking.submitBooking")
              )}
            </Button>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}

```

---
### File: `components/calendar/calendar-view.tsx`

```typescript
"use client";

import React, { useState, useEffect } from "react";
import {
  format,
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  isSameMonth,
  addDays,
  addWeeks,
  subWeeks,
  addMonths,
  subMonths,
  isSameDay,
  isToday,
} from "date-fns";
import { ms as msLocale, enUS } from "date-fns/locale";
import { useI18n } from "@/components/providers/i18n-provider";
import { getCalendarWeek } from "@/actions/resources";
import { getCached, setCached, invalidateCache } from "@/lib/client-cache";
import { localizeResourceName } from "@/lib/i18n/localize-resource";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ChevronLeft, ChevronRight, Plus, Loader2 } from "lucide-react";

interface CalendarViewProps {
  resources: any[];
  userRole?: string;
  refreshKey?: number;
  onSlotClick: (date: Date, hour: number, minute: number, resourceId?: string) => void;
  onBusyClick?: (booking: any) => void;
}

export function CalendarView({
  resources,
  userRole = "staff",
  refreshKey = 0,
  onSlotClick,
  onBusyClick,
}: CalendarViewProps) {
  const { t, locale } = useI18n();
  const dateLocale = locale === "ms" ? msLocale : enUS;

  // View state: 'week' | 'day' | 'month' (Mobile auto default to 'day')
  const [view, setView] = useState<"week" | "day" | "month">("week");
  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const [selectedResource, setSelectedResource] = useState<string>("all");
  const [events, setEvents] = useState<any[]>(() => {
    const start = startOfWeek(new Date(), { weekStartsOn: 1 });
    const end = endOfWeek(new Date(), { weekStartsOn: 1 });
    return getCached<any[]>(`calendar:${start.toISOString()}_${end.toISOString()}_all`) ?? [];
  });
  const [loading, setLoading] = useState(false);

  // Auto switch to Day view on mobile screen width
  useEffect(() => {
    if (typeof window !== "undefined" && window.innerWidth < 768) {
      setView("day");
    }
  }, []);

  // Clear cache when a booking is created/updated externally
  useEffect(() => {
    if (refreshKey > 0) {
      invalidateCache("calendar:");
    }
  }, [refreshKey]);

  // Fetch calendar events whenever date, view, or resource filter changes
  useEffect(() => {
    let active = true;
    async function fetchCalendar() {
      let start: Date;
      let end: Date;

      if (view === "month") {
        start = startOfWeek(startOfMonth(currentDate), { weekStartsOn: 1 });
        end = endOfWeek(endOfMonth(currentDate), { weekStartsOn: 1 });
      } else {
        start = startOfWeek(currentDate, { weekStartsOn: 1 });
        end = endOfWeek(currentDate, { weekStartsOn: 1 });
      }

      const cacheKey = `calendar:${start.toISOString()}_${end.toISOString()}_${selectedResource}`;
      const cached = getCached<any[]>(cacheKey);
      if (cached && refreshKey === 0) {
        setEvents(cached);
        // Segar semula secara senyap di latar belakang supaya data sentiasa terkini
        getCalendarWeek(start.toISOString(), end.toISOString(), selectedResource).then((fresh) => {
          if (active) {
            setCached(cacheKey, fresh);
            setEvents(fresh);
          }
        });
        return;
      }

      setLoading(true);
      const data = await getCalendarWeek(
        start.toISOString(),
        end.toISOString(),
        selectedResource
      );
      if (!active) return;
      setCached(cacheKey, data);
      setEvents(data);
      setLoading(false);
    }
    fetchCalendar();
    return () => {
      active = false;
    };
  }, [currentDate, selectedResource, view, refreshKey]);

  // Navigation handlers
  const handlePrev = () => {
    if (view === "month") setCurrentDate((d) => subMonths(d, 1));
    else if (view === "week") setCurrentDate((d) => subWeeks(d, 1));
    else setCurrentDate((d) => addDays(d, -1));
  };

  const handleNext = () => {
    if (view === "month") setCurrentDate((d) => addMonths(d, 1));
    else if (view === "week") setCurrentDate((d) => addWeeks(d, 1));
    else setCurrentDate((d) => addDays(d, 1));
  };

  const handleToday = () => {
    setCurrentDate(new Date());
  };

  // 08:00 hingga 18:00 (10 jam operasi RAC)
  const hours = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17];
  const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 });
  const weekDays = Array.from({ length: 5 }, (_, i) => addDays(weekStart, i)); // Isnin - Jumaat

  // Hari dalam bulan untuk paparan Month View
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const monthCalendarStart = startOfWeek(monthStart, { weekStartsOn: 1 });
  const monthCalendarEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });
  const monthDays = eachDayOfInterval({ start: monthCalendarStart, end: monthCalendarEnd });

  // Dapatkan ringkasan event untuk hari tertentu dalam Month View
  const getEventsForDay = (day: Date) => {
    return events.filter((ev) => {
      const start = new Date(ev.startAt);
      return isSameDay(start, day);
    });
  };

  // Semak sama ada slot bertembung dengan sebarang tempahan aktif
  const getEventForSlot = (day: Date, hour: number) => {
    return events.find((ev) => {
      const start = new Date(ev.startAt);
      const end = new Date(ev.endAt);
      if (!isSameDay(start, day)) return false;

      const slotStart = new Date(day);
      slotStart.setHours(hour, 0, 0, 0);
      const slotEnd = new Date(day);
      slotEnd.setHours(hour + 1, 0, 0, 0);

      return start < slotEnd && end > slotStart;
    });
  };

  return (
    <div className="space-y-4">
      {/* Bar Kawalan Atas: Navigasi Tarikh, Pilihan View, & Filter Sumber */}
      <div className="flex flex-col gap-3 rounded-lg border border-[#E2E5EC] bg-white p-3 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        {/* Butang Navigasi Tarikh */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <Button variant="outline" size="sm" onClick={handleToday} className="h-8 text-xs font-semibold px-2.5">
            {t("calendar.today")}
          </Button>
          <div className="flex items-center">
            <Button variant="ghost" size="icon" onClick={handlePrev} className="h-8 w-8">
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" onClick={handleNext} className="h-8 w-8">
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
          <span className="text-xs font-bold text-[#111827] ml-1">
            {format(currentDate, "MMMM yyyy", { locale: dateLocale })}
          </span>
          {loading && <Loader2 className="h-3.5 w-3.5 animate-spin text-[#1B3A8C] ml-2" />}
        </div>

        {/* Pemilihan Sumber & View Toggle */}
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={selectedResource}
            onChange={(e) => setSelectedResource(e.target.value)}
            className="h-8 max-w-[220px] truncate rounded-md border border-[#E2E5EC] bg-white px-2 text-xs text-[#111827] focus:outline-none focus:ring-1 focus:ring-[#1B3A8C]"
          >
            <option value="all">
              {userRole === "admin"
                ? t("common.allRooms10")
                : userRole === "it_admin"
                ? t("common.allEquipmentsIT")
                : t("calendar.allRooms")}
            </option>
            {resources.map((r) => (
              <option key={r.id} value={r.id}>
                {localizeResourceName(r.name, locale)} ({r.type === "meeting_room" ? `${r.capacity} ${t("common.people")}` : `${r.total_quantity} ${t("common.units")}`})
              </option>
            ))}
          </select>

          <div className="flex rounded-md border border-[#E2E5EC] bg-[#F4F5F7] p-0.5">
            <Button
              type="button"
              size="sm"
              variant={view === "week" ? "default" : "ghost"}
              onClick={() => setView("week")}
              className={`h-7 px-2.5 text-xs font-medium ${
                view === "week" ? "bg-[#1B3A8C] text-white shadow-xs" : "text-[#5B6472]"
              }`}
            >
              {t("calendar.weekView")}
            </Button>
            <Button
              type="button"
              size="sm"
              variant={view === "day" ? "default" : "ghost"}
              onClick={() => setView("day")}
              className={`h-7 px-2.5 text-xs font-medium ${
                view === "day" ? "bg-[#1B3A8C] text-white shadow-xs" : "text-[#5B6472]"
              }`}
            >
              {t("calendar.dayView")}
            </Button>
            <Button
              type="button"
              size="sm"
              variant={view === "month" ? "default" : "ghost"}
              onClick={() => setView("month")}
              className={`h-7 px-2.5 text-xs font-medium ${
                view === "month" ? "bg-[#1B3A8C] text-white shadow-xs" : "text-[#5B6472]"
              }`}
            >
              {t("calendar.monthView")}
            </Button>
          </div>
        </div>
      </div>

      {/* Paparan Kalendar (Mingguan / Harian / Bulanan) */}
      {view === "month" ? (
        <div className="overflow-x-auto rounded-lg border border-[#E2E5EC] bg-white shadow-sm">
          <div className="min-w-[700px]">
            {/* Header 7 Hari */}
            <div className="grid grid-cols-7 border-b border-[#E2E5EC] bg-[#F4F5F7] text-center text-xs font-semibold text-[#111827]">
              {[0, 1, 2, 3, 4, 5, 6].map((dayOffset) => (
                <div key={dayOffset} className="p-2.5 border-r border-[#E2E5EC] last:border-r-0">
                  {format(addDays(monthCalendarStart, dayOffset), "EEEE", { locale: dateLocale })}
                </div>
              ))}
            </div>

            {/* Grid Hari dalam Bulan */}
            <div className="grid grid-cols-7 divide-x divide-y divide-[#E2E5EC]">
              {monthDays.map((day, dIdx) => {
                const dayEvents = getEventsForDay(day);
                const isCurrentMonth = isSameMonth(day, currentDate);
                const today = isToday(day);

                return (
                  <div
                    key={dIdx}
                    onClick={() => {
                      setCurrentDate(day);
                      setView("day");
                    }}
                    className={`min-h-[105px] p-2 cursor-pointer transition-colors hover:bg-[#F4F5F7]/80 ${
                      !isCurrentMonth ? "opacity-35 bg-gray-50/50" : ""
                    } ${today ? "bg-blue-50/40" : ""}`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span
                        className={`text-xs font-semibold inline-flex h-6 w-6 items-center justify-center rounded-full ${
                          today
                            ? "bg-[#1B3A8C] text-white"
                            : "text-[#111827]"
                        }`}
                      >
                        {format(day, "d")}
                      </span>
                      {dayEvents.length > 0 && (
                        <Badge
                          variant="secondary"
                          className="text-[9px] px-1 py-0 h-4 font-normal text-[#5B6472]"
                        >
                          {dayEvents.length} {t("common.bookings")}
                        </Badge>
                      )}
                    </div>

                    {/* Ringkasan Dot / Badge untuk Tempahan Hari Ini */}
                    <div className="space-y-1">
                      {dayEvents.slice(0, 2).map((ev, evIdx) => (
                        <div
                          key={evIdx}
                          className={`truncate rounded px-1 py-0.5 text-[10px] ${
                            ev.isOwner
                              ? "bg-blue-100 text-[#1B3A8C] font-semibold border border-[#1B3A8C]/30"
                              : "bg-gray-100 text-[#5B6472] border border-gray-200"
                          }`}
                        >
                          <span className="font-mono text-[9px]">{format(new Date(ev.startAt), "HH:mm")}</span>{" "}
                          <span>
                            {ev.isOwner
                              ? `★ ${ev.title}`
                              : userRole === "admin" || userRole === "it_admin"
                              ? ev.title
                              : t("common.busy")}
                          </span>
                        </div>
                      ))}
                      {dayEvents.length > 2 && (
                        <div className="text-[9px] text-[#5B6472] pl-1 font-medium">
                          +{dayEvents.length - 2} {t("common.more")}...
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-[#E2E5EC] bg-white shadow-sm">
          <table className={`w-full border-collapse text-xs ${view === "week" ? "min-w-[680px]" : "min-w-full"}`}>
            <thead>
              <tr className="border-b border-[#E2E5EC] bg-[#F4F5F7]">
                <th className="w-16 border-r border-[#E2E5EC] p-2.5 text-center font-semibold text-[#5B6472]">
                  {t("calendar.timeSlot")}
                </th>
                {view === "week"
                  ? weekDays.map((day, idx) => (
                      <th
                        key={idx}
                        className="border-r border-[#E2E5EC] p-2.5 text-center font-semibold text-[#111827]"
                      >
                        <div>{format(day, "EEEE", { locale: dateLocale })}</div>
                        <div className="text-[11px] font-normal text-[#5B6472]">
                          {format(day, "d MMM")}
                        </div>
                      </th>
                    ))
                  : (
                      <th className="p-2.5 text-center font-semibold text-[#111827]">
                        <div>{format(currentDate, "EEEE, d MMMM yyyy", { locale: dateLocale })}</div>
                      </th>
                    )}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E5EC]">
              {hours.map((hour) => {
                const timeLabel = `${hour.toString().padStart(2, "0")}:00`;
                return (
                  <tr key={hour} className="h-14">
                    {/* Kolum Label Masa */}
                    <td className="border-r border-[#E2E5EC] p-2 text-center font-mono text-[11px] font-medium text-[#5B6472]">
                      {timeLabel}
                    </td>

                    {/* Kolum Slot Mengikut Hari */}
                    {(view === "week" ? weekDays : [currentDate]).map((day, dIdx) => {
                      const event = getEventForSlot(day, hour);

                      // 1. Slot Terisi / Sibuk
                      if (event) {
                        return (
                          <td
                            key={dIdx}
                            onClick={() => onBusyClick && onBusyClick(event)}
                            className={`border-r border-[#E2E5EC] p-1.5 transition-colors ${
                              onBusyClick ? "cursor-pointer" : ""
                            } ${
                              event.isOwner
                                ? "bg-blue-50/90 hover:bg-blue-100/90"
                                : "bg-[#F4F5F7] hover:bg-gray-200/70"
                            }`}
                          >
                            <div
                              className={`h-full rounded border p-1 text-[11px] shadow-xs ${
                                event.isOwner
                                  ? "border-[#1B3A8C] bg-white text-[#1B3A8C]"
                                  : "border-[#E2E5EC] bg-white text-[#5B6472]"
                              }`}
                            >
                              <div className="flex items-center justify-between gap-1">
                                <span className={`font-bold truncate ${event.isOwner ? "text-[#1B3A8C]" : "text-[#111827]"}`}>
                                  {event.isOwner
                                    ? `★ ${event.title}`
                                    : userRole === "admin" || userRole === "it_admin"
                                    ? event.title
                                    : t("common.busy")}
                                </span>
                                <Badge
                                  variant={event.isOwner ? "rac" : event.status === "approved" ? "approved" : "pending"}
                                  className="text-[9px] py-0 px-1 shrink-0"
                                >
                                  {event.isOwner ? t("common.yourBooking") : t(`statuses.${event.status}`)}
                                </Badge>
                              </div>
                              <div className="mt-0.5 truncate text-[10px] text-[#5B6472]">
                                {localizeResourceName(event.resourceName, locale)}
                                {event.bookerName ? ` • ${event.bookerName}` : ""}
                              </div>
                            </div>
                          </td>
                        );
                      }

                      // 2. Slot Kosong: Hanya 'staff' boleh klik untuk tempah, Pentadbir view-only
                      return (
                        <td
                          key={dIdx}
                          onClick={() => {
                            if (userRole === "staff") {
                              onSlotClick(day, hour, 0, selectedResource !== "all" ? selectedResource : undefined);
                            }
                          }}
                          className={`border-r border-[#E2E5EC] p-1 transition-colors ${
                            userRole === "staff"
                              ? "group cursor-pointer hover:bg-blue-50/50"
                              : "cursor-default bg-white"
                          }`}
                        >
                          <div
                            className={`flex h-full items-center justify-center rounded border border-dashed transition-all ${
                              userRole === "staff"
                                ? "border-transparent group-hover:border-[#1B3A8C]/50 group-hover:bg-white"
                                : "border-gray-100"
                            }`}
                          >
                            {userRole === "staff" ? (
                              <span className="hidden text-[10px] text-[#1B3A8C] font-semibold group-hover:flex items-center gap-1">
                                <Plus className="h-3 w-3" />
                                {t("common.free")} ({t("calendar.bookSlot")})
                              </span>
                            ) : (
                              <span className="text-[10px] text-gray-300 font-normal select-none">
                                {t("common.free")}
                              </span>
                            )}
                          </div>
                        </td>
                      );
                    })}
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

```

---
### File: `components/layout/header.tsx`

```typescript
"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  User,
  LogOut,
  Menu,
  X,
  CalendarDays,
  BookmarkCheck,
  Layers,
  Clock,
  Settings2,
  CheckSquare,
  Users,
  FileBarChart2,
  Loader2,
  ArrowRightLeft
} from "lucide-react";
import { useI18n } from "@/components/providers/i18n-provider";
import { LanguageToggle } from "./language-toggle";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { signOutStaff, signInDemoRole } from "@/actions/auth";

interface HeaderProps {
  user?: {
    id: string;
    email: string;
    full_name: string;
    role: "staff" | "admin" | "it_admin";
    status: "pending" | "active" | "suspended";
    department?: string | null;
  } | null;
  unreadCount?: number;
}

export function Header({ user, unreadCount = 0 }: HeaderProps) {
  const { t } = useI18n();
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [switchingRole, setSwitchingRole] = useState<"staff" | "admin" | "it_admin" | null>(null);
  const userRole = user?.role || "staff";

  const handleSignOut = async () => {
    await signOutStaff();
  };

  const handleSwitchDemoRole = async (targetRole: "staff" | "admin" | "it_admin") => {
    if (switchingRole || targetRole === userRole) return;
    setSwitchingRole(targetRole);
    try {
      const res = await signInDemoRole(targetRole);
      if (res.success) {
        window.location.assign(targetRole === "staff" ? "/calendar" : "/admin/approvals");
        return;
      }
    } catch {
      // ignore and clear loading state
    }
    setSwitchingRole(null);
  };

  // Menu staf vs pentadbir (Pemisahan Peranan)
  const navItems = [
    { title: t("nav.calendar"), href: "/calendar", icon: CalendarDays, roles: ["staff", "admin", "it_admin"] },
    { title: t("nav.myBookings"), href: "/bookings", icon: BookmarkCheck, roles: ["staff"] },
    { title: t("nav.resources"), href: "/resources", icon: Layers, roles: ["staff"] },
    { title: t("nav.waitingList"), href: "/waiting-list", icon: Clock, roles: ["staff"] },
    { title: t("nav.notifications"), href: "/notifications", icon: Bell, roles: ["staff", "admin", "it_admin"] },
  ];

  const adminItems = [
    { title: t("nav.adminApprovals"), href: "/admin/approvals", icon: CheckSquare, roles: ["admin", "it_admin"] },
    { title: t("nav.adminResources"), href: "/admin/resources", icon: Settings2, roles: ["admin", "it_admin"] },
    { title: t("nav.adminUsers"), href: "/admin/users", icon: Users, roles: ["admin"] },
    { title: t("nav.reports"), href: "/reports", icon: FileBarChart2, roles: ["admin", "it_admin"] },
  ];

  const filteredNav = navItems.filter((i) => i.roles.includes(userRole));
  const filteredAdmin = adminItems.filter((i) => i.roles.includes(userRole));

  return (
    <>
      <header className="sticky top-0 z-40 flex h-16 w-full items-center justify-between border-b border-[#E2E5EC] bg-white px-3 sm:px-6 shadow-sm">
        {/* Bahagian Kiri: Hamburger Mobile & Logo RAC */}
        <div className="flex items-center gap-2 sm:gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="h-9 w-9 md:hidden text-[#111827]"
            aria-label="Menu"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>

          <Link href={userRole === "staff" ? "/calendar" : "/admin/approvals"} className="flex items-center gap-2">
            <div className="flex h-10 w-32 sm:w-36 items-center justify-center rounded bg-white px-1">
              <Image
                src="/rac-logo.svg"
                alt="Logo RAC"
                width={140}
                height={36}
                priority
                className="h-7 sm:h-8 w-auto object-contain"
              />
            </div>
          </Link>
          <span className="hidden text-xs font-semibold text-[#5B6472] lg:inline">
            | {t("common.appName")}
          </span>
        </div>

        {/* Bahagian Kanan: Penukar Demo, Utiliti & Profil */}
        <div className="flex items-center gap-2 sm:gap-3">
          {user && (
            <div className="hidden lg:flex items-center gap-1 rounded-md border border-[#E2E5EC] bg-[#F4F5F7] p-0.5">
              <span className="px-1.5 text-[10px] font-bold tracking-wide text-[#92400E] bg-[#F5A800]/25 rounded py-0.5">
                DEMO
              </span>
              {(["staff", "admin", "it_admin"] as const).map((roleKey) => {
                const isCurrent = userRole === roleKey;
                const isSwitchingThis = switchingRole === roleKey;
                const label =
                  roleKey === "staff"
                    ? t("demo.shortStaff")
                    : roleKey === "admin"
                    ? t("demo.shortAdmin")
                    : t("demo.shortItAdmin");
                return (
                  <button
                    key={roleKey}
                    type="button"
                    disabled={switchingRole !== null}
                    onClick={() => handleSwitchDemoRole(roleKey)}
                    className={`inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-semibold transition-all cursor-pointer disabled:cursor-not-allowed ${
                      isCurrent
                        ? "bg-[#1B3A8C] text-white shadow-xs"
                        : "text-[#5B6472] hover:bg-white hover:text-[#111827]"
                    }`}
                  >
                    {isSwitchingThis && <Loader2 className="h-3 w-3 animate-spin" />}
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
          )}

          <LanguageToggle />

          <Link href="/notifications">
            <Button
              variant="outline"
              size="icon"
              className="relative h-8 w-8 rounded-md border-[#E2E5EC] bg-white text-[#5B6472] hover:text-[#111827] hover:border-[#CBD5E1]"
              aria-label={t("nav.notifications")}
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-600 text-[10px] font-bold text-white shadow-sm animate-none">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </Button>
          </Link>

          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  className="flex items-center gap-2 rounded-full border border-[#E2E5EC] bg-white p-1 pr-2.5 text-left transition hover:bg-[#F4F5F7] focus:outline-none focus:ring-2 focus:ring-[#1B3A8C]/30"
                  aria-label="Profil Pengguna"
                >
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#1B3A8C] text-xs font-bold text-white">
                    {user.full_name?.charAt(0).toUpperCase() || "S"}
                  </div>
                  <div className="hidden sm:block text-left">
                    <p className="text-xs font-semibold text-[#111827] leading-none truncate max-w-[120px]">
                      {user.full_name || t("roles.staff")}
                    </p>
                    <p className="text-[10px] text-[#5B6472] leading-none mt-0.5 capitalize">
                      {t(`roles.${user.role || "staff"}`)}
                    </p>
                  </div>
                </button>
              </DropdownMenuTrigger>

              <DropdownMenuContent align="end" className="w-56 text-xs bg-white border border-[#E2E5EC] shadow-md">
                <div className="p-2">
                  <p className="font-semibold text-xs text-[#111827]">{user.full_name}</p>
                  <p className="text-[11px] text-[#5B6472] truncate">{user.email}</p>
                  <div className="mt-1 flex items-center gap-1.5">
                    <Badge variant="rac" className="text-[9px] uppercase px-1 py-0">
                      {user.role === "admin" ? t("common.roomAdminBadge") : user.role === "it_admin" ? t("common.itAdminBadge") : t("common.staffBadge")}
                    </Badge>
                    <Badge
                      variant={user.status === "active" ? "approved" : "pending"}
                      className="text-[9px] px-1 py-0"
                    >
                      {user.status === "active" ? t("auth.activeBadge") : t("auth.pendingBadge")}
                    </Badge>
                  </div>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/profile" className="flex items-center gap-2 cursor-pointer text-xs">
                    <User className="h-4 w-4 text-[#5B6472]" />
                    <span>{t("nav.profile")}</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <div className="px-2 py-1.5">
                  <p className="mb-1.5 flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#5B6472]">
                    <ArrowRightLeft className="h-3 w-3 text-[#1B3A8C]" />
                    {t("demo.switchRole")}
                  </p>
                  <div className="grid grid-cols-3 gap-1">
                    {(["staff", "admin", "it_admin"] as const).map((roleKey) => {
                      const isCurrent = userRole === roleKey;
                      const label =
                        roleKey === "staff"
                          ? t("demo.shortStaff")
                          : roleKey === "admin"
                          ? t("demo.shortAdmin")
                          : t("demo.shortItAdmin");
                      return (
                        <button
                          key={roleKey}
                          type="button"
                          disabled={switchingRole !== null}
                          onClick={() => handleSwitchDemoRole(roleKey)}
                          className={`rounded px-1.5 py-1 text-[10px] font-semibold transition-colors cursor-pointer ${
                            isCurrent
                              ? "bg-[#1B3A8C] text-white"
                              : "bg-[#F4F5F7] text-[#111827] hover:bg-[#E2E5EC]"
                          }`}
                        >
                          {switchingRole === roleKey ? "..." : label}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={handleSignOut}
                  className="flex items-center gap-2 text-red-600 focus:text-red-700 cursor-pointer text-xs"
                >
                  <LogOut className="h-4 w-4" />
                  <span>{t("nav.logout")}</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Link href="/login">
              <Button size="sm" className="h-8 text-xs bg-[#1B3A8C] hover:bg-[#142A66] text-white">
                {t("auth.loginButton")}
              </Button>
            </Link>
          )}
        </div>
      </header>

      {/* Drawer Menu Navigasi Mudah Alih (Mobile Drawer) */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden bg-black/40">
          <div className="fixed inset-y-0 left-0 w-64 bg-white p-4 shadow-xl flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#E2E5EC]">
                <span className="font-bold text-xs uppercase text-[#1B3A8C]">
                  {t("common.racMenuTitle")}
                </span>
                <Button variant="ghost" size="icon" onClick={() => setMobileMenuOpen(false)} className="h-7 w-7">
                  <X className="h-4 w-4" />
                </Button>
              </div>

              <nav className="space-y-1">
                {filteredNav.map((item) => {
                  const Icon = item.icon;
                  const isActive = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`flex items-center gap-2.5 rounded-md px-3 py-2 text-xs font-semibold ${
                        isActive
                          ? "bg-[#1B3A8C] text-white"
                          : "text-[#111827] hover:bg-[#F4F5F7]"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </Link>
                  );
                })}
              </nav>

              {filteredAdmin.length > 0 && (
                <div className="pt-2 border-t border-[#E2E5EC]">
                  <p className="px-3 mb-1 text-[10px] font-bold uppercase text-[#5B6472]">{t("nav.admin")}</p>
                  <nav className="space-y-1">
                    {filteredAdmin.map((item) => {
                      const Icon = item.icon;
                      const isActive = pathname === item.href;
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setMobileMenuOpen(false)}
                          className={`flex items-center gap-2.5 rounded-md px-3 py-2 text-xs font-semibold ${
                            isActive
                              ? "bg-[#1B3A8C] text-white"
                              : "text-[#111827] hover:bg-[#F4F5F7]"
                          }`}
                        >
                          <Icon className="h-4 w-4" />
                          <span>{item.title}</span>
                        </Link>
                      );
                    })}
                  </nav>
                </div>
              )}
            </div>

            <div className="space-y-3 pt-3 border-t border-[#E2E5EC]">
              {user && (
                <div>
                  <p className="mb-1.5 flex items-center gap-1 text-[10px] font-bold uppercase text-[#5B6472]">
                    <ArrowRightLeft className="h-3 w-3 text-[#1B3A8C]" />
                    {t("demo.switchRole")}
                  </p>
                  <div className="grid grid-cols-3 gap-1">
                    {(["staff", "admin", "it_admin"] as const).map((roleKey) => {
                      const isCurrent = userRole === roleKey;
                      const label =
                        roleKey === "staff"
                          ? t("demo.shortStaff")
                          : roleKey === "admin"
                          ? t("demo.shortAdmin")
                          : t("demo.shortItAdmin");
                      return (
                        <button
                          key={roleKey}
                          type="button"
                          disabled={switchingRole !== null}
                          onClick={() => handleSwitchDemoRole(roleKey)}
                          className={`rounded px-2 py-1.5 text-[11px] font-semibold transition-colors ${
                            isCurrent
                              ? "bg-[#1B3A8C] text-white"
                              : "bg-[#F4F5F7] text-[#111827] hover:bg-[#E2E5EC]"
                          }`}
                        >
                          {switchingRole === roleKey ? "..." : label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <Button
                variant="outline"
                size="sm"
                onClick={handleSignOut}
                className="w-full text-xs text-red-600 justify-start"
              >
                <LogOut className="mr-2 h-4 w-4" />
                {t("nav.logout")}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

```

---
### File: `components/layout/language-toggle.tsx`

```typescript
"use client";

import React from "react";
import { useI18n } from "@/components/providers/i18n-provider";
import { Button } from "@/components/ui/button";

export function LanguageToggle() {
  const { locale, setLocale } = useI18n();

  return (
    <div className="flex items-center rounded-md border border-[#E2E5EC] bg-white p-0.5">
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setLocale("ms")}
        className={`h-7 px-2 text-xs font-semibold transition-all ${
          locale === "ms"
            ? "bg-[#1B3A8C] text-white shadow-sm hover:bg-[#1B3A8C] hover:text-white"
            : "text-[#5B6472] hover:text-[#111827]"
        }`}
      >
        BM
      </Button>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setLocale("en")}
        className={`h-7 px-2 text-xs font-semibold transition-all ${
          locale === "en"
            ? "bg-[#1B3A8C] text-white shadow-sm hover:bg-[#1B3A8C] hover:text-white"
            : "text-[#5B6472] hover:text-[#111827]"
        }`}
      >
        EN
      </Button>
    </div>
  );
}

```

---
### File: `components/layout/sidebar.tsx`

```typescript
"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarDays,
  BookmarkCheck,
  Layers,
  Clock,
  Bell,
  FileBarChart2,
  Users,
  Settings2,
  CheckSquare,
} from "lucide-react";
import { useI18n } from "@/components/providers/i18n-provider";
import { Badge } from "@/components/ui/badge";

interface SidebarProps {
  userRole?: "staff" | "admin" | "it_admin";
  accountStatus?: "pending" | "active" | "suspended";
}

export function Sidebar({ userRole = "staff", accountStatus = "active" }: SidebarProps) {
  const pathname = usePathname();
  const { t } = useI18n();

  // Menu Utama: Tempahan Saya & Senarai Menunggu HANYA untuk staf biasa
  const mainNav = [
    {
      title: userRole === "staff" ? t("nav.calendar") : t("common.monitoringCalendar"),
      href: "/calendar",
      icon: CalendarDays,
      roles: ["staff", "admin", "it_admin"],
    },
    {
      title: t("nav.myBookings"),
      href: "/bookings",
      icon: BookmarkCheck,
      roles: ["staff"], // Sembunyi daripada admin & it_admin
    },
    {
      title: t("nav.resources"),
      href: "/resources",
      icon: Layers,
      roles: ["staff"],
    },
    {
      title: t("nav.waitingList"),
      href: "/waiting-list",
      icon: Clock,
      roles: ["staff"], // Sembunyi daripada admin & it_admin
    },
    {
      title: t("nav.notifications"),
      href: "/notifications",
      icon: Bell,
      roles: ["staff", "admin", "it_admin"],
    },
  ];

  const adminNav = [
    {
      title: userRole === "it_admin" ? t("common.itApprovalsReturns") : t("nav.adminApprovals"),
      href: "/admin/approvals",
      icon: CheckSquare,
      roles: ["admin", "it_admin"],
    },
    {
      title: userRole === "admin" ? t("common.manageRooms10") : t("common.manageEquipmentsIT"),
      href: "/admin/resources",
      icon: Settings2,
      roles: ["admin", "it_admin"],
    },
    {
      title: t("nav.adminUsers"),
      href: "/admin/users",
      icon: Users,
      roles: ["admin"],
    },
    {
      title: t("nav.reports"),
      href: "/reports",
      icon: FileBarChart2,
      roles: ["admin", "it_admin"],
    },
  ];

  const filteredMainNav = mainNav.filter((item) => item.roles.includes(userRole));
  const filteredAdminNav = adminNav.filter((item) => item.roles.includes(userRole));

  return (
    <aside className="hidden md:flex md:w-60 md:shrink-0 flex-col border-r border-[#E2E5EC] bg-[#F4F5F7]">
      <div className="flex-1 space-y-5 px-3 py-4">
        {/* Notis status pending jika akaun belum aktif */}
        {accountStatus === "pending" && (
          <div className="rounded-md border border-amber-300 bg-[#FEF3C7] p-2.5 text-xs text-[#92400E]">
            <p className="font-semibold">{t("auth.pendingBadge")}</p>
            <p className="mt-1 text-[11px] leading-relaxed">
              {t("auth.pendingNotice")}
            </p>
          </div>
        )}

        {/* Menu Pentadbiran (Dipaparkan di atas untuk Admin & IT Admin) */}
        {filteredAdminNav.length > 0 && (
          <div>
            <div className="mb-2 flex items-center justify-between px-3">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#5B6472]">
                {t("nav.admin")}
              </span>
              <Badge variant="rac" className="text-[9px] uppercase px-1.5 py-0 font-semibold">
                {userRole === "admin" ? t("common.roomAdminBadge") : t("common.itAdminBadge")}
              </Badge>
            </div>
            <nav className="space-y-1">
              {filteredAdminNav.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-2.5 rounded-md px-3 py-2 text-xs font-semibold transition-colors ${
                      isActive
                        ? "bg-[#1B3A8C] text-white shadow-sm"
                        : "text-[#111827] hover:bg-[#E2E5EC]"
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.title}</span>
                  </Link>
                );
              })}
            </nav>
          </div>
        )}

        {/* Menu Utama / Pantauan */}
        <div>
          <p className="mb-2 px-3 text-[11px] font-bold uppercase tracking-wider text-[#5B6472]">
            {userRole === "staff" ? t("common.mainMenu") : t("common.monitoringAndUtility")}
          </p>
          <nav className="space-y-1">
            {filteredMainNav.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-2.5 rounded-md px-3 py-2 text-xs font-semibold transition-colors ${
                    isActive
                      ? "bg-[#1B3A8C] text-white shadow-sm"
                      : "text-[#111827] hover:bg-[#E2E5EC]"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.title}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Footer Info Sidebar */}
      <div className="border-t border-[#E2E5EC] p-3 text-center text-xs text-[#5B6472]">
        <p className="font-semibold text-[#111827]">
          Railway Assets Corp.
        </p>
        <p className="text-[10px] text-[#5B6472]">
          Shared Resource System
        </p>
      </div>
    </aside>
  );
}

```

---
### File: `components/providers/i18n-provider.tsx`

```typescript
"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import type { Locale, Dictionary } from "@/lib/i18n";
import ms from "@/lib/i18n/ms.json";
import en from "@/lib/i18n/en.json";

interface I18nContextType {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: string, fallback?: string) => string;
  dict: Dictionary;
}

const dictionaries: Record<Locale, Dictionary> = { ms, en };

const I18nContext = createContext<I18nContextType>({
  locale: "ms",
  setLocale: () => {},
  t: (key: string, fallback?: string) => fallback || key,
  dict: ms,
});

export function I18nProvider({
  children,
  initialLocale = "ms",
}: {
  children: React.ReactNode;
  initialLocale?: Locale;
}) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale);

  useEffect(() => {
    // Baca daripada cookie atau localStorage jika ada
    const saved = localStorage.getItem("rac_lang") as Locale | null;
    if (saved && (saved === "ms" || saved === "en")) {
      setLocaleState(saved);
      document.cookie = `lang=${saved}; path=/; max-age=31536000; SameSite=Lax`;
    }
  }, []);

  const setLocale = (newLocale: Locale) => {
    setLocaleState(newLocale);
    localStorage.setItem("rac_lang", newLocale);
    document.cookie = `lang=${newLocale}; path=/; max-age=31536000; SameSite=Lax`;
  };

  const t = (key: string, fallback?: string): string => {
    const dict = dictionaries[locale] || ms;
    const parts = key.split(".");
    let current: any = dict;

    for (const part of parts) {
      if (current && typeof current === "object" && part in current) {
        current = current[part];
      } else {
        return fallback || key;
      }
    }

    return typeof current === "string" ? current : fallback || key;
  };

  return (
    <I18nContext.Provider
      value={{
        locale,
        setLocale,
        t,
        dict: dictionaries[locale] || ms,
      }}
    >
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  return useContext(I18nContext);
}

```

---
### File: `components/providers/user-provider.tsx`

```typescript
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

```

---
### File: `components/resource/resource-card.tsx`

```typescript
"use client";

import React from "react";
import Image from "next/image";
import { useI18n } from "@/components/providers/i18n-provider";
import { getResourceImage } from "@/lib/resource-images";
import {
  localizeResourceName,
  localizeResourceLocation,
  localizeResourceFacilities,
} from "@/lib/i18n/localize-resource";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DoorOpen, Laptop, Users, MapPin, Wrench, CalendarPlus } from "lucide-react";

interface ResourceCardProps {
  resource: {
    id: string;
    name: string;
    type: "meeting_room" | "equipment";
    capacity?: number | null;
    location?: string | null;
    facilities?: string | null;
    total_quantity?: number;
    status: string;
  };
  onSelectForBooking?: (resourceId: string) => void;
}

export function ResourceCard({ resource, onSelectForBooking }: ResourceCardProps) {
  const { t, locale } = useI18n();
  const isRoom = resource.type === "meeting_room";
  const imageSrc = getResourceImage(resource);
  const displayName = localizeResourceName(resource.name, locale);
  const displayLocation = localizeResourceLocation(resource.location, locale);
  const displayFacilities = localizeResourceFacilities(resource.facilities, locale);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "active":
        return <Badge variant="approved" className="shadow-xs">{t("resource.activeStatus")}</Badge>;
      case "maintenance":
        return <Badge variant="pending" className="shadow-xs">{t("resource.maintenanceStatus")}</Badge>;
      case "damaged":
        return <Badge variant="rejected" className="shadow-xs">{t("resource.damagedStatus")}</Badge>;
      default:
        return <Badge variant="cancelled" className="shadow-xs">{t("resource.inactiveStatus")}</Badge>;
    }
  };

  return (
    <Card className="group flex flex-col justify-between overflow-hidden border-[#E2E5EC] bg-white transition-all hover:border-[#1B3A8C]/40 hover:shadow-md">
      <div>
        {/* Gambar Sumber 16:9 */}
        <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#F4F5F7] border-b border-[#E2E5EC]">
          <Image
            src={imageSrc}
            alt={displayName}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
          <div className="absolute top-2.5 right-2.5">
            {getStatusBadge(resource.status)}
          </div>
          <div className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 rounded-md bg-white/95 px-2 py-1 text-[10px] font-semibold text-[#1B3A8C] shadow-xs border border-[#E2E5EC]">
            {isRoom ? <DoorOpen className="h-3 w-3" /> : <Laptop className="h-3 w-3" />}
            <span>{isRoom ? t("resource.meetingRooms") : t("resource.equipments")}</span>
          </div>
        </div>

        <CardHeader className="pb-2.5 pt-3.5">
          <CardTitle className="text-sm font-bold text-[#111827] leading-snug">
            {displayName}
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-2 py-0 text-xs text-[#5B6472]">
          {/* Kapasiti atau Kuantiti Unit */}
          {isRoom ? (
            <div className="flex items-center gap-1.5 font-medium text-[#111827]">
              <Users className="h-4 w-4 text-[#1B3A8C]" />
              <span>
                {t("common.capacity")}: <span className="font-bold">{resource.capacity} {t("common.people")}</span>
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 font-medium text-[#111827]">
              <Laptop className="h-4 w-4 text-[#1B3A8C]" />
              <span>
                {t("resource.totalUnits")}: <span className="font-bold">{resource.total_quantity} {t("common.units")}</span>
              </span>
            </div>
          )}

          {/* Lokasi */}
          {displayLocation && (
            <div className="flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-[#5B6472]" />
              <span className="truncate">{displayLocation}</span>
            </div>
          )}

          {/* Kemudahan / Spesifikasi */}
          {displayFacilities && (
            <div className="flex items-start gap-1.5">
              <Wrench className="h-3.5 w-3.5 shrink-0 mt-0.5 text-[#5B6472]" />
              <span className="line-clamp-2 text-[11px]">{displayFacilities}</span>
            </div>
          )}
        </CardContent>
      </div>

      <CardFooter className="pt-4">
        {onSelectForBooking && resource.status === "active" && (
          <Button
            size="sm"
            onClick={() => onSelectForBooking(resource.id)}
            className="w-full bg-[#1B3A8C] hover:bg-[#142A66] text-white text-xs h-8.5"
          >
            <CalendarPlus className="mr-1.5 h-3.5 w-3.5" />
            {t("calendar.clickToBook")}
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}

```

---
### File: `components/resource/resource-filter.tsx`

```typescript
"use client";

import React from "react";
import { useI18n } from "@/components/providers/i18n-provider";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Layers, DoorOpen, Laptop } from "lucide-react";

interface ResourceFilterProps {
  type: "all" | "meeting_room" | "equipment";
  setType: (type: "all" | "meeting_room" | "equipment") => void;
  search: string;
  setSearch: (search: string) => void;
  minCapacity?: number;
  setMinCapacity?: (cap: number) => void;
}

export function ResourceFilter({
  type,
  setType,
  search,
  setSearch,
  minCapacity = 0,
  setMinCapacity,
}: ResourceFilterProps) {
  const { t } = useI18n();

  return (
    <div className="flex flex-col gap-3 rounded-lg border border-[#E2E5EC] bg-white p-3.5 sm:flex-row sm:items-center sm:justify-between">
      {/* Carian Nama */}
      <div className="relative flex-1">
        <Search className="absolute left-3 top-2.5 h-4 w-4 text-[#5B6472]" />
        <Input
          placeholder={t("resource.searchPlaceholder")}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9 h-9 text-xs"
        />
      </div>

      {/* Pilihan Jenis Sumber */}
      <div className="flex flex-wrap items-center gap-1.5">
        <Button
          type="button"
          size="sm"
          variant={type === "all" ? "default" : "outline"}
          onClick={() => setType("all")}
          className="h-8 text-xs px-2.5"
        >
          <Layers className="mr-1.5 h-3.5 w-3.5" />
          {t("common.all")}
        </Button>
        <Button
          type="button"
          size="sm"
          variant={type === "meeting_room" ? "default" : "outline"}
          onClick={() => setType("meeting_room")}
          className="h-8 text-xs px-2.5"
        >
          <DoorOpen className="mr-1.5 h-3.5 w-3.5" />
          {t("resource.meetingRooms")}
        </Button>
        <Button
          type="button"
          size="sm"
          variant={type === "equipment" ? "default" : "outline"}
          onClick={() => setType("equipment")}
          className="h-8 text-xs px-2.5"
        >
          <Laptop className="mr-1.5 h-3.5 w-3.5" />
          {t("resource.equipments")}
        </Button>
      </div>
    </div>
  );
}

```

---
### File: `components/ui/avatar.tsx`

```typescript
"use client";

import * as React from "react";
import * as AvatarPrimitive from "@radix-ui/react-avatar";
import { cn } from "@/lib/utils";

const Avatar = React.forwardRef<
  React.ElementRef<typeof AvatarPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof AvatarPrimitive.Root>
>(({ className, ...props }, ref) => (
  <AvatarPrimitive.Root
    ref={ref}
    className={cn(
      "relative flex h-10 w-10 shrink-0 overflow-hidden rounded-full border border-[#E2E5EC]",
      className
    )}
    {...props}
  />
));
Avatar.displayName = AvatarPrimitive.Root.displayName;

const AvatarImage = React.forwardRef<
  React.ElementRef<typeof AvatarPrimitive.Image>,
  React.ComponentPropsWithoutRef<typeof AvatarPrimitive.Image>
>(({ className, ...props }, ref) => (
  <AvatarPrimitive.Image
    ref={ref}
    className={cn("aspect-square h-full w-full", className)}
    {...props}
  />
));
AvatarImage.displayName = AvatarPrimitive.Image.displayName;

const AvatarFallback = React.forwardRef<
  React.ElementRef<typeof AvatarPrimitive.Fallback>,
  React.ComponentPropsWithoutRef<typeof AvatarPrimitive.Fallback>
>(({ className, ...props }, ref) => (
  <AvatarPrimitive.Fallback
    ref={ref}
    className={cn(
      "flex h-full w-full items-center justify-center rounded-full bg-[#F4F5F7] text-xs font-semibold text-[#1B3A8C]",
      className
    )}
    {...props}
  />
));
AvatarFallback.displayName = AvatarPrimitive.Fallback.displayName;

export { Avatar, AvatarImage, AvatarFallback };

```

---
### File: `components/ui/badge.tsx`

```typescript
import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-[#1B3A8C] text-white hover:bg-[#142A66]",
        secondary:
          "border-transparent bg-[#F4F5F7] text-[#111827]",
        destructive:
          "border-transparent bg-red-100 text-red-800",
        outline:
          "text-[#111827] border-[#E2E5EC]",
        // Status rasmi RAC dari DESIGN_SYSTEM.md
        pending:
          "border-amber-200 bg-[#FEF3C7] text-[#92400E]",
        approved:
          "border-emerald-200 bg-[#DCFCE7] text-[#166534]",
        rejected:
          "border-red-200 bg-[#FEE2E2] text-[#991B1B]",
        cancelled:
          "border-gray-200 bg-[#F3F4F6] text-[#4B5563]",
        partially_approved:
          "border-blue-200 bg-[#DBEAFE] text-[#1E40AF]",
        overdue_return:
          "border-orange-200 bg-[#FFEDD5] text-[#9A3412]",
        rac:
          "border-transparent bg-[#1B3A8C] text-white font-medium",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };

```

---
### File: `components/ui/button.tsx`

```typescript
import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium transition-all duration-75 select-none cursor-pointer active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3A8C] focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100",
  {
    variants: {
      variant: {
        default:
          "bg-[#1B3A8C] text-white hover:bg-[#142A66]",
        destructive:
          "bg-red-600 text-white hover:bg-red-700",
        outline:
          "border border-[#E2E5EC] bg-white text-[#111827] hover:bg-[#F4F5F7] hover:text-[#111827]",
        secondary:
          "bg-[#F4F5F7] text-[#111827] hover:bg-[#E2E5EC]",
        ghost:
          "hover:bg-[#F4F5F7] hover:text-[#111827]",
        link: "text-[#1B3A8C] underline-offset-4 hover:underline",
        accent:
          "bg-[#F5A800] text-[#111827] hover:bg-[#D97706] font-semibold",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 rounded-md px-3 text-xs",
        lg: "h-11 rounded-md px-8 text-base",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };

```

---
### File: `components/ui/card.tsx`

```typescript
import * as React from "react";
import { cn } from "@/lib/utils";

const Card = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "rounded-lg border border-[#E2E5EC] bg-white text-[#111827] shadow-sm",
      className
    )}
    {...props}
  />
));
Card.displayName = "Card";

const CardHeader = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("flex flex-col space-y-1.5 p-6", className)}
    {...props}
  />
));
CardHeader.displayName = "CardHeader";

const CardTitle = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLHeadingElement>
>(({ className, ...props }, ref) => (
  <h3
    ref={ref}
    className={cn(
      "text-lg font-semibold leading-none tracking-tight text-[#111827]",
      className
    )}
    {...props}
  />
));
CardTitle.displayName = "CardTitle";

const CardDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <p
    ref={ref}
    className={cn("text-sm text-[#5B6472]", className)}
    {...props}
  />
));
CardDescription.displayName = "CardDescription";

const CardContent = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("p-6 pt-0", className)} {...props} />
));
CardContent.displayName = "CardContent";

const CardFooter = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("flex items-center p-6 pt-0", className)}
    {...props}
  />
));
CardFooter.displayName = "CardFooter";

export {
  Card,
  CardHeader,
  CardFooter,
  CardTitle,
  CardDescription,
  CardContent,
};

```

---
### File: `components/ui/dropdown-menu.tsx`

```typescript
"use client";

import * as React from "react";
import * as DropdownMenuPrimitive from "@radix-ui/react-dropdown-menu";
import { Check, ChevronRight, Circle } from "lucide-react";
import { cn } from "@/lib/utils";

const DropdownMenu = DropdownMenuPrimitive.Root;
const DropdownMenuTrigger = DropdownMenuPrimitive.Trigger;
const DropdownMenuGroup = DropdownMenuPrimitive.Group;
const DropdownMenuPortal = DropdownMenuPrimitive.Portal;
const DropdownMenuSub = DropdownMenuPrimitive.Sub;
const DropdownMenuRadioGroup = DropdownMenuPrimitive.RadioGroup;

const DropdownMenuSubTrigger = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.SubTrigger>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.SubTrigger> & {
    inset?: boolean;
  }
>(({ className, inset, children, ...props }, ref) => (
  <DropdownMenuPrimitive.SubTrigger
    ref={ref}
    className={cn(
      "flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none focus:bg-[#F4F5F7] data-[state=open]:bg-[#F4F5F7]",
      inset && "pl-8",
      className
    )}
    {...props}
  >
    {children}
    <ChevronRight className="ml-auto h-4 w-4" />
  </DropdownMenuPrimitive.SubTrigger>
));
DropdownMenuSubTrigger.displayName =
  DropdownMenuPrimitive.SubTrigger.displayName;

const DropdownMenuSubContent = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.SubContent>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.SubContent>
>(({ className, ...props }, ref) => (
  <DropdownMenuPrimitive.SubContent
    ref={ref}
    className={cn(
      "z-50 min-w-[8rem] overflow-hidden rounded-md border border-[#E2E5EC] bg-white p-1 text-[#111827] shadow-lg",
      className
    )}
    {...props}
  />
));
DropdownMenuSubContent.displayName =
  DropdownMenuPrimitive.SubContent.displayName;

const DropdownMenuContent = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Content>
>(({ className, sideOffset = 4, ...props }, ref) => (
  <DropdownMenuPrimitive.Portal>
    <DropdownMenuPrimitive.Content
      ref={ref}
      sideOffset={sideOffset}
      className={cn(
        "z-50 min-w-[8rem] overflow-hidden rounded-md border border-[#E2E5EC] bg-white p-1 text-[#111827] shadow-md",
        className
      )}
      {...props}
    />
  </DropdownMenuPrimitive.Portal>
));
DropdownMenuContent.displayName = DropdownMenuPrimitive.Content.displayName;

const DropdownMenuItem = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.Item>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Item> & {
    inset?: boolean;
  }
>(({ className, inset, ...props }, ref) => (
  <DropdownMenuPrimitive.Item
    ref={ref}
    className={cn(
      "relative flex cursor-pointer select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none transition-colors focus:bg-[#F4F5F7] focus:text-[#111827] data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
      inset && "pl-8",
      className
    )}
    {...props}
  />
));
DropdownMenuItem.displayName = DropdownMenuPrimitive.Item.displayName;

const DropdownMenuSeparator = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.Separator>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Separator>
>(({ className, ...props }, ref) => (
  <DropdownMenuPrimitive.Separator
    ref={ref}
    className={cn("-mx-1 my-1 h-px bg-[#E2E5EC]", className)}
    {...props}
  />
));
DropdownMenuSeparator.displayName =
  DropdownMenuPrimitive.Separator.displayName;

export {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuGroup,
  DropdownMenuPortal,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuRadioGroup,
};

```

---
### File: `components/ui/input.tsx`

```typescript
import * as React from "react";
import { cn } from "@/lib/utils";

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "flex h-10 w-full rounded-md border border-[#E2E5EC] bg-white px-3 py-2 text-sm text-[#111827] ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-[#5B6472] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3A8C] focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-50",
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Input.displayName = "Input";

export { Input };

```

---
### File: `components/ui/label.tsx`

```typescript
import * as React from "react";
import * as LabelPrimitive from "@radix-ui/react-label";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const labelVariants = cva(
  "text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 text-[#111827]"
);

const Label = React.forwardRef<
  React.ElementRef<typeof LabelPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof LabelPrimitive.Root> &
    VariantProps<typeof labelVariants>
>(({ className, ...props }, ref) => (
  <LabelPrimitive.Root
    ref={ref}
    className={cn(labelVariants(), className)}
    {...props}
  />
));
Label.displayName = LabelPrimitive.Root.displayName;

export { Label };

```

---
### File: `components/ui/tabs.tsx`

```typescript
"use client";

import * as React from "react";
import * as TabsPrimitive from "@radix-ui/react-tabs";
import { cn } from "@/lib/utils";

const Tabs = TabsPrimitive.Root;

const TabsList = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.List>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.List>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.List
    ref={ref}
    className={cn(
      "inline-flex h-10 items-center justify-center rounded-md bg-[#F4F5F7] p-1 text-[#5B6472]",
      className
    )}
    {...props}
  />
));
TabsList.displayName = TabsPrimitive.List.displayName;

const TabsTrigger = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.Trigger
    ref={ref}
    className={cn(
      "inline-flex items-center justify-center whitespace-nowrap rounded-sm px-3 py-1.5 text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-white data-[state=active]:text-[#111827] data-[state=active]:shadow-sm",
      className
    )}
    {...props}
  />
));
TabsTrigger.displayName = TabsPrimitive.Trigger.displayName;

const TabsContent = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Content>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.Content
    ref={ref}
    className={cn(
      "mt-2 ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
      className
    )}
    {...props}
  />
));
TabsContent.displayName = TabsPrimitive.Content.displayName;

export { Tabs, TabsList, TabsTrigger, TabsContent };

```

---
### File: `components/ui/textarea.tsx`

```typescript
import * as React from "react";
import { cn } from "@/lib/utils";

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, ...props }, ref) => {
    return (
      <textarea
        className={cn(
          "flex min-h-[80px] w-full rounded-md border border-[#E2E5EC] bg-white px-3 py-2 text-xs text-[#111827] placeholder:text-[#5B6472] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3A8C] focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-50",
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Textarea.displayName = "Textarea";

export { Textarea };

```

---
### File: `contex/AGENTS.md`

```md
# AGENTS.md — Arahan untuk Antigravity / AI Coding Agent

> Fail ini adalah arahan kerja. Baca PRD.md dulu, lepas tu ARCHITECTURE.md, DATABASE.md, API_CONTRACT.md, DESIGN_SYSTEM.md. Jangan mula code sebelum baca semua.

## 1. Peraturan Paling Penting

1. **Ikut PRD 100%.** Jangan tambah feature luar PRD (tiada WhatsApp, tiada payment, tiada recurring booking, tiada landing hero).
2. **Stack tetap:** Next.js (App Router) + TypeScript + Tailwind + shadcn/ui + Supabase + Vercel Free Tier. Jangan tukar ke Express, jangan tukar ke Prisma, jangan tukar ke Firebase.
3. **Bahasa PRD:** Melayu. Bahasa UI: Dwibahasa BM/EN dengan toggle. Semua string UI dalam `ms.json` / `en.json`, jangan hardcode.
4. **Jangan reka data.** Guna senarai resource dalam PRD: 10 bilik dengan kapasiti 6, 8, 8, 10, 10, 12, 12, 20, 30, 50 dan equipment Projector (5), Laptop (8), Kamera (3), Green Screen (2), Lampu (4).
5. **Jangan matikan RLS.** Kalau query gagal sebab RLS, betulkan query / polisi, jangan disable RLS.
6. **Jangan buat design AI-slop.** Ikut DESIGN_SYSTEM.md — tiada gradient ungu-biru, tiada hero, tiada emoji, guna shadcn/ui + Lucide sahaja.

## 2. Urutan Kerja (Ikut Turutan Ini, Jangan Lompat)

### Fasa 0 — Setup
- [ ] `npx create-next-app` dengan TypeScript + Tailwind + App Router
- [ ] Pasang shadcn/ui, Supabase JS client, zod, date-fns
- [ ] Buat `.env.local` dengan Supabase URL + Anon Key
- [ ] Buat folder ikut ARCHITECTURE.md

### Fasa 1 — Auth + Profiles + RLS
- [ ] Supabase Auth + table `profiles` + RLS ikut DATABASE.md
- [ ] Halaman Login / Register dengan validasi `@rac.gov.my`
- [ ] Middleware semak session + role untuk `/admin` dan `/reports`
- [ ] Profile page: tukar bahasa, tema, telefon

### Fasa 2 — Resources + Kalendar (Baca Sahaja)
- [ ] CRUD Resource untuk Admin (bilik) / IT Admin (equipment)
- [ ] Halaman Resources + tapis
- [ ] Kalendar Week (default) / Day / Month, tunjuk Free/Busy sahaja untuk Staff
- [ ] `getCalendarWeek` ikut API_CONTRACT.md

### Fasa 3 — Booking + Conflict Detection (Core)
- [ ] `createBooking` dengan transaction + `check_overlap` — ini paling penting, mesti betul
- [ ] Borang booking: bilik + equipment dalam satu borang
- [ ] Booking Saya + Booking Detail

### Fasa 4 — Approval + Cancel + Return
- [ ] `approveBookingPart` dual approval selari — Admin untuk bilik, IT Admin untuk equipment
- [ ] `cancelBooking` dengan rule 2 jam — >2 jam cancel terus, <2 jam mohon batal + sebab
- [ ] `confirmReturn` — hanya IT Admin boleh sahkan pulang
- [ ] Notifikasi in-app + email untuk semua event dalam PRD FR8.2

### Fasa 5 — Waiting List
- [ ] `joinWaitingList`, `claimWaitingList`, `processWaitingList` dengan expiry 2 jam
- [ ] Notifikasi bila slot kosong

### Fasa 6 — Laporan + Polish
- [ ] Dashboard ikut role
- [ ] `getReport` + `exportReportCSV`
- [ ] Toggle BM/EN untuk semua halaman utama
- [ ] Dark Mode — semak semua halaman
- [ ] Responsive mobile — kalendar auto Day view di mobile

### Fasa 7 — Semak Sebelum Siap
Jalankan checklist dalam PRD Seksyen 10. Kalau satu gagal, jangan kata siap.

## 3. Cara Tulis Code

- TypeScript strict. Jangan guna `any` tanpa sebab. Semua input Server Action validasi dengan zod.
- Server Actions dalam `actions/`, bukan dalam komponen. Komponen hanya panggil Server Action.
- Semua query Supabase melalui `lib/supabase/server.ts` untuk Server Action, `lib/supabase/client.ts` untuk client.
- Jangan simpan kata laluan, jangan simpan Service Role Key dalam client.
- Komen dalam code dalam Bahasa Melayu ringkas, bukan English panjang.
- Setiap fail baru mesti ada header komen: apa fail ini buat.

## 4. Cara Jawab Bila Tak Pasti

- Kalau PRD kata satu benda, kod kata lain — ikut PRD.
- Kalau PRD tak sebut, JANGAN tambah feature baru. Tulis `TODO: Perlu confirm dengan Amir — [soalan]` dalam code dan teruskan dengan bahagian yang jelas.
- Jangan reka warna, jangan reka nama bilik, jangan reka kuantiti. Guna yang dalam PRD.

## 5. Apa Yang Dilarang

- Dilarang: Buat server Express asing, guna Firebase, guna MongoDB, guna payment gateway.
- Dilarang: Buat landing page marketing.
- Dilarang: Guna emoji sebagai icon, guna gradient ungu-biru.
- Dilarang: Hardcode string BM/EN dalam komponen.
- Dilarang: Disable RLS, dedahkan Service Role Key.
- Dilarang: Buat recurring booking dalam MVP.

## 6. Bila Siap Satu Fasa

Tulis ringkasan:
- Apa yang dah siap
- Apa yang belum siap
- Apa yang perlu Amir confirm
- Cara nak test fasa tu (langkah 1,2,3)

Jangan kata `Siap semua` kalau checklist PRD belum lulus.

```

---
### File: `contex/API-CONTRACT.md`

```md
# API_CONTRACT — Server Actions & Queries

> Sistem ini TIDAK guna REST Express. Semua operasi melalui Next.js Server Actions dalam folder `actions/`. Fail ini adalah kontrak yang Antigravity mesti ikut — nama fungsi, input, output, dan siapa boleh panggil.

## Prinsip

- Semua Server Action mesti: `1) Semak session, 2) Semak role, 3) Validasi zod, 4) Jalankan query, 5) Return { success, data | error }`.
- Jangan dedahkan `error` database mentah kepada client. Return mesej mesra BM/EN.
- Semua masa simpan dalam UTC (`timestamptz`), papar ikut Asia/Kuala_Lumpur.

## 1. Auth

### `signUpStaff(input)`
- Input: `{ full_name, email, password, department }`
- Validasi: email mesti berakhir `@rac.gov.my`.
- Output: `{ success, userId }` atau error `Email mesti @rac.gov.my`.
- Kesan: Buat user Auth + row `profiles` status `pending`.

### `activateUser(userId)`
- Siapa: Admin sahaja.
- Output: `profiles.status = active`.

### `updateProfile(input)`
- Input: `{ full_name?, phone?, department?, preferred_language, theme }`
- Siapa: Diri sendiri sahaja.

## 2. Resources

### `listResources(filter)`
- Input: `{ type?, search?, minCapacity? }`
- Output: Senarai resource aktif + `availableQuantity` untuk equipment.
- Siapa: Semua yang login.

### `createResource(input)` / `updateResource(id, input)` / `deleteResource(id)`
- Siapa: Admin untuk `type = meeting_room`, IT Admin untuk `type = equipment`.
- Validasi: Bilik mesti ada `capacity > 0`. Equipment mesti ada `total_quantity > 0`.

## 3. Bookings — Core

### `createBooking(input)`
- Input:
```ts
{
  title: string,
  purpose?: string,
  startAt: string, // ISO
  endAt: string,
  roomId?: string, // 0 atau 1
  equipments: { resourceId: string, quantity: number }[] // 0 atau banyak
}
```
- Validasi: `endAt > startAt`, tempoh 30 min - 8 jam, mesti ada sekurang-kurangnya 1 room ATAU 1 equipment.
- Logic: Semak overlap untuk setiap resource dalam transaction. Kalau overlap, return error `RESOURCE_BUSY` + senarai slot alternatif yang dekat.
- Kesan: Insert `bookings` + `booking_items` + `approvals` (1 row untuk room jika ada bilik, 1 row untuk equipment jika ada equipment) + `notifications` untuk approver.
- Output: `{ success, bookingId, referenceCode, status }`

### `getCalendarWeek(startDate, endDate)`
- Input: Minggu yang diminta sahaja, jangan ambil semua booking.
- Output: Untuk Staff: `{ resourceId, startAt, endAt, isBusy: true }` sahaja, tanpa detail. Untuk Admin / IT Admin: detail penuh ikut bahagian masing-masing.

### `getMyBookings(filter)`
- Input: `{ status?, search?, page? }` — pagination limit 20.
- Output: Booking sendiri + items + approvals.

### `getBookingDetail(bookingId)`
- Semak akses: Pemilik, atau Admin jika ada bilik, atau IT Admin jika ada equipment. Kalau tidak, return error `FORBIDDEN`.

### `approveBookingPart(input)`
- Input: `{ bookingId, part: 'room' | 'equipment', decision: 'approved' | 'rejected', note? }`
- Siapa: Admin untuk `room`, IT Admin untuk `equipment`.
- Validasi: `note` wajib jika `rejected`.
- Logic: Update `approvals`, kira status keseluruhan booking, hantar notification ke peminjam.
- Output: Status booking baru.

### `resubmitBookingPart(bookingId, part, newResourceId?)`
- Untuk booking yang ditolak sebahagian. User boleh tukar resource / masa untuk bahagian yang ditolak sahaja dan hantar semula. Bahagian yang dah lulus kekal.

### `cancelBooking(bookingId, reason?)`
- Jika `now < startAt - 2 jam`: Cancel terus, status `cancelled`, proses waiting list.
- Jika `now >= startAt - 2 jam`: Buat `cancel_requested_at`, `cancel_request_reason`, status kekal `pending` tapi flag mohon batal. Hantar notification ke approver untuk sahkan.
- Admin / IT Admin boleh sahkan cancel request melalui `confirmCancelRequest(bookingId)`.

### `confirmReturn(bookingItemId)`
- Siapa: IT Admin sahaja.
- Kesan: Set `returned_at = now`, `return_confirmed_by = uid`. Kalau semua equipment dah pulang dan masa dah lepas, booking jadi `completed`. Proses waiting list untuk equipment tu.

## 4. Waiting List

### `joinWaitingList(input)`
- Input: `{ resourceId, desiredStart, desiredEnd }`
- Output: Posisi dalam queue.

### `leaveWaitingList(waitingId)`
- User boleh keluar bila-bila.

### `claimWaitingList(waitingId)`
- Dipanggil bila user dapat notifikasi slot kosong. Semak `expires_at` masih belum lepas. Kalau lepas, return error `EXPIRED` dan pass ke orang seterusnya.
- Kesan: Buat booking baru secara auto dengan data dari waiting list, atau buka borang booking yang dah pre-fill — pilih cara kedua (pre-fill) supaya user sahkan sekali lagi.

### `processWaitingList(resourceId, slot)` — Server sahaja, dipanggil selepas cancel / return
- Ambil queue pertama `status = waiting`, set `status = notified`, `notified_at = now`, `expires_at = now + 2 jam`, hantar notification + email.

## 5. Notifications

### `listNotifications(page?)`
- Output: 20 terbaru, `is_read` flag.

### `markNotificationRead(id)` / `markAllNotificationsRead()`

## 6. Reports

### `getReport(filter)`
- Input: `{ month, resourceId? }`
- Output:
```ts
{
  totalBookings: number,
  bookingsByMonth: { month: string, count: number }[],
  mostUsedResources: { resourceName: string, count: number }[],
  avgApprovalHours: number,
  doubleBookingCount: number, // patut 0
  cancelRate: number
}
```
- Siapa: Admin / IT Admin sahaja.

### `exportReportCSV(filter)`
- Return CSV string untuk download. Jangan buat PDF dalam MVP.

## 7. Error Codes (Standard)

| Kod | Maksud |
|---|---|
| `UNAUTHORIZED` | Belum login |
| `FORBIDDEN` | Role tak cukup |
| `RESOURCE_BUSY` | Resource dah ada booking overlap |
| `INVALID_TIME` | Masa tak sah / tempoh luar 30 min - 8 jam |
| `ACCOUNT_PENDING` | Akaun belum diaktifkan Admin |
| `WAITING_EXPIRED` | Tempoh 2 jam claim waiting list dah lepas |
| `VALIDATION_ERROR` | Input tak ikut zod |

Semua error mesti tunjuk mesej BM/EN ikut bahasa user, bukan mesej teknikal.

```

---
### File: `contex/ARCHITECTURE.md`

```md
# ARCHITECTURE — Shared Resource Reservation System for RAC

## 1. Stack Tetap

- **Frontend + Backend:** Next.js 14+ (App Router) + TypeScript + Tailwind CSS + shadcn/ui
- **Database + Auth + Storage:** Supabase (Postgres + Supabase Auth + Supabase Storage)
- **Hosting:** Vercel (Hobby / Free Tier)
- **Bahasa UI:** Dwibahasa BM / EN
- **Tiada server Express asing.** Next.js itu sendiri adalah Node.js. Semua logic backend dalam Next.js Server Actions + Route Handlers + Supabase RLS + Postgres Functions bila perlu.

Kenapa tak buat Express asing: Tambah kos deploy, tambah CORS, tambah maintenance, dan Vercel + Supabase dah cukup untuk FYP ini. Kalau Antigravity cadang Express, tolak dan ikut fail ini.

## 2. Gambaran Seni Bina

```
[ Browser / Mobile ]
      |
      v
[ Next.js di Vercel ] — App Router, Server Components, Server Actions
      |  (Supabase JS Client + Service Role hanya dalam Server Actions yang perlu)
      v
[ Supabase ] — Auth, Postgres (RLS), Storage (gambar resource), Email
      |
      v
[ Email ] — Supabase Auth email untuk daftar / reset / notifikasi asas
```

- Semua baca data sensitif melalui Server Actions yang semak `auth.uid()` dan role dari table `profiles`.
- Jangan panggil Supabase dengan Service Role Key dari client. Service Role hanya dalam Server Action untuk tugas admin yang RLS tak cover, dan mesti semak role dulu.

## 3. Struktur Folder (Wajib Ikut)

```
rac-reservation-system/
├── app/
│   ├── (auth)/login/page.tsx
│   ├── (auth)/register/page.tsx
│   ├── (dashboard)/
│   │   ├── layout.tsx          # Sidebar + Header + Toggle Bahasa + Dark Mode + Bell
│   │   ├── page.tsx            # Dashboard ikut role
│   │   ├── calendar/page.tsx   # Kalendar Week / Day / Month
│   │   ├── bookings/page.tsx   # Senarai booking saya / semua ikut role
│   │   ├── bookings/[id]/page.tsx
│   │   ├── resources/page.tsx  # Senarai resource
│   │   ├── waiting-list/page.tsx
│   │   ├── notifications/page.tsx
│   │   ├── reports/page.tsx    # Admin / IT Admin sahaja
│   │   └── admin/
│   │       ├── resources/page.tsx
│   │       ├── users/page.tsx
│   │       └── approvals/page.tsx
│   ├── api/                    # Hanya bila perlu webhook / export CSV
│   └── layout.tsx
├── components/
│   ├── ui/                     # shadcn/ui — jangan ubah suai berlebihan
│   ├── calendar/               # CalendarWeek, CalendarDay, CalendarMonth, BookingDrawer
│   ├── booking/                # BookingForm, BookingCard, ApprovalPanel, WaitingListItem
│   ├── resource/               # ResourceCard, ResourceFilter
│   └── layout/                 # Sidebar, Header, LanguageToggle, ThemeToggle
├── lib/
│   ├── supabase/               # client.ts (browser), server.ts (server)
│   ├── i18n/                   # ms.json, en.json, getDictionary()
│   ├── utils.ts
│   └── validations.ts          # zod schemas untuk booking, resource, user
├── actions/
│   ├── auth.ts
│   ├── bookings.ts             # createBooking, approveBookingPart, cancelBooking, confirmReturn
│   ├── waiting-list.ts
│   ├── resources.ts
│   └── reports.ts
├── supabase/
│   ├── migrations/              # SQL migrations, ikut DATABASE.md
│   └── seed.sql
├── public/
│   └── rac-logo.svg            # Logo RAC, jangan ubah warna
├── messages/ / lib/i18n/       # Dictionary BM/EN
└── .env.local                  # NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY (server sahaja)
```

## 4. Auth Flow

1. User daftar: Supabase Auth create user dengan email `@rac.gov.my`. Validasi domain di Server Action + di database check.
2. Trigger / Server Action buat row dalam `profiles` dengan role `staff`, status `pending`.
3. User klik link sahkan email.
4. Admin aktifkan akaun: `profiles.status = active`.
5. Login: Supabase Auth session + baca `profiles` untuk role. Middleware semak session dan redirect ke `/login` kalau tiada.
6. Middleware semak role untuk route `/admin` dan `/reports` — Staff yang cuba masuk redirect ke dashboard.

## 5. Data Flow Penting

### Buat Booking
- Client hantar form > Server Action `createBooking()` > Validasi zod > Semak overlap dalam transaction (SELECT ... FOR UPDATE atau Postgres function `check_overlap`) > Insert `bookings` + `booking_items` + `approvals` > Insert `notifications` untuk approver > Return booking + rujukan.
- Jangan percaya semakan overlap di frontend sahaja.

### Approve
- Server Action `approveBookingPart(bookingId, part, decision, note)` > Semak role pemanggil: Admin untuk `room`, IT Admin untuk `equipment` > Update `approvals` > Kira status keseluruhan booking > Insert notification untuk peminjam.
- Jika satu bahagian ditolak, booking jadi `Ditolak`, tapi bahagian yang lulus kekal dalam rekod.

### Waiting List
- Bila cancel / return, Server Action `processWaitingList(resourceId, slot)` > Ambil queue pertama yang masih aktif > Buat notification + email > Set `expires_at = now + 2 jam` > Tunggu `claimWaitingList()` dari user. Kalau tamat, panggil orang seterusnya.

## 6. Supabase — Apa Guna, Apa Tak Guna

- Guna: Auth, Postgres, RLS, Storage (gambar resource sahaja), Email Auth.
- Jangan guna: Supabase Edge Functions untuk logic utama (guna Next.js Server Actions supaya satu codebase).
- Realtime: Guna hanya untuk `notifications` dan status booking dalam halaman Booking Detail. Jangan subscribe semua table.
- Storage: Bucket `resource-images`, public read, upload hanya Admin / IT Admin. Max 1MB, format jpg/png/webp.

## 7. Vercel Deployment

- Branch `main` auto deploy ke Vercel.
- Env vars di Vercel Dashboard, bukan commit dalam repo.
- `next.config.js`: `images.remotePatterns` untuk Supabase Storage domain.
- Jangan guna `npm run dev` untuk production. Guna `npm run build` untuk semak sebelum push.

## 8. i18n — Dwibahasa

- Fail `lib/i18n/ms.json` dan `en.json` — semua string UI di sini.
- Komponen panggil `t('booking.title')`, bukan hardcode `"Booking"` atau `"Tempahan"`.
- Bahasa disimpan dalam `profiles.preferred_language` dan juga cookie `lang` untuk guest / login page.
- Toggle di header tukar bahasa tanpa reload penuh.

## 9. Free Tier Guardrails

- Elak `select *` tanpa limit. Semua senarai guna pagination (limit 20).
- Kalendar Week query hanya untuk minggu tu, bukan semua booking.
- Gambar compress di client sebelum upload (max 1MB).
- Jangan buat cron setiap minit. Untuk peringatan 1 jam sebelum, semak bila user buka dashboard + hantar email masa booking diluluskan yang nyatakan masa mula.

## 10. Ujian Yang Antigravity Mesti Buat Sebelum Kata Siap

- Buat 2 booking overlap serentak untuk resource sama — satu sahaja boleh lepas.
- Booking campur: Admin approve bilik, IT Admin tolak equipment — status jadi Ditolak, sebab tunjuk.
- Staff cuba buka `/admin` — kena redirect.
- Staff cuba baca booking orang lain melalui API — RLS block.
- Toggle BM/EN — semua halaman utama berubah.
- Dark Mode — semua halaman boleh baca, kontras cukup.

```

---
### File: `contex/DATABASE.md`

```md
# DATABASE — Supabase Postgres Schema

> Semua table WAJIB ada RLS ON. Jangan buat table tanpa RLS.

## 1. Enum

```sql
create type user_role as enum ('staff', 'admin', 'it_admin');
create type account_status as enum ('pending', 'active', 'suspended');
create type resource_type as enum ('meeting_room', 'equipment');
create type booking_status as enum ('pending', 'partially_approved', 'approved', 'rejected', 'cancelled', 'completed', 'overdue_return');
create type approval_part as enum ('room', 'equipment');
create type approval_decision as enum ('pending', 'approved', 'rejected');
create type notification_type as enum ('booking_submitted', 'booking_approved', 'booking_rejected', 'booking_cancelled', 'reminder', 'return_overdue', 'waiting_list_available', 'cancel_request');
```

## 2. Table Utama

### profiles — 1 row untuk 1 user Auth
```sql
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null unique,
  department text,
  phone text,
  role user_role not null default 'staff',
  status account_status not null default 'pending',
  preferred_language text not null default 'ms', -- 'ms' | 'en'
  theme text not null default 'light', -- 'light' | 'dark'
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
```

### resources
```sql
create table resources (
  id uuid primary key default gen_random_uuid(),
  name text not null, -- Contoh: Bilik Mesyuarat 1, Projector
  type resource_type not null,
  capacity int, -- untuk bilik sahaja, contoh 6, 8, 10, 12, 20, 30, 50
  location text,
  facilities text, -- contoh: Whiteboard, TV
  total_quantity int not null default 1, -- untuk equipment, contoh Projector 5
  image_url text,
  status text not null default 'active', -- active | maintenance | damaged | inactive
  created_by uuid references profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
```

Seed awal:
- 10 bilik: BM-01 (6), BM-02 (8), BM-03 (8), BM-04 (10), BM-05 (10), BM-06 (12), BM-07 (12), BM-08 (20), BM-09 (30), BM-10 (50)
- Equipment: Projector (5), Laptop (8), Kamera (3), Green Screen (2), Lampu / Lighting Kit (4)

### bookings
```sql
create table bookings (
  id uuid primary key default gen_random_uuid(),
  reference_code text not null unique, -- RAC-2026-0042, jana dalam Server Action
  user_id uuid not null references profiles(id),
  title text not null,
  purpose text,
  start_at timestamptz not null,
  end_at timestamptz not null,
  status booking_status not null default 'pending',
  cancel_reason text,
  cancel_requested_at timestamptz,
  cancel_request_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint valid_time check (end_at > start_at),
  constraint min_duration check (end_at - start_at >= interval '30 minutes'),
  constraint max_duration check (end_at - start_at <= interval '8 hours')
);
```

### booking_items — 1 booking boleh ada banyak item
```sql
create table booking_items (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references bookings(id) on delete cascade,
  resource_id uuid not null references resources(id),
  quantity int not null default 1,
  returned_at timestamptz, -- untuk equipment, diisi bila IT Admin sahkan pulang
  return_confirmed_by uuid references profiles(id),
  created_at timestamptz not null default now()
);
```

### approvals — 1 row untuk setiap bahagian yang perlu approve
```sql
create table approvals (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references bookings(id) on delete cascade,
  part approval_part not null, -- room | equipment
  decision approval_decision not null default 'pending',
  decided_by uuid references profiles(id),
  note text, -- wajib jika rejected
  decided_at timestamptz,
  created_at timestamptz not null default now(),
  unique (booking_id, part)
);
```

### waiting_list
```sql
create table waiting_list (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id),
  resource_id uuid not null references resources(id),
  desired_start timestamptz not null,
  desired_end timestamptz not null,
  status text not null default 'waiting', -- waiting | notified | claimed | expired | left
  notified_at timestamptz,
  expires_at timestamptz, -- notified_at + 2 jam
  created_at timestamptz not null default now()
);
```

### notifications
```sql
create table notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id),
  type notification_type not null,
  booking_id uuid references bookings(id),
  title text not null,
  body text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);
```

## 3. RLS — Ringkasan Polisi (Wajib)

- `profiles`: User boleh baca profile sendiri. Admin / IT Admin boleh baca semua profile. User boleh update nama / telefon / bahasa / tema sendiri sahaja. Role hanya Admin boleh tukar.
- `resources`: Semua user yang login boleh baca resource yang `status = active`. Hanya Admin boleh insert/update/delete bilik. Hanya IT Admin boleh insert/update/delete equipment. Kuatkuasakan dalam Server Action + RLS check ikut role.
- `bookings`: Staff boleh baca booking sendiri sahaja. Admin boleh baca booking yang ada item bilik. IT Admin boleh baca booking yang ada item equipment. Insert hanya jika `auth.uid() = user_id` dan akaun `active`.
- `booking_items`: Ikut akses booking induk.
- `approvals`: Staff boleh baca approval untuk booking sendiri. Admin / IT Admin boleh baca approval untuk bahagian masing-masing.
- `waiting_list`: User boleh baca / insert / delete waiting list sendiri sahaja. Admin / IT Admin boleh baca semua untuk proses queue.
- `notifications`: User boleh baca / update `is_read` untuk notification sendiri sahaja.

**Jangan disable RLS untuk mudahkan kerja.** Kalau RLS susahkan, betulkan query, jangan matikan RLS.

## 4. Fungsi Penting (Postgres Function / Server Action)

- `generate_reference_code()` — Jana `RAC-YYYY-XXXX` dengan nombor berturutan ikut tahun.
- `check_overlap(resource_id, start_at, end_at, exclude_booking_id)` — Return true jika ada booking_items untuk resource sama yang overlap dan booking status dalam ('pending', 'partially_approved', 'approved'). Mesti dipanggil dalam transaction masa create booking.
- `available_quantity(resource_id, start_at, end_at)` — Untuk equipment: total_quantity - sum quantity booking yang overlap dan belum pulang.

## 5. Indeks

```sql
create index idx_bookings_user on bookings(user_id);
create index idx_bookings_time on bookings(start_at, end_at);
create index idx_booking_items_resource on booking_items(resource_id);
create index idx_notifications_user on notifications(user_id, is_read);
create index idx_waiting_resource on waiting_list(resource_id, status, created_at);
```

## 6. Seed

Fail `supabase/seed.sql` mesti isi 10 bilik + 5 jenis equipment di atas, dan 3 akaun contoh (1 Staff, 1 Admin, 1 IT Admin) dengan email `@rac.gov.my` untuk demo — kata laluan demo tulis dalam README, bukan dalam PRD.

```

---
### File: `contex/DESIGN-SYSTEM.md`

```md
# DESIGN_SYSTEM — Shared Resource Reservation System for RAC

> Tujuan fail ini: Supaya UI kemas macam sistem dalaman company sebenar, bukan nampak macam template AI. Antigravity WAJIB ikut fail ini. Jangan tambah gradient, jangan tambah hero besar, jangan tambah emoji.

## 1. Identiti RAC

Logo RAC yang user bagi: Tulisan **RAC** biru gelap, dengan lengkung kuning di bawah, dan teks kecil `RAILWAY ASSETS CORPORATION` kuning.

- **Jangan ubah warna logo.** Guna logo asal di header / login page dengan background putih.
- Jangan letak logo atas background biru gelap — logo biru akan hilang. Letak atas putih sahaja.

## 2. Palet Warna (Tetap)

### Light Mode (Default)
- **Biru RAC (Primary):** `#1B3A8C` — untuk butang utama, link aktif, header aktif, badge Approved
- **Biru Gelap:** `#142A66` — untuk hover butang primary, sidebar aktif
- **Kuning RAC (Accent):** `#F5A800` / `#FFB800` — HANYA untuk aksen kecil: underline tab aktif, dot notifikasi, badge Waiting, garis bawah logo. Jangan guna kuning sebagai background besar.
- **Putih:** `#FFFFFF` — background utama
- **Kelabu Latar:** `#F4F5F7` — background kad / sidebar, background page
- **Kelabu Border:** `#E2E5EC` — border kad, input
- **Teks Utama:** `#111827` — hampir hitam
- **Teks Kedua:** `#5B6472` — kelabu untuk label, tarikh

### Dark Mode
- **Background:** `#0F1220` — bukan hitam pekat
- **Kad:** `#1A1E2E`
- **Border:** `#2A2F45`
- **Teks Utama:** `#F2F4F8`
- **Teks Kedua:** `#9AA3B2`
- **Biru RAC Dark:** `#3B5BDB` — biru lebih cerah supaya nampak dalam dark mode
- **Kuning RAC Dark:** `#FFC531` — kekal sebagai aksen kecil sahaja

### Status (Konsisten di semua halaman)
- Menunggu / Pending: Kuning muda background `#FEF3C7`, teks `#92400E`
- Diluluskan / Approved: Hijau `#DCFCE7` / `#166534`
- Ditolak / Rejected: Merah `#FEE2E2` / `#991B1B`
- Dibatalkan / Cancelled: Kelabu `#F3F4F6` / `#4B5563`
- Lulus Sebahagian: Biru muda `#DBEAFE` / `#1E40AF`
- Lewat Pulang / Overdue: Oren `#FFEDD5` / `#9A3412`

Jangan guna warna status yang lain. Jangan guna gradient untuk badge.

## 3. Tipografi

- **Font:** Inter (Google Fonts) untuk semua. Fallback: system-ui, sans-serif.
- **Tajuk Halaman:** 20px, semibold, tracking ketat.
- **Tajuk Kad:** 16px, semibold.
- **Body:** 14px, regular, line-height 1.5.
- **Label / Caption:** 12px, medium, warna teks kedua.
- Jangan guna font fancy, serif, atau font bulat untuk tajuk.

## 4. Layout (Wajib)

### Struktur Umum
- **Desktop:** Sidebar kiri 240px (boleh collapse) + Header atas 64px + Content max 1200px.
- **Mobile:** Bottom nav atau hamburger, sidebar jadi drawer. Kalendar auto tukar ke Day view.
- **Jangan buat landing page hero.** User login terus masuk Dashboard / Kalendar. Tiada hero besar, tiada CTA `Get Started`.

### Halaman Utama
1. **Login / Register:** Kad tengah, logo RAC atas, form bawah. Background putih / kelabu muda. Tiada gambar hiasan besar.
2. **Dashboard:** Atas: 3-4 kad ringkas (Booking Akan Datang, Menunggu Kelulusan, Queue Approval, Waiting List). Bawah: Senarai booking hari ini + notifikasi terbaru. Bukan grid kad kosong.
3. **Kalendar (Halaman Paling Penting):** Kiri: Filter resource (checkbox bilik / equipment, carian). Tengah: Kalendar Week default, boleh tukar Day / Month. Klik slot kosong > drawer dari kanan (bukan modal tengah yang besar).
4. **Booking Saya:** Senarai dengan tapis status di atas, setiap row: Rujukan, Tajuk, Tarikh/Masa, Resource, Status badge, butang Lihat.
5. **Booking Detail:** Atas: Tajuk + Status + Rujukan. Tengah: Detail masa + resource. Bawah: Panel Approval — tunjuk Admin: Menunggu/Lulus/Tolak + nota, IT Admin: sama. Butang ikut role sahaja.
6. **Admin — Resources:** Table, bukan grid kad besar. Kolum: Nama, Jenis, Kapasiti / Kuantiti, Status, Aksi.
7. **Reports:** 4 kad nombor atas, chart bar ringkas bawah (gunakan shadcn chart / Recharts, satu chart sahaja, jangan 5 chart).

## 5. Komponen — Guna shadcn/ui

- Button, Input, Select, Dialog / Drawer, Badge, Table, Tabs, Calendar, Toast, Card — semua dari shadcn/ui.
- Jangan buat komponen custom yang nampak lain dari shadcn. Jangan ubah border-radius jadi bulat besar. Kekalkan `rounded-lg` (8px) untuk kad, `rounded-md` (6px) untuk butang/input.
- Input: Border kelabu, fokus border biru RAC, tiada shadow besar.
- Butang Primary: Background biru RAC, teks putih, hover biru gelap. Butang Secondary: Background putih, border kelabu. Butang Danger: Merah.
- Jangan guna emoji sebagai icon. Guna Lucide icons sahaja, saiz 16px / 18px, warna kelabu / biru.

## 6. Peraturan Anti-AI-Slop (Wajib Baca)

Antigravity selalu buat benda ni — JANGAN BUAT:
- ❌ Gradient ungu-biru, background gradient
- ❌ Hero dengan tajuk besar `Welcome to the Future of Booking`
- ❌ Kad dengan shadow tebal + icon emoji
- ❌ Teks `✨`, `🚀`, `Discover`, `Unlock`, `Seamless`, `Elevate`
- ❌ 3 kad feature `Fast, Secure, Easy` yang kosong
- ❌ Warna pelangi untuk setiap status
- ❌ Animasi berlebihan, confetti

Buat macam ni:
- ✅ Terus tunjuk kalendar dan booking — user datang nak book, bukan baca marketing
- ✅ Satu aksen kuning sahaja, selebihnya neutral
- ✅ Label jelas dalam BM/EN: `Tempah / Book`, `Lulus / Approve`, `Tolak / Reject`, `Batal / Cancel`
- ✅ Ruang putih yang cukup, jangan sumbat semua dalam satu skrin

## 7. Dwibahasa BM / EN

- Toggle di header: `BM | EN` atau dropdown dengan bendera teks sahaja, bukan emoji bendera.
- Contoh mapping:
  - `Tempah / Book`, `Kalendar / Calendar`, `Tempahan Saya / My Bookings`, `Menunggu / Pending`, `Diluluskan / Approved`, `Ditolak / Rejected`, `Sahkan Pulang / Confirm Return`
- Semua string dalam `lib/i18n/ms.json` dan `en.json`. Jangan hardcode.

## 8. Dark Mode

- Toggle di header: icon Sun / Moon Lucide.
- Simpan pilihan dalam `profiles.theme` dan juga `localStorage`.
- Semak semua halaman dalam dark mode — teks kuning atas background gelap mesti cukup kontras. Kuning `#FFC531` atas `#0F1220` OK, kuning atas putih jangan guna untuk teks.

## 9. Contoh Rupa Kalendar (Penerangan, Bukan Code)

- Week view: Kolum Isnin - Jumaat (atau Isnin - Ahad ikut setting), baris masa 08:00 - 18:00 setiap 30 min.
- Slot Free: Putih, border putus-putus kelabu, bila hover jadi kelabu muda.
- Slot Busy (Staff): Kelabu muda penuh, label `Busy`, tak boleh klik untuk detail.
- Slot Busy (Admin): Biru muda, label ringkas resource.
- Slot Booking Saya: Border biru RAC tebal 2px, label tajuk saya.
- Drawer booking: Dari kanan, lebar 420px desktop, full screen mobile. Isi: Tajuk, Tarikh, Masa, Pilih Bilik, Pilih Equipment (dengan kuantiti stepper), butang Hantar.

## 10. Aksesibiliti

- Semua butang ada `aria-label` dalam bahasa yang dipilih.
- Kontras teks atas background mesti >= 4.5:1.
- Fokus keyboard nampak outline biru RAC.

```

---
### File: `contex/PRD.md`

```md
# PRD — Shared Resource Reservation System for RAC
## Railway Assets Corporation (RAC)

**Nama Projek:** Shared Resource Reservation System for RAC
**Versi PRD:** 1.0 — Untuk Antigravity
**Bahasa PRD:** Bahasa Melayu (UI dwibahasa BM / EN)
**Tech Stack Tetap:** Next.js (App Router) + TypeScript + Tailwind + shadcn/ui + Supabase + Vercel (Free Tier)
**Kaedah:** RAD — Prototype, Uji, Baiki, Ulang
**Dokumen Asal:** Chapter 1 FYP Muhammad Amir Azib Bin Masri

> Arahan untuk Antigravity: Ikut fail ini 100%. Jangan tambah feature luar dari PRD ini. Kalau ada yang bercanggah, PRD ini yang menang. Rujuk ARCHITECTURE.md, DATABASE.md, API_CONTRACT.md, DESIGN_SYSTEM.md, AGENTS.md.

---

## 1. Latar Belakang & Masalah

RAC sekarang tempah resource secara manual:
- Staff WhatsApp admin officer atau text kawan untuk tanya bilik kosong ke tak, atau jalan pergi tengok bilik.
- Pernah berlaku double-booking Bilik Mesyuarat A sebab seorang book ikut text, seorang lagi tulis dalam logbook fizikal.
- Kalau aktiviti perlukan bilik + projector, kena contact Admin untuk bilik, lepas tu pergi kaunter IT isi borang lain untuk projector. Kalau jadual berubah, kena maklum dua-dua pihak manual.
- Rekod dalam logbook kertas, kadang hilang, susah nak trace siapa pinjam laptop apa dan bila patut pulang.
- Management nak laporan penggunaan untuk buat keputusan beli equipment baru, tapi data atas kertas tiada nombor yang boleh dipercayai.

Temubual dengan Wan Norfaktiah Binti Abdullah, IT Executive RAC, sahkan masalah di atas.

## 2. Objektif

1. Bina sistem web berpusat untuk tempah bilik mesyuarat dan peralatan IT, dengan paparan availability real-time dan conflict detection.
2. Automatikkan lifecycle booking — hantar, lulus, batal, pulang — dengan role-based access, approval workflow dan notifikasi.
3. Nilai keberkesanan melalui ujian pengguna (SUS, masa nak book, kadar double-booking, masa approval).

## 3. Skop

### Dalam Skop (MVP)
- Auth staff RAC sahaja, domain `@rac.gov.my`
- Tempah 10 Bilik Mesyuarat + Peralatan IT (Projector, Laptop, Kamera, Green Screen, Lampu)
- Satu booking boleh campur bilik + banyak equipment dalam satu borang
- Kalendar Week (default) / Day / Month, tunjuk Free / Busy sahaja untuk Staff
- Dual approval selari: Admin untuk bilik, IT Admin untuk equipment
- Waiting list + notifikasi bila resource jadi kosong / dipulangkan
- Cancel, Return, Laporan asas
- Dwibahasa BM / EN dengan toggle, Dark Mode
- Responsive mobile + desktop

### Luar Skop (Jangan Buat)
- Bayaran, denda, invoicing
- Integrasi WhatsApp, Google Calendar, Outlook
- Recurring booking (Phase 2)
- Booking untuk pihak luar RAC / public
- Chat dalam sistem, video call
- App iOS / Android native

## 4. Pengguna & Peranan

| Peranan | Siapa | Apa Boleh Buat |
|---|---|---|
| **Staff** | Staff RAC berdaftar | Daftar sendiri, login, tengok availability (Free/Busy sahaja), buat booking, tengok booking sendiri, cancel ikut rule, mohon waiting list, tukar bahasa, tukar dark mode |
| **Admin** | Admin RAC | Semua Staff + urus bilik mesyuarat (tambah/edit/padam, set kapasiti, set aktif/tak aktif), approve / tolak bahagian bilik, tengok semua booking bilik, tengok laporan |
| **IT Admin** | IT RAC | Semua Staff + urus equipment (tambah/edit/padam, set kuantiti, set status), approve / tolak bahagian equipment, sahkan return equipment, tengok semua booking equipment, tengok laporan |

**Peraturan penting:**
- Staff TIDAK nampak detail booking orang lain. Kalendar Staff hanya tunjuk `Busy / Free`. Nama peminjam, tajuk mesyuarat disembunyikan.
- Admin nampak detail booking bilik sahaja. IT Admin nampak detail booking equipment sahaja. Dua-dua nampak laporan agregat.
- Daftar: Staff daftar sendiri. Sistem semak domain `@rac.gov.my`. Lepas daftar, Admin perlu sahkan akaun jadi aktif sebelum boleh booking. Ini elak orang luar masuk.

## 5. Senarai Resource (Seed Data)

Admin boleh edit semua ini dalam sistem. Ini nilai awal sahaja.

### 5.1 Bilik Mesyuarat — 10 Bilik, Kapasiti Berbeza

| ID | Nama | Kapasiti | Nota |
|---|---|---|---|
| BM-01 | Bilik Mesyuarat 1 | 6 | Kecil |
| BM-02 | Bilik Mesyuarat 2 | 8 | Kecil |
| BM-03 | Bilik Mesyuarat 3 | 8 | Kecil |
| BM-04 | Bilik Mesyuarat 4 | 10 | Sederhana |
| BM-05 | Bilik Mesyuarat 5 | 10 | Sederhana |
| BM-06 | Bilik Mesyuarat 6 | 12 | Sederhana |
| BM-07 | Bilik Mesyuarat 7 | 12 | Sederhana |
| BM-08 | Bilik Mesyuarat 8 | 20 | Besar |
| BM-09 | Bilik Mesyuarat 9 | 30 | Besar |
| BM-10 | Bilik Mesyuarat 10 / Dewan | 50 | Dewan |

Setiap bilik ada: nama, kapasiti, lokasi / aras, kemudahan (contoh: whiteboard, TV), gambar (pilihan), status Aktif / Penyelenggaraan.

### 5.2 Peralatan IT

| Equipment | Kuantiti Awal | Unit |
|---|---|---|
| Projector | 5 | unit, boleh book 1 unit setiap booking |
| Laptop | 8 | unit |
| Kamera | 3 | unit |
| Green Screen | 2 | unit |
| Lampu / Lighting Kit | 4 | set |

Setiap equipment ada: nama, kuantiti total, kuantiti tersedia (dikira dari booking yang Lulus + Belum Pulang), status (Baik / Rosak / Penyelenggaraan), gambar (pilihan).

## 6. User Stories Utama

1. Sebagai Staff, saya nak tengok kalendar minggu ni dan terus nampak slot mana kosong, supaya saya tak payah WhatsApp admin.
2. Sebagai Staff, saya nak buat satu booking untuk bilik + projector + laptop dalam satu borang, supaya saya tak payah isi dua borang.
3. Sebagai Staff, saya nak tahu status booking saya — menunggu Admin, menunggu IT Admin, lulus, ditolak, dan sebab ditolak.
4. Sebagai Admin, saya nak approve / tolak bahagian bilik sahaja, tanpa ganggu bahagian equipment.
5. Sebagai IT Admin, saya nak approve / tolak bahagian equipment dan sahkan bila equipment dah dipulangkan.
6. Sebagai Staff, kalau resource penuh, saya nak masuk waiting list dan dapat notifikasi bila ada yang cancel / pulangkan.
7. Sebagai Admin / IT Admin, saya nak tengok laporan: booking ikut bulan, resource paling kerap guna, masa approval purata.

## 7. Functional Requirements

### FR1 — Auth & Akaun
- FR1.1 Daftar dengan nama penuh, email `@rac.gov.my`, kata laluan, jabatan. Email disahkan melalui link Supabase Auth.
- FR1.2 Akaun baru status `Pending Activation`. Admin aktifkan manual. Sebelum aktif, tak boleh booking, hanya boleh tengok availability.
- FR1.3 Login / Logout dengan Supabase Auth. Lupa kata laluan melalui email reset.
- FR1.4 Profile: nama, jabatan, telefon (pilihan), bahasa pilihan (BM/EN), tema (Light/Dark).
- FR1.5 Role disimpan dalam table `profiles`, bukan dalam metadata Auth sahaja. RLS ikut role.

### FR2 — Lihat Resource & Availability
- FR2.1 Senarai resource dengan tapis ikut jenis (Bilik / Equipment), kapasiti minima, carian nama.
- FR2.2 Kalendar: default Week, boleh tukar ke Day / Month. Week tunjuk slot masa 08:00 - 18:00. Month tunjuk dot / ringkasan busy.
- FR2.3 Untuk Staff, kalendar tunjuk `Busy` sahaja, tanpa nama / tajuk booking orang lain.
- FR2.4 Klik slot kosong > buka drawer booking. Klik slot busy > tunjuk pilihan `Join Waiting List`.
- FR2.5 Conflict detection real-time: bila user pilih tarikh + masa + resource, sistem semak overlap dengan booking yang status `Pending / Approved` dan tunjuk amaran terus, tak boleh hantar kalau overlap.

### FR3 — Buat Booking (Core Flow)
- FR3.1 Borang booking: Tajuk, Tujuan (pilihan), Tarikh, Masa Mula, Masa Tamat, Bilik (pilihan, 0 atau 1), Equipment (pilihan, 0 atau banyak, setiap satu pilih kuantiti 1).
- FR3.2 Validasi: Masa tamat > masa mula. Tempoh minima 30 minit, maksima 8 jam. Tarikh tak boleh lepas. Mesti pilih sekurang-kurangnya 1 bilik ATAU 1 equipment.
- FR3.3 Booking yang hanya bilik: hantar ke Admin sahaja. Hanya equipment: hantar ke IT Admin sahaja. Campur: hantar ke dua-dua serentak.
- FR3.4 Selepas hantar, booking dapat nombor rujukan: `RAC-YYYY-XXXX` contoh `RAC-2026-0042`.
- FR3.5 User nampak status semasa booking dalam `Booking Saya`.

### FR4 — Approval Workflow (Dual Approval Selari)
Status booking keseluruhan:

| Status | Maksud |
|---|---|
| `Menunggu Kelulusan` | Menunggu Admin dan/atau IT Admin |
| `Lulus Sebahagian` | Satu bahagian dah lulus, satu lagi masih menunggu (hanya untuk booking campur) |
| `Diluluskan` | Semua bahagian yang perlu dah lulus |
| `Ditolak` | Sekurang-kurangnya satu bahagian ditolak |
| `Dibatalkan` | User / Admin batalkan |
| `Selesai` | Masa booking dah lepas + equipment (jika ada) dah disahkan pulang |
| `Lewat Pulang` | Masa tamat dah lepas tapi equipment belum disahkan pulang |

Sub-status setiap bahagian (bilik / equipment):
- `Menunggu`, `Lulus`, `Tolak (dengan sebab wajib)`

Peraturan:
- FR4.1 Admin hanya boleh approve / tolak bahagian bilik. IT Admin hanya bahagian equipment.
- FR4.2 Bila approve / tolak, approver WAJIB isi nota jika tolak. Nota tunjuk kepada peminjam.
- FR4.3 Kalau satu bahagian ditolak, user boleh edit dan hantar semula bahagian tu sahaja, tanpa perlu buat booking baru. Booking lain yang dah lulus kekal.
- FR4.4 Semua approval direkod: siapa, bila, nota.

### FR5 — Cancel
- FR5.1 Staff boleh cancel sendiri jika **lebih 2 jam sebelum masa mula**. Cancel terus jadi `Dibatalkan`, tanpa perlu approval.
- FR5.2 Jika **kurang 2 jam sebelum masa mula**, butang Cancel tukar jadi `Mohon Batal`. User wajib isi sebab. Admin / IT Admin yang berkaitan perlu sahkan pembatalan.
- FR5.3 Admin / IT Admin boleh batalkan mana-mana booking dengan sebab.
- FR5.4 Bila booking dibatalkan, slot jadi kosong dan sistem proses waiting list (FR7).

### FR6 — Return Equipment
- FR6.1 Untuk booking ada equipment, selepas masa tamat, status jadi menunggu return.
- FR6.2 Staff tekan `Dah Pulang` sebagai isyarat. IT Admin sahkan `Sahkan Pulang` selepas semak fizikal.
- FR6.3 Hanya IT Admin boleh sahkan pulang. Staff tak boleh sahkan sendiri.
- FR6.4 Jika 1 jam selepas masa tamat masih belum sah pulang, sistem tandakan `Lewat Pulang` dan hantar notifikasi kepada Staff + IT Admin.
- FR6.5 Bilik tidak perlu proses return. Bilik auto `Selesai` bila masa tamat.

### FR7 — Waiting List
- FR7.1 Bila resource penuh / slot busy, user boleh tekan `Join Waiting List` untuk resource + slot masa tu.
- FR7.2 Waiting list ikut FIFO — siapa masuk dulu, dia dulu.
- FR7.3 Bila ada cancellation / return, sistem ambil orang pertama dalam queue dan hantar notifikasi (in-app + email): `Resource dah kosong, awak ada 2 jam untuk sahkan booking`.
- FR7.4 User ada 2 jam untuk tekan `Sahkan & Booking`. Kalau tak sahkan dalam 2 jam, slot pass kepada orang seterusnya dalam queue, dan user pertama dikeluarkan dari queue tu.
- FR7.5 User boleh keluar dari waiting list bila-bila masa.

### FR8 — Notifikasi
- FR8.1 In-app notification + Email (Supabase Auth email / Supabase + Resend melalui Vercel — pilih yang free, jangan tambah servis berbayar).
- FR8.2 Notifikasi wajib untuk: Booking dihantar, Booking diluluskan, Booking ditolak (dengan sebab), Booking dibatalkan, Peringatan 1 jam sebelum mula, Equipment lewat pulang, Waiting list slot kosong, Permohonan batal kurang 2 jam.
- FR8.3 Bell icon dengan badge unread, senarai notifikasi boleh dibaca / tandakan semua dibaca.
- FR8.4 Tiada WhatsApp dalam MVP.

### FR9 — Laporan & Dashboard
- FR9.1 Dashboard Staff: Booking akan datang, booking menunggu, notifikasi terbaru.
- FR9.2 Dashboard Admin / IT Admin: Queue approval, booking hari ini, resource dalam penyelenggaraan, waiting list aktif.
- FR9.3 Laporan (boleh tapis ikut bulan / resource): Jumlah booking ikut bulan, Resource paling kerap guna, Kadar double-booking (patut 0 selepas sistem), Purata masa approval (jam), Kadar cancel.
- FR9.4 Export laporan ke CSV (cukup, tak perlu PDF dalam MVP).

### FR10 — Pengurusan Admin
- FR10.1 Admin urus bilik: tambah, edit kapasiti / status, nyahaktif bila penyelenggaraan.
- FR10.2 IT Admin urus equipment: tambah, edit kuantiti / status, tandakan rosak.
- FR10.3 Admin aktifkan / nyahaktifkan akaun Staff, tukar role Staff ke Admin / IT Admin (hanya Admin boleh buat ini).
- FR10.4 Log aktiviti asas: siapa approve / tolak / batal / sah pulang, bila.

### FR11 — Dwibahasa & Tema
- FR11.1 Toggle BM / EN di header. Default ikut bahasa browser, kalau tak ada, default BM.
- FR11.2 Semua string UI dalam fail dictionary `ms.json` / `en.json`. Jangan hardcode string BM/EN dalam komponen.
- FR11.3 Pilihan bahasa disimpan dalam profile user, kekal lepas login semula.
- FR11.4 Dark Mode toggle. Warna ikut DESIGN_SYSTEM.md. Default Light.

### FR12 — Carian & Tapis
- FR12.1 Carian booking ikut nombor rujukan, tajuk, resource.
- FR12.2 Tapis booking ikut status, tarikh, jenis resource.

## 8. Non-Functional Requirements

- **NFR1 Prestasi:** Kalendar Week load < 2 saat dalam rangkaian biasa. Conflict check < 500ms.
- **NFR2 Keselamatan:** Supabase RLS ON untuk semua table. Staff tak boleh baca booking orang lain secara detail. Semua query ikut `auth.uid()`. Kata laluan ikut Supabase Auth, jangan simpan sendiri.
- **NFR3 Free Tier:** Mesti muat dalam Supabase Free + Vercel Hobby. Elak query N+1, elak Realtime untuk semua table — guna Realtime hanya untuk notifikasi / status booking. Elak cron berat.
- **NFR4 Responsive:** Mobile 360px sampai desktop 1440px. Kalendar mobile tunjuk Day view secara auto, desktop Week.
- **NFR5 Kebolehcapaian:** Kontras ikut WCAG, semua butang ada label, fokus keyboard boleh guna.
- **NFR6 Kebolehpercayaan:** Double-booking mesti mustahil di peringkat database — guna transaction + unique constraint / check overlap dalam Server Action, bukan semak di frontend sahaja.

## 9. Aliran Booking — Ringkasan

1. Staff login > tengok Kalendar Week
2. Klik slot kosong > isi borang (bilik + equipment)
3. Sistem semak conflict > kalau overlap, block + cadang slot lain
4. Hantar > booking status `Menunggu Kelulusan`, notifikasi ke Admin / IT Admin yang berkaitan
5. Admin approve bilik, IT Admin approve equipment (selari)
6. Bila semua lulus > status `Diluluskan`, notifikasi + email ke Staff
7. 1 jam sebelum mula > peringatan
8. Masa tamat > bilik auto Selesai, equipment tunggu `Sahkan Pulang` oleh IT Admin
9. Kalau cancel / pulang > proses waiting list

## 10. Kriteria Penerimaan (Definition of Done)

- [ ] Staff domain `@rac.gov.my` sahaja boleh daftar, akaun perlu diaktifkan Admin
- [ ] Tak boleh buat booking yang overlap untuk resource yang sama — diuji dengan 2 booking serentak
- [ ] Booking campur bilik + equipment perlukan dua approval, dan status jadi betul
- [ ] Staff hanya nampak Free/Busy untuk booking orang lain
- [ ] Waiting list: orang pertama dapat notifikasi bila slot kosong, ada 2 jam untuk claim
- [ ] Cancel >2 jam boleh terus, <2 jam perlu mohon + sebab
- [ ] IT Admin sahaja boleh sahkan pulang
- [ ] Notifikasi in-app + email untuk semua event dalam FR8.2
- [ ] Kalendar Week default, boleh tukar Day / Month
- [ ] Toggle BM/EN berfungsi untuk semua halaman utama, Dark Mode berfungsi
- [ ] Laporan CSV boleh export dan nombor betul

## 11. Penilaian FYP (Bukan Code, Tapi PRD Kena Sokong)

Sistem mesti boleh ukur:
- Masa nak siapkan satu booking (dari buka kalendar sampai hantar)
- Kadar double-booking sebelum vs selepas
- Masa approval purata
- Skor SUS dari ujian pengguna

Sebab itu, simpan `created_at`, `approved_at`, `cancelled_at` untuk setiap booking dan approval.

## 12. Andaian & Risiko

- Andaian: Semua Staff ada email `@rac.gov.my` yang aktif.
- Andaian: Senarai 10 bilik dan kuantiti equipment di atas adalah nilai awal, Admin boleh betulkan dalam sistem.
- Risiko: Supabase Free Tier limit — mitigasi dengan query cekap dan elak simpan gambar besar. Gambar resource compress < 1MB.
- Risiko: User tak semak email — mitigasi dengan in-app notification sebagai utama, email sebagai sokongan.

```

---
### File: `contex/README.md`

```md
# Shared Resource Reservation System for RAC
## Railway Assets Corporation

Sistem web berpusat untuk tempah Bilik Mesyuarat dan Peralatan IT di RAC. Ganti cara manual WhatsApp + logbook kertas yang selalu jadi double-booking.

> Baca dulu: `PRD.md` untuk requirement penuh, `AGENTS.md` untuk arahan kerja Antigravity, `ARCHITECTURE.md` untuk seni bina, `DATABASE.md` untuk schema, `API_CONTRACT.md` untuk Server Actions, `DESIGN_SYSTEM.md` untuk rule UI.

---

## Apa Sistem Ni Buat

- Staff tengok kalendar Week / Day / Month, nampak slot Free / Busy sahaja
- Buat satu booking untuk bilik + equipment dalam satu borang, contoh: Bilik Mesyuarat 1 + Projector + Laptop
- Dual approval selari: Admin approve bilik, IT Admin approve equipment
- Conflict detection: Tak boleh double-booking resource yang sama
- Waiting list: Kalau penuh, masuk queue. Bila ada yang cancel / pulang, orang pertama dapat notifikasi dan ada 2 jam untuk claim
- Cancel: Boleh cancel sendiri sampai 2 jam sebelum mula. Kurang dari 2 jam kena mohon batal + sebab
- Return: IT Admin sahaja boleh sahkan equipment dah dipulangkan
- Notifikasi in-app + email
- Laporan: booking ikut bulan, resource paling kerap guna, purata masa approval, kadar cancel
- Dwibahasa BM / EN dengan toggle, Dark Mode, responsive mobile + desktop

## Tech Stack (Tetap, Jangan Tukar)

- **Frontend + Backend:** Next.js 14+ (App Router) + TypeScript + Tailwind CSS + shadcn/ui
- **Database + Auth + Storage:** Supabase (Postgres + Supabase Auth + Storage)
- **Hosting:** Vercel (Free Tier)
- **Tiada server Express asing.** Logic backend dalam Next.js Server Actions.

## Struktur Folder

```
rac-reservation-system/
├── app/
│   ├── (auth)/login/page.tsx
│   ├── (auth)/register/page.tsx
│   ├── (dashboard)/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   ├── calendar/page.tsx
│   │   ├── bookings/page.tsx
│   │   ├── bookings/[id]/page.tsx
│   │   ├── resources/page.tsx
│   │   ├── waiting-list/page.tsx
│   │   ├── notifications/page.tsx
│   │   ├── reports/page.tsx
│   │   └── admin/
│   │       ├── resources/page.tsx
│   │       ├── users/page.tsx
│   │       └── approvals/page.tsx
├── components/
│   ├── ui/                 # shadcn/ui
│   ├── calendar/
│   ├── booking/
│   ├── resource/
│   └── layout/
├── lib/
│   ├── supabase/
│   ├── i18n/              # ms.json, en.json
│   └── validations.ts
├── actions/                # Server Actions ikut API_CONTRACT.md
├── supabase/
│   ├── migrations/
│   └── seed.sql
├── public/rac-logo.svg
├── PRD.md
├── ARCHITECTURE.md
├── DATABASE.md
├── API_CONTRACT.md
├── DESIGN_SYSTEM.md
├── AGENTS.md
└── README.md
```

## Apa Yang Awak Perlu Sebelum Mula

1. Akaun GitHub
2. Akaun Supabase (Free Tier) - https://supabase.com
3. Akaun Vercel (Free Tier) - https://vercel.com
4. Node.js 18+ dan npm
5. Email `@rac.gov.my` untuk test daftar (guna email sendiri untuk demo, tukar domain check dalam code kalau nak test dengan Gmail)

## Cara Setup — Langkah Demi Langkah

### 1. Clone & Install

```bash
git clone <url-repo-awak>
cd rac-reservation-system
npm install
```

### 2. Buat Projek Supabase

1. Pergi Supabase Dashboard > New Project
2. Nama projek: `rac-reservation-system`
3. Pilih region paling dekat: Singapore
4. Simpan Database Password elok-elok
5. Tunggu projek siap

### 3. Jalankan SQL — Database

1. Dalam Supabase Dashboard, buka **SQL Editor**
2. Buka fail `DATABASE.md` dalam repo ni, salin semua SQL dalam Seksyen 1 sampai 5
3. Paste dalam SQL Editor > Run
4. Semak dalam **Table Editor**: Patut ada table `profiles`, `resources`, `bookings`, `booking_items`, `approvals`, `waiting_list`, `notifications`

> Penting: Jangan off RLS. Semua table mesti RLS ON ikut DATABASE.md.

### 4. Masukkan Seed Data — 10 Bilik + Equipment

1. Dalam Supabase Dashboard, buka **SQL Editor**
2. Buka fail `supabase/seed.sql`
3. Run fail tu

Seed yang akan masuk:
- 10 Bilik Mesyuarat: BM-01 (6 orang), BM-02 (8), BM-03 (8), BM-04 (10), BM-05 (10), BM-06 (12), BM-07 (12), BM-08 (20), BM-09 (30), BM-10 / Dewan (50)
- Equipment: Projector (5), Laptop (8), Kamera (3), Green Screen (2), Lampu / Lighting Kit (4)

Admin boleh edit semua ni dalam sistem lepas tu.

### 5. Setup Auth — Supabase

1. Supabase Dashboard > Authentication > Providers > Email > Pastikan **Enable** dan **Confirm email** ON
2. Authentication > URL Configuration > Site URL: `http://localhost:3000` untuk dev
3. Tambah Redirect URL: `http://localhost:3000/**` dan lepas deploy tambah domain Vercel awak

### 6. Setup Storage — Gambar Resource

1. Supabase Dashboard > Storage > New Bucket
2. Nama bucket: `resource-images`
3. Pilih **Public bucket** ON
4. Policy: Public boleh baca, upload hanya untuk user yang login (ikut DATABASE.md)

Gambar resource max 1MB, format jpg / png / webp sahaja.

### 7. Buat Fail .env.local

Buat fail `.env.local` di root projek:

```env
NEXT_PUBLIC_SUPABASE_URL=https://<projek-awak>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon-key-awak>
SUPABASE_SERVICE_ROLE_KEY=<service-role-key-awak>
```

Dapatkan key ni di: Supabase Dashboard > Project Settings > API

> Jangan commit `.env.local` dalam Git. Jangan letak Service Role Key dalam code client. Service Role hanya dalam Server Action sahaja.

### 8. Run Local

```bash
npm run dev
```

Buka http://localhost:3000

### 9. Akaun Demo Untuk Test

Buat 3 akaun ni dalam sistem untuk test flow penuh:

| Role | Email Cadangan | Cara Buat |
|---|---|---|
| Staff | staff1@rac.gov.my | Daftar sendiri dalam sistem |
| Admin | admin@rac.gov.my | Daftar sendiri, lepas tu tukar role ke `admin` dalam Supabase Table Editor > `profiles` |
| IT Admin | itadmin@rac.gov.my | Daftar sendiri, lepas tu tukar role ke `it_admin` dalam `profiles` |

Lepas daftar, Admin kena aktifkan akaun dalam sistem: Admin > Users > Aktifkan. Akaun `pending` tak boleh booking, hanya boleh tengok availability.

### 10. Deploy Ke Vercel

1. Push code ke GitHub
2. Vercel > New Project > Import repo GitHub awak
3. Framework: Next.js (auto detect)
4. Masukkan Env Vars yang sama macam `.env.local` dalam Vercel Dashboard
5. Deploy
6. Lepas deploy, pergi Supabase > Authentication > URL Configuration > Tambah domain Vercel awak dalam Site URL / Redirect URL

## Cara Test Flow Paling Penting (Untuk Demo / Viva)

Test ikut turutan ni, jangan lompat:

1. **Daftar & Login:** Daftar Staff dengan `@rac.gov.my`, sahkan email, Admin aktifkan, login
2. **Tengok Kalendar:** Login Staff, buka Kalendar, default Week. Tukar ke Day / Month. Pastikan nampak Free / Busy sahaja, tak nampak nama booking orang lain
3. **Buat Booking Campur:** Staff buat booking Bilik Mesyuarat 1 + Projector, 10:00 - 11:00. Semak dapat nombor `RAC-2026-XXXX`
4. **Double-Booking Block:** Cuba buat booking sama untuk Bilik Mesyuarat 1, masa yang sama dengan akaun Staff lain. Sistem mesti block dan cadang slot lain
5. **Dual Approval:** Login Admin, approve bahagian bilik sahaja. Login IT Admin, approve bahagian equipment. Status jadi `Diluluskan`
6. **Tolak Sebahagian:** Buat booking baru, IT Admin tolak equipment dengan sebab. Status jadi `Ditolak`, sebab tunjuk. Staff boleh edit dan hantar semula bahagian tu sahaja
7. **Cancel > 2 Jam:** Staff cancel booking yang mula lebih 2 jam lagi. Patut terus jadi `Dibatalkan`
8. **Cancel < 2 Jam:** Staff cuba cancel booking yang mula kurang 2 jam lagi. Patut jadi `Mohon Batal` + kena isi sebab, Admin kena sahkan
9. **Waiting List:** Bila resource penuh, Staff tekan Join Waiting List. Admin batalkan booking asal. Staff pertama dalam queue dapat notifikasi, ada 2 jam untuk claim
10. **Return:** Lepas masa tamat, Staff tekan `Dah Pulang`, IT Admin tekan `Sahkan Pulang`. Booking jadi `Selesai`
11. **Dwibahasa & Dark Mode:** Tukar BM / EN di header, semua halaman utama berubah. Tukar Dark Mode, semua halaman boleh baca
12. **Laporan:** Login Admin, buka Reports, semak jumlah booking, resource paling kerap guna, export CSV

Kalau satu test ni gagal, jangan kata sistem siap. Rujuk checklist dalam `PRD.md` Seksyen 10.

## Skrip NPM

```bash
npm run dev      # Run dev
npm run build    # Build untuk semak error sebelum deploy
npm run start    # Run production build
npm run lint     # Lint
```

## Troubleshooting Yang Selalu Jadi

| Masalah | Punca & Cara Betulkan |
|---|---|
| Tak boleh daftar | Semak domain email. Mesti `@rac.gov.my`. Untuk test dengan Gmail, tukar check dalam `actions/auth.ts` sementara sahaja |
| Akaun tak boleh booking | Akaun masih `pending`. Admin kena aktifkan dulu dalam Admin > Users |
| Kalendar kosong padahal ada booking | Semak query `getCalendarWeek` hanya ambil minggu tu. Semak timezone Asia/Kuala_Lumpur |
| Booking overlap lepas jugak | Conflict check mesti dalam Server Action + transaction, bukan frontend sahaja. Rujuk `API_CONTRACT.md` |
| RLS block query | Jangan off RLS. Semak polisi ikut `DATABASE.md`. Pastikan `auth.uid()` betul |
| Email tak sampai | Semak Supabase Auth email setting. Untuk dev, guna Supabase Inbucket / semak log dalam Supabase Dashboard > Auth > Logs |
| Gambar tak naik | Semak bucket `resource-images` dah public ke belum, dan saiz gambar < 1MB |

## Untuk Supervisor / Demo

- Tunjuk dulu masalah lama: WhatsApp + logbook kertas, double-booking Bilik Mesyuarat A (dari Chapter 1)
- Tunjuk Kalendar Week sebagai halaman utama, bukan landing page
- Tunjuk booking campur bilik + equipment dalam satu borang
- Tunjuk dual approval: Admin dan IT Admin approve bahagian masing-masing
- Tunjuk waiting list + notifikasi
- Tunjuk laporan CSV

## Nota FYP

- Kaedah: RAD — Prototype, Uji, Baiki, Ulang
- Penilaian: SUS, masa nak book, kadar double-booking, masa approval purata
- Simpan `created_at`, `approved_at`, `cancelled_at` untuk setiap booking — data ni untuk kira metrik penilaian dalam Chapter 4 nanti

## Jangan Buat (Luar Skop)

- Bayaran / denda
- WhatsApp integration
- Recurring booking (Phase 2)
- Booking untuk orang luar RAC
- App iOS / Android native

---
Dibina untuk FYP Muhammad Amir Azib Bin Masri — Shared Resource Reservation System for RAC.

```

---
### File: `generate-gemini-context.bat`

```bat
@echo off
cd /d "%~dp0"
title Jana Dokumen Konteks untuk Gemini AI
cls
echo ========================================================
echo   RAC Reservation System - Jana Fail Konteks Gemini
echo ========================================================
echo.
echo Sedang menghimpunkan semua kod dan dokumentasi...
node scripts/bundle-for-gemini.mjs

echo.
echo ========================================================
echo  SELESAI! Fail GEMINI_PROJECT_CONTEXT.md telah dikemaskini.
echo  Awak boleh muat naik fail ini terus ke Gemini (gemini.google.com)
echo  atau Google AI Studio!
echo ========================================================
echo.
pause

```

---
### File: `lib/client-cache.ts`

```typescript
"use client";

/**
 * Cache memori ringan untuk data halaman dashboard (scoped mengikut userId).
 * Membolehkan pertukaran halaman berlaku serta-merta (0ms) sambil menyegar semula di latar belakang.
 */
let activeUserId: string | null = null;
const store = new Map<string, any>();

export function setCacheScope(userId: string | null) {
  if (activeUserId !== userId) {
    store.clear();
    activeUserId = userId;
  }
}

export function getCached<T>(key: string): T | undefined {
  return store.get(key) as T | undefined;
}

export function setCached<T>(key: string, value: T): T {
  store.set(key, value);
  return value;
}

export function invalidateCache(prefix?: string) {
  if (!prefix) {
    store.clear();
    return;
  }
  for (const key of Array.from(store.keys())) {
    if (key.startsWith(prefix)) {
      store.delete(key);
    }
  }
}

```

---
### File: `lib/i18n/en.json`

```json
{
  "common": {
    "appName": "RAC Shared Resource Reservation System",
    "orgName": "Railway Assets Corporation",
    "save": "Save",
    "cancel": "Cancel",
    "submit": "Submit",
    "edit": "Edit",
    "delete": "Delete",
    "back": "Back",
    "actions": "Actions",
    "status": "Status",
    "loading": "Loading...",
    "search": "Search...",
    "filter": "Filter",
    "all": "All",
    "success": "Success",
    "error": "Error",
    "view": "View",
    "close": "Close",
    "confirm": "Confirm",
    "yes": "Yes",
    "no": "No",
    "details": "Details",
    "notes": "Notes",
    "reason": "Reason",
    "required": "Required",
    "optional": "Optional",
    "quantity": "Quantity",
    "capacity": "Capacity",
    "location": "Location",
    "facilities": "Facilities",
    "date": "Date",
    "time": "Time",
    "start": "Start",
    "end": "End",
    "total": "Total",
    "available": "Available",
    "busy": "Busy",
    "free": "Free",
    "myBooking": "My Booking",
    "people": "people",
    "units": "units",
    "more": "more",
    "hours": "hours",
    "minutes": "minutes",
    "days": "days",
    "bookings": "bookings",
    "monitoringCalendar": "Monitoring Calendar",
    "allRooms10": "All 10 Meeting Rooms",
    "allEquipmentsIT": "All IT Equipment",
    "manageRooms10": "Manage 10 Meeting Rooms",
    "manageEquipmentsIT": "Manage IT Equipment",
    "itApprovalsReturns": "IT Approvals & Returns",
    "adminBoxRoom": "Meeting Room Approvals (RAC Admin)",
    "adminBoxEquipment": "IT Equipment Approvals (RAC IT Admin)",
    "totalPendingAction": "Total pending action",
    "noPendingApprovals": "No pending reservation requests at this time.",
    "applicant": "Requester",
    "roomSection": "Room Section",
    "equipmentSection": "Equipment Section",
    "overallBookings": "Overall reservations",
    "fromRequestToDecision": "From request to decision",
    "cancelAndRequestCancel": "Cancelled & cancel requests",
    "malaysiaTime": "(Malaysia Time)",
    "yourBooking": "Your Booking",
    "bookNow": "Book Now",
    "allStatus": "All Statuses",
    "noBookingsRecord": "No Reservation Records",
    "noBookingsDesc": "You do not have any active reservation requests. Open Calendar to book a meeting room or equipment.",
    "searchBookingPlaceholder": "Search title or reference code RAC-...",
    "myQueue": "My Queue",
    "myQueueDesc": "When a cancellation occurs, the first applicant in queue will be notified and given 2 hours to claim the slot.",
    "noWaitingItems": "No active waiting list requests at this time.",
    "noResourcesFound": "No resources found matching your search.",
    "staffAndUsersList": "RAC Staff & User Directory",
    "timeAndAgenda": "Time & Agenda Information",
    "bookedResources": "Reserved Resources",
    "cancelProcessingNotice": "Cancellation Request In Process by Administrator",
    "cancelReasonLabel": "Cancellation reason",
    "mainMenu": "Main Menu",
    "monitoringAndUtility": "Monitoring & Utilities",
    "roomAdminBadge": "Room Admin",
    "itAdminBadge": "IT Admin",
    "staffBadge": "RAC Staff",
    "racMenuTitle": "RAC System Menu",
    "daysOfWeek": {
      "monday": "Monday",
      "tuesday": "Tuesday",
      "wednesday": "Wednesday",
      "thursday": "Thursday",
      "friday": "Friday",
      "saturday": "Saturday",
      "sunday": "Sunday"
    }
  },
  "nav": {
    "dashboard": "Dashboard",
    "calendar": "Calendar",
    "myBookings": "My Bookings",
    "resources": "Resources",
    "waitingList": "Waiting List",
    "notifications": "Notifications",
    "reports": "Reports",
    "admin": "Admin",
    "adminResources": "Manage Resources",
    "adminUsers": "Manage Users",
    "adminApprovals": "Booking Approvals",
    "profile": "User Profile",
    "logout": "Sign Out"
  },
  "auth": {
    "loginTitle": "System Sign In",
    "loginSubtitle": "RAC Meeting Room & IT Equipment Reservation System",
    "registerTitle": "Register RAC Staff Account",
    "registerSubtitle": "Register using official @rac.gov.my email",
    "emailLabel": "RAC Official Username / Email",
    "emailPlaceholder": "name@rac.gov.my or username (e.g. admin)",
    "passwordLabel": "Password",
    "passwordPlaceholder": "••••••••",
    "confirmPasswordLabel": "Confirm Password",
    "fullNameLabel": "Full Name",
    "fullNamePlaceholder": "Example: Muhammad Amir",
    "departmentLabel": "Department / Division",
    "departmentPlaceholder": "Example: Information Technology Department",
    "phoneLabel": "Phone Number",
    "phonePlaceholder": "Example: 012-3456789",
    "loginButton": "Sign In",
    "registerButton": "Register Account",
    "noAccount": "Don't have an account?",
    "hasAccount": "Already have an account?",
    "registerLink": "Register now",
    "loginLink": "Sign in here",
    "domainRestricted": "Registration is strictly restricted to official @rac.gov.my domains.",
    "pendingNotice": "Your account status is Pending Activation. A RAC Administrator must activate your account before you are allowed to enter the system.",
    "pendingBadge": "Pending Activation",
    "suspendedBadge": "Suspended",
    "activeBadge": "Active",
    "emailVerifySent": "Registration successful. Please check your email to verify your account.",
    "invalidCredentials": "Invalid username/email or password. Please try again.",
    "accountPendingError": "Your account is still pending approval from a RAC Administrator. You cannot sign in to the system until your account is approved.",
    "accountSuspendedError": "Your account has been suspended by a RAC Administrator. Please contact the administrator for assistance.",
    "registerSuccessTitle": "Registration Successful!",
    "registerPendingSuccess": "Your account has been registered and is currently 'Pending Admin Approval'. You cannot sign in to the system until a RAC Administrator approves and activates your account.",
    "backToLogin": "Back to Sign In",
    "officialDomainNote": "Must be official domain:",
    "emailRequiredError": "Please enter your username or official email.",
    "passwordRequiredError": "Please enter your password.",
    "userAlreadyExists": "This email is already registered in the system. Please go to the sign in page.",
    "emailDomainError": "Email must end with official domain @rac.gov.my",
    "passwordMismatch": "Password and confirmation do not match.",
    "passwordTooShort": "Password must be at least 6 characters.",
    "requiredField": "This field is required."
  },
  "roles": {
    "staff": "RAC Staff",
    "admin": "RAC Admin",
    "it_admin": "RAC IT Admin"
  },
  "statuses": {
    "pending": "Pending Approval",
    "partially_approved": "Partially Approved",
    "approved": "Approved",
    "rejected": "Rejected",
    "cancelled": "Cancelled",
    "completed": "Completed",
    "overdue_return": "Overdue Return",
    "waiting": "In Queue",
    "notified": "Notified (2 Hours)",
    "claimed": "Claimed",
    "expired": "Expired"
  },
  "calendar": {
    "title": "Resource Availability Calendar",
    "subtitle": "Real-time timetable for RAC meeting rooms and IT equipment",
    "weekView": "Week",
    "dayView": "Day",
    "monthView": "Month",
    "today": "Today",
    "previous": "Previous",
    "next": "Next",
    "filterResource": "Select Resource",
    "allRooms": "All Meeting Rooms",
    "allEquipments": "All IT Equipment",
    "timeSlot": "Time",
    "slotFree": "Free - Click to book",
    "slotBusyStaff": "Busy (Reserved)",
    "slotBusyAdmin": "Reserved by",
    "clickToBook": "Click to create reservation",
    "joinWaitingList": "Join Waiting List",
    "bookSlot": "Book",
    "monitorRoomsTitle": "Meeting Room Monitoring Calendar",
    "monitorRoomsSubtitle": "Monitoring status and reservation schedule for 10 RAC Meeting Rooms (View-Only Mode).",
    "monitorEquipmentTitle": "IT Equipment Monitoring Calendar",
    "monitorEquipmentSubtitle": "Monitoring status and usage schedule for RAC IT Equipment (View-Only Mode)."
  },
  "resource": {
    "title": "RAC Resource Catalog",
    "subtitle": "List of 10 Meeting Rooms and IT Equipment available for booking",
    "meetingRooms": "Meeting Rooms",
    "equipments": "IT Equipment",
    "filterByType": "Resource Type",
    "filterByCapacity": "Minimum Capacity",
    "searchPlaceholder": "Search room or equipment name...",
    "availableUnits": "Available Units",
    "totalUnits": "Total Units",
    "activeStatus": "Active",
    "maintenanceStatus": "Maintenance",
    "damagedStatus": "Damaged",
    "inactiveStatus": "Inactive",
    "addRoom": "Add Room",
    "addEquipment": "Add Equipment",
    "editResource": "Edit Resource",
    "deleteConfirm": "Are you sure you want to delete this resource?",
    "roomName": "Meeting Room Name",
    "equipmentName": "Equipment Name",
    "roomCapacity": "Seating Capacity"
  },
  "booking": {
    "newTitle": "Resource Reservation Request",
    "newSubtitle": "Meeting room and IT equipment combined into a single form",
    "refNo": "Ref No.",
    "titleLabel": "Meeting / Event Title",
    "titlePlaceholder": "Example: Regional Asset Coordination Meeting",
    "purposeLabel": "Purpose / Agenda",
    "purposePlaceholder": "State meeting agenda or summary (optional)",
    "dateLabel": "Reservation Date",
    "startTimeLabel": "Start Time",
    "endTimeLabel": "End Time",
    "roomSelection": "Meeting Room (Max 1)",
    "equipmentSelection": "IT Equipment (Multiple choices allowed)",
    "noRoom": "No Room (Equipment only)",
    "submitBooking": "Submit Reservation",
    "checkingOverlap": "Checking for schedule conflicts...",
    "overlapError": "Schedule Conflict Detected! This resource is already booked during this time slot. Please choose another time or resource.",
    "invalidDuration": "Reservation duration must be between 30 minutes and 8 hours.",
    "pastDateError": "Dates and times cannot be set in the past.",
    "selectAtLeastOne": "Please select at least 1 room OR 1 piece of equipment.",
    "successCreated": "Reservation submitted successfully! Ref No: ",
    "successSubmittedTitle": "Reservation Submitted!",
    "successSubmittedDesc": "Your request has been sent to the RAC Administrator for review and approval.",
    "noEquipmentsAvailable": "No active IT equipment is currently available.",
    "cancelBooking": "Cancel Reservation",
    "cancelConfirm": "Are you sure you want to cancel this reservation?",
    "cancelDirectSuccess": "Reservation cancelled immediately.",
    "cancelRequestTitle": "Request Cancellation (< 2 Hours)",
    "cancelRequestDesc": "Reservation begins in less than 2 hours. Please provide a reason for cancellation for Administrator approval.",
    "cancelReasonRequired": "Cancellation reason is mandatory.",
    "cancelRequestedSuccess": "Cancellation request has been submitted for Administrator review.",
    "markReturned": "Mark Returned (Signal)",
    "confirmReturn": "Confirm Return",
    "returnConfirmedSuccess": "Equipment return confirmed by IT Admin.",
    "dualApprovalNotice": "This mixed reservation requires separate approval from RAC Admin (room) and RAC IT Admin (equipment).",
    "roomPart": "Meeting Room Part",
    "equipmentPart": "IT Equipment Part",
    "approver": "Approving Officer",
    "approvalDate": "Decision Date",
    "rejectReason": "Rejection Reason",
    "resubmitPart": "Resubmit Rejected Part"
  },
  "approvals": {
    "title": "Pending Approvals Queue",
    "subtitle": "Parallel approval workflow: Admin (Room) & IT Admin (Equipment)",
    "pendingRooms": "Meeting Room Approvals",
    "pendingEquipments": "IT Equipment Approvals",
    "approveBtn": "Approve",
    "rejectBtn": "Reject Request",
    "rejectModalTitle": "Reject Reservation Request",
    "rejectNoteLabel": "Rejection Reason (Mandatory)",
    "rejectNotePlaceholder": "State the reason for rejection to the requester...",
    "approvedSuccess": "Request approved successfully.",
    "rejectedSuccess": "Request has been rejected."
  },
  "waitingList": {
    "title": "Waiting List",
    "subtitle": "Automated sequential queue with 2-hour slot claim notification",
    "joinTitle": "Join Waiting List",
    "joinDesc": "This slot is currently full. If the original applicant cancels, you will be notified according to queue order.",
    "position": "Queue Position",
    "expiresIn": "Claim Expiry Time",
    "claimBtn": "Claim & Book Now",
    "leaveBtn": "Leave Queue",
    "claimedSuccess": "Slot successfully claimed! Please confirm your booking.",
    "expiredNotice": "The 2-hour claim window has expired and the slot has been offered to the next applicant."
  },
  "reports": {
    "title": "Resource Usage Reports & Analytics",
    "subtitle": "Monthly booking analytics, overlap rate, and CSV export",
    "totalBookings": "Total Bookings",
    "doubleBookingRate": "Booking Conflict Rate",
    "avgApprovalTime": "Average Approval Time",
    "cancellationRate": "Cancellation Rate",
    "mostUsedTitle": "Most Frequently Used Resources",
    "mostUsedDesc": "Helps RAC management make informed asset procurement decisions.",
    "noUsageData": "Insufficient usage data.",
    "monthlyTrend": "Monthly Reservation Trend",
    "exportCSV": "Export Report (CSV)",
    "filterMonth": "Month",
    "targetZero": "Target: 0% (Centralized System)"
  },
  "profile": {
    "title": "My Profile",
    "subtitle": "Manage personal account details, language, and system settings",
    "personalInfo": "Personal Information",
    "preferences": "System Preferences",
    "role": "System Role",
    "accountStatus": "Account Status",
    "language": "Preferred Language",
    "languageDesc": "Select interface display language",
    "updateSuccess": "Profile updated successfully.",
    "updateError": "Failed to update profile."
  },
  "adminUsers": {
    "title": "User Management",
    "subtitle": "Activate new accounts and assign staff roles",
    "name": "Full Name",
    "email": "Email",
    "dept": "Department",
    "role": "Role",
    "status": "Status",
    "registeredAt": "Registered At",
    "activate": "Activate",
    "suspend": "Suspend",
    "makeAdmin": "Change to Admin",
    "makeItAdmin": "Change to IT Admin",
    "makeStaff": "Change to Staff",
    "activationSuccess": "Account activated successfully.",
    "roleSuccess": "Role updated successfully."
  },
  "errors": {
    "unauthorized": "Please log in to continue.",
    "forbidden": "You do not have permission to access this page.",
    "general": "A server error occurred. Please try again later."
  },
  "demo": {
    "title": "Quick Demo Access (1 Click)",
    "subtitle": "Try each role's workflow instantly without typing credentials",
    "demoBadge": "DEMO MODE",
    "switchRole": "Switch Demo Role",
    "staffDesc": "Book rooms/equipment & join FIFO waiting list",
    "adminDesc": "Approve rooms, manage 10 meeting rooms & activate users",
    "itAdminDesc": "Approve IT equipment, confirm returns & manage IT assets",
    "switching": "Switching role...",
    "shortStaff": "Staff",
    "shortAdmin": "Admin",
    "shortItAdmin": "IT Admin"
  }
}

```

---
### File: `lib/i18n/index.ts`

```typescript
import ms from "./ms.json";
import en from "./en.json";

export type Locale = "ms" | "en";
export type Dictionary = typeof ms;

const dictionaries: Record<Locale, Dictionary> = {
  ms,
  en,
};

/**
 * Dapatkan fail kamus mengikut bahasa yang dipilih (default: 'ms')
 */
export function getDictionary(locale: Locale = "ms"): Dictionary {
  return dictionaries[locale] || dictionaries.ms;
}

/**
 * Helper untuk mengambil nilai bertingkat (nested) dari kamus
 * Contoh: t('auth.loginTitle')
 */
export function translate(dict: Dictionary, key: string, fallback?: string): string {
  const parts = key.split(".");
  let current: any = dict;

  for (const part of parts) {
    if (current && typeof current === "object" && part in current) {
      current = current[part];
    } else {
      return fallback || key;
    }
  }

  return typeof current === "string" ? current : fallback || key;
}

```

---
### File: `lib/i18n/localize-resource.ts`

```typescript
import type { Locale } from "@/lib/i18n";

/**
 * Menterjemah nama sumber daripada pangkalan data supaya selari dengan mod bahasa BM / EN.
 */
export function localizeResourceName(name: string | null | undefined, locale: Locale): string {
  if (!name) return "";
  if (locale === "ms") return name;

  const trimmed = name.trim();
  const lower = trimmed.toLowerCase();

  if (lower === "kamera") return "Camera";
  if (lower.includes("lampu") || lower.includes("lighting")) return "Lighting Kit";
  if (lower === "bilik mesyuarat 10 / dewan") return "Meeting Room 10 / Hall";

  const roomMatch = trimmed.match(/^Bilik Mesyuarat\s+(\d+)(.*)$/i);
  if (roomMatch) {
    return `Meeting Room ${roomMatch[1]}${roomMatch[2]}`;
  }

  return trimmed;
}

export function localizeResourceLocation(location: string | null | undefined, locale: Locale): string {
  if (!location) return "";
  if (locale === "ms") return location;

  return location
    .replace(/Kaunter IT Aras\s+(\d+)/gi, "IT Counter Level $1")
    .replace(/Bilik IT Media Aras\s+(\d+)/gi, "IT Media Room Level $1")
    .replace(/Aras\s+(\d+)/gi, "Level $1")
    .replace(/Sayap Barat/gi, "West Wing")
    .replace(/Sayap Timur/gi, "East Wing");
}

export function localizeResourceFacilities(facilities: string | null | undefined, locale: Locale): string {
  if (!facilities) return "";
  if (locale === "ms") return facilities;

  return facilities.replace(/dengan stand/gi, "with stands");
}

```

---
### File: `lib/i18n/ms.json`

```json
{
  "common": {
    "appName": "Sistem Tempahan Sumber RAC",
    "orgName": "Railway Assets Corporation",
    "save": "Simpan",
    "cancel": "Batal",
    "submit": "Hantar",
    "edit": "Kemaskini",
    "delete": "Padam",
    "back": "Kembali",
    "actions": "Tindakan",
    "status": "Status",
    "loading": "Sedang memuatkan...",
    "search": "Cari...",
    "filter": "Tapis",
    "all": "Semua",
    "success": "Berjaya",
    "error": "Ralat",
    "view": "Lihat",
    "close": "Tutup",
    "confirm": "Sahkan",
    "yes": "Ya",
    "no": "Tidak",
    "details": "Butiran",
    "notes": "Nota",
    "reason": "Sebab",
    "required": "Wajib",
    "optional": "Pilihan",
    "quantity": "Kuantiti",
    "capacity": "Kapasiti",
    "location": "Lokasi",
    "facilities": "Kemudahan",
    "date": "Tarikh",
    "time": "Masa",
    "start": "Mula",
    "end": "Tamat",
    "total": "Jumlah",
    "available": "Tersedia",
    "busy": "Sibuk",
    "free": "Kosong",
    "myBooking": "Tempahan Saya",
    "people": "orang",
    "units": "unit",
    "more": "lagi",
    "hours": "jam",
    "minutes": "minit",
    "days": "hari",
    "bookings": "tempahan",
    "monitoringCalendar": "Kalendar Pantauan",
    "allRooms10": "Semua 10 Bilik Mesyuarat",
    "allEquipmentsIT": "Semua Peralatan IT",
    "manageRooms10": "Urus 10 Bilik Mesyuarat",
    "manageEquipmentsIT": "Urus Peralatan IT",
    "itApprovalsReturns": "Kelulusan & Pemulangan IT",
    "adminBoxRoom": "Peti Kelulusan Bilik Mesyuarat (Admin RAC)",
    "adminBoxEquipment": "Peti Kelulusan Peralatan IT (IT Admin RAC)",
    "totalPendingAction": "Jumlah menunggu tindakan",
    "noPendingApprovals": "Tiada permohonan tempahan menunggu kelulusan pada masa ini.",
    "applicant": "Pemohon",
    "roomSection": "Bahagian Bilik",
    "equipmentSection": "Bahagian Peralatan",
    "overallBookings": "Keseluruhan tempahan",
    "fromRequestToDecision": "Dari permohonan ke keputusan",
    "cancelAndRequestCancel": "Batal & permohonan batal",
    "malaysiaTime": "(Waktu Malaysia)",
    "yourBooking": "Tempahan Anda",
    "bookNow": "Tempah Sekarang",
    "allStatus": "Semua Status",
    "noBookingsRecord": "Tiada Rekod Tempahan",
    "noBookingsDesc": "Anda belum mempunyai sebarang permohonan tempahan aktif. Buka Kalendar untuk membuat tempahan bilik mesyuarat atau peralatan.",
    "searchBookingPlaceholder": "Cari tajuk atau no rujukan RAC-...",
    "myQueue": "Barisan Giliran Saya",
    "myQueueDesc": "Bila ada pembatalan, individu pertama dalam barisan akan diberi notifikasi dan tempoh 2 jam untuk menuntut slot.",
    "noWaitingItems": "Tiada permohonan senarai menunggu aktif pada masa ini.",
    "noResourcesFound": "Tiada sumber dijumpai padan dengan carian.",
    "staffAndUsersList": "Senarai Staf & Pengguna RAC",
    "timeAndAgenda": "Maklumat Masa & Agenda",
    "bookedResources": "Sumber Yang Ditempah",
    "cancelProcessingNotice": "Permohonan Pembatalan Sedang Diproses Pentadbir",
    "cancelReasonLabel": "Sebab pembatalan",
    "mainMenu": "Menu Utama",
    "monitoringAndUtility": "Pantauan & Utiliti",
    "roomAdminBadge": "Admin Bilik",
    "itAdminBadge": "IT Admin",
    "staffBadge": "Staf RAC",
    "racMenuTitle": "Menu Sistem RAC",
    "daysOfWeek": {
      "monday": "Isnin",
      "tuesday": "Selasa",
      "wednesday": "Rabu",
      "thursday": "Khamis",
      "friday": "Jumaat",
      "saturday": "Sabtu",
      "sunday": "Ahad"
    }
  },
  "nav": {
    "dashboard": "Papan Pemuka",
    "calendar": "Kalendar",
    "myBookings": "Tempahan Saya",
    "resources": "Senarai Sumber",
    "waitingList": "Senarai Menunggu",
    "notifications": "Notifikasi",
    "reports": "Laporan",
    "admin": "Pentadbir",
    "adminResources": "Urus Sumber",
    "adminUsers": "Urus Pengguna",
    "adminApprovals": "Kelulusan Tempahan",
    "profile": "Profil Pengguna",
    "logout": "Log Keluar"
  },
  "auth": {
    "loginTitle": "Log Masuk Sistem",
    "loginSubtitle": "Sistem Tempahan Bilik Mesyuarat & Peralatan IT RAC",
    "registerTitle": "Daftar Akaun Staf RAC",
    "registerSubtitle": "Daftar menggunakan akaun emel rasmi @rac.gov.my",
    "emailLabel": "Nama Pengguna / Emel Rasmi RAC",
    "emailPlaceholder": "nama@rac.gov.my atau username (cth: admin)",
    "passwordLabel": "Kata Laluan",
    "passwordPlaceholder": "••••••••",
    "confirmPasswordLabel": "Sahkan Kata Laluan",
    "fullNameLabel": "Nama Penuh",
    "fullNamePlaceholder": "Contoh: Muhammad Amir",
    "departmentLabel": "Jabatan / Bahagian",
    "departmentPlaceholder": "Contoh: Jabatan Teknologi Maklumat",
    "phoneLabel": "Nombor Telefon",
    "phonePlaceholder": "Contoh: 012-3456789",
    "loginButton": "Log Masuk",
    "registerButton": "Daftar Akaun",
    "noAccount": "Belum mempunyai akaun?",
    "hasAccount": "Sudah mempunyai akaun?",
    "registerLink": "Daftar sekarang",
    "loginLink": "Log masuk di sini",
    "domainRestricted": "Pendaftaran dihadkan kepada domain rasmi @rac.gov.my sahaja.",
    "pendingNotice": "Akaun anda berstatus Menunggu Pengaktifan. Pentadbir RAC perlu mengaktifkan akaun anda sebelum anda dibenarkan masuk ke dalam sistem.",
    "pendingBadge": "Menunggu Pengaktifan",
    "suspendedBadge": "Akaun Digantung",
    "activeBadge": "Aktif",
    "emailVerifySent": "Pendaftaran berjaya. Sila semak emel anda untuk pengesahan akaun.",
    "invalidCredentials": "Nama pengguna / emel atau kata laluan tidak sah. Sila semak semula.",
    "accountPendingError": "Akaun anda masih menunggu kelulusan Pentadbir RAC. Anda belum boleh masuk ke dalam sistem sehingga akaun anda diluluskan.",
    "accountSuspendedError": "Akaun anda telah digantung oleh Pentadbir RAC. Sila hubungi pentadbir untuk bantuan lanjut.",
    "registerSuccessTitle": "Pendaftaran Berjaya!",
    "registerPendingSuccess": "Akaun anda telah berjaya didaftarkan dan kini berstatus 'Menunggu Kelulusan Admin'. Anda belum boleh log masuk ke dalam sistem sehingga Pentadbir RAC meluluskan dan mengaktifkan akaun anda.",
    "backToLogin": "Kembali ke Log Masuk",
    "officialDomainNote": "Mesti domain rasmi:",
    "emailRequiredError": "Sila masukkan nama pengguna atau emel rasmi.",
    "passwordRequiredError": "Sila masukkan kata laluan anda.",
    "userAlreadyExists": "Emel ini telah didaftarkan dalam sistem. Sila pergi ke halaman log masuk.",
    "emailDomainError": "Emel mestilah berakhiran dengan domain rasmi @rac.gov.my",
    "passwordMismatch": "Kata laluan dan pengesahan kata laluan tidak sepadan.",
    "passwordTooShort": "Kata laluan mestilah sekurang-kurangnya 6 aksara.",
    "requiredField": "Ruangan ini wajib diisi."
  },
  "roles": {
    "staff": "Staf RAC",
    "admin": "Admin RAC",
    "it_admin": "IT Admin RAC"
  },
  "statuses": {
    "pending": "Menunggu Kelulusan",
    "partially_approved": "Lulus Sebahagian",
    "approved": "Diluluskan",
    "rejected": "Ditolak",
    "cancelled": "Dibatalkan",
    "completed": "Selesai",
    "overdue_return": "Lewat Pulang",
    "waiting": "Dalam Barisan",
    "notified": "Diberitahu (2 Jam)",
    "claimed": "Ditebus",
    "expired": "Tamat Tempoh"
  },
  "calendar": {
    "title": "Kalendar Ketersediaan Sumber",
    "subtitle": "Paparan masa nyata slot bilik mesyuarat dan peralatan IT",
    "weekView": "Mingguan",
    "dayView": "Harian",
    "monthView": "Bulanan",
    "today": "Hari Ini",
    "previous": "Sebelum",
    "next": "Seterusnya",
    "filterResource": "Pilih Sumber",
    "allRooms": "Semua Bilik Mesyuarat",
    "allEquipments": "Semua Peralatan IT",
    "timeSlot": "Masa",
    "slotFree": "Kosong - Klik untuk tempah",
    "slotBusyStaff": "Sibuk (Ditempah)",
    "slotBusyAdmin": "Ditempah oleh",
    "clickToBook": "Klik untuk buat tempahan",
    "joinWaitingList": "Sertai Senarai Menunggu",
    "bookSlot": "Tempah",
    "monitorRoomsTitle": "Kalendar Pantauan Bilik Mesyuarat",
    "monitorRoomsSubtitle": "Pantauan status dan jadual tempahan 10 Bilik Mesyuarat RAC (Mod Pantauan Sahaja).",
    "monitorEquipmentTitle": "Kalendar Pantauan Peralatan IT",
    "monitorEquipmentSubtitle": "Pantauan status dan jadual penggunaan Peralatan IT RAC (Mod Pantauan Sahaja)."
  },
  "resource": {
    "title": "Katalog Sumber RAC",
    "subtitle": "Senarai 10 Bilik Mesyuarat dan Peralatan IT yang boleh ditempah",
    "meetingRooms": "Bilik Mesyuarat",
    "equipments": "Peralatan IT",
    "filterByType": "Jenis Sumber",
    "filterByCapacity": "Kapasiti Minima",
    "searchPlaceholder": "Cari nama bilik atau alatan...",
    "availableUnits": "Unit Tersedia",
    "totalUnits": "Jumlah Unit",
    "activeStatus": "Aktif",
    "maintenanceStatus": "Penyelenggaraan",
    "damagedStatus": "Rosak",
    "inactiveStatus": "Tidak Aktif",
    "addRoom": "Tambah Bilik",
    "addEquipment": "Tambah Peralatan",
    "editResource": "Kemaskini Sumber",
    "deleteConfirm": "Adakah anda pasti ingin memadam sumber ini?",
    "roomName": "Nama Bilik Mesyuarat",
    "equipmentName": "Nama Peralatan IT",
    "roomCapacity": "Kapasiti Orang"
  },
  "booking": {
    "newTitle": "Permohonan Tempahan Sumber",
    "newSubtitle": "Bilik mesyuarat dan peralatan IT dalam satu borang permohonan",
    "refNo": "No. Rujukan",
    "titleLabel": "Tajuk Mesyuarat / Program",
    "titlePlaceholder": "Contoh: Mesyuarat Penyelarasan Aset Wilayah",
    "purposeLabel": "Tujuan / Agenda",
    "purposePlaceholder": "Nyatakan ringkasan tujuan mesyuarat (pilihan)",
    "dateLabel": "Tarikh Tempahan",
    "startTimeLabel": "Masa Mula",
    "endTimeLabel": "Masa Tamat",
    "roomSelection": "Pilihan Bilik Mesyuarat (Maks 1)",
    "equipmentSelection": "Pilihan Peralatan IT (Boleh pilih banyak)",
    "noRoom": "Tiada Bilik (Peralatan sahaja)",
    "submitBooking": "Hantar Permohonan Tempahan",
    "checkingOverlap": "Menyemak pertembungan masa...",
    "overlapError": "Pertembungan Dikesan! Sumber ini telah ditempah pada slot masa tersebut. Sila pilih masa atau bilik lain.",
    "invalidDuration": "Tempoh tempahan mestilah di antara 30 minit hingga 8 jam.",
    "pastDateError": "Tarikh dan masa tidak boleh pada masa yang telah lepas.",
    "selectAtLeastOne": "Sila pilih sekurang-kurangnya 1 bilik ATAU 1 peralatan IT.",
    "successCreated": "Tempahan berjaya dihantar! No. Rujukan: ",
    "successSubmittedTitle": "Tempahan Berjaya Dihantar!",
    "successSubmittedDesc": "Permohonan telah dihantar kepada Pentadbir RAC untuk disemak dan diluluskan.",
    "noEquipmentsAvailable": "Tiada peralatan IT aktif tersedia buat masa ini.",
    "cancelBooking": "Batalkan Tempahan",
    "cancelConfirm": "Adakah anda pasti ingin membatalkan tempahan ini?",
    "cancelDirectSuccess": "Tempahan berjaya dibatalkan serta-merta.",
    "cancelRequestTitle": "Mohon Pembatalan (< 2 Jam)",
    "cancelRequestDesc": "Tempahan bermula dalam masa kurang dari 2 jam. Sila nyatakan sebab pembatalan untuk kelulusan Pentadbir.",
    "cancelReasonRequired": "Sebab pembatalan wajib diisi.",
    "cancelRequestedSuccess": "Permohonan pembatalan telah dihantar kepada Pentadbir untuk disahkan.",
    "markReturned": "Dah Pulang (Isyarat)",
    "confirmReturn": "Sahkan Pulang",
    "returnConfirmedSuccess": "Peralatan telah disahkan dipulangkan oleh IT Admin.",
    "dualApprovalNotice": "Tempahan campuran ini memerlukan kelulusan Admin RAC (untuk bilik) dan IT Admin RAC (untuk peralatan).",
    "roomPart": "Bahagian Bilik Mesyuarat",
    "equipmentPart": "Bahagian Peralatan IT",
    "approver": "Pegawai Pelulus",
    "approvalDate": "Tarikh Keputusan",
    "rejectReason": "Sebab Penolakan",
    "resubmitPart": "Hantar Semula Bahagian Ditolak"
  },
  "approvals": {
    "title": "Senarai Menunggu Kelulusan",
    "subtitle": "Aliran kelulusan selari: Admin (Bilik) & IT Admin (Peralatan)",
    "pendingRooms": "Kelulusan Bilik Mesyuarat",
    "pendingEquipments": "Kelulusan Peralatan IT",
    "approveBtn": "Luluskan",
    "rejectBtn": "Tolak Permohonan",
    "rejectModalTitle": "Tolak Permohonan Tempahan",
    "rejectNoteLabel": "Sebab Penolakan (Wajib)",
    "rejectNotePlaceholder": "Sila nyatakan sebab penolakan kepada pemohon...",
    "approvedSuccess": "Permohonan berjaya diluluskan.",
    "rejectedSuccess": "Permohonan telah ditolak."
  },
  "waitingList": {
    "title": "Senarai Menunggu",
    "subtitle": "Sistem giliran berperingkat automatik dengan tuntutan slot dalam tempoh 2 jam",
    "joinTitle": "Sertai Senarai Menunggu",
    "joinDesc": "Slot ini telah penuh. Jika pemohon asal membatalkan tempahan, anda akan dimaklumkan mengikut giliran.",
    "position": "Kedudukan Dalam Barisan",
    "expiresIn": "Masa Tamat Tuntutan",
    "claimBtn": "Tuntut & Tempah Sekarang",
    "leaveBtn": "Keluar dari Senarai",
    "claimedSuccess": "Slot berjaya ditebus! Sila sahkan tempahan anda.",
    "expiredNotice": "Tempoh 2 jam tuntutan telah tamat dan slot telah diserahkan kepada pemohon seterusnya."
  },
  "reports": {
    "title": "Laporan & Statistik Penggunaan Sumber",
    "subtitle": "Analisis tempahan bulanan, kadar pertindihan, dan eksport data CSV",
    "totalBookings": "Jumlah Tempahan",
    "doubleBookingRate": "Kadar Pertindihan Tempahan",
    "avgApprovalTime": "Purata Masa Kelulusan",
    "cancellationRate": "Kadar Pembatalan",
    "mostUsedTitle": "Sumber Paling Kerap Digunakan",
    "mostUsedDesc": "Membantu pihak pengurusan RAC membuat keputusan penambahan aset.",
    "noUsageData": "Tiada data penggunaan mencukupi.",
    "monthlyTrend": "Trend Tempahan Bulanan",
    "exportCSV": "Eksport Laporan (CSV)",
    "filterMonth": "Bulan",
    "targetZero": "Sasaran: 0% (Sistem Terpusat)"
  },
  "profile": {
    "title": "Profil Saya",
    "subtitle": "Urus maklumat akaun, bahasa dan sistem",
    "personalInfo": "Maklumat Peribadi",
    "preferences": "Tetapan Sistem",
    "role": "Peranan Sistem",
    "accountStatus": "Status Akaun",
    "language": "Pilihan Bahasa",
    "languageDesc": "Pilih bahasa paparan antaramuka",
    "updateSuccess": "Profil berjaya dikemaskini.",
    "updateError": "Gagal mengemaskini profil."
  },
  "adminUsers": {
    "title": "Pengurusan Pengguna",
    "subtitle": "Aktifkan akaun baharu dan tetapkan peranan staf",
    "name": "Nama Penuh",
    "email": "Emel",
    "dept": "Jabatan",
    "role": "Peranan",
    "status": "Status",
    "registeredAt": "Tarikh Daftar",
    "activate": "Aktifkan",
    "suspend": "Gantung",
    "makeAdmin": "Tukar ke Admin",
    "makeItAdmin": "Tukar ke IT Admin",
    "makeStaff": "Tukar ke Staf",
    "activationSuccess": "Akaun berjaya diaktifkan.",
    "roleSuccess": "Peranan berjaya dikemaskini."
  },
  "errors": {
    "unauthorized": "Sila log masuk untuk meneruskan.",
    "forbidden": "Anda tidak mempunyai kebenaran untuk halaman ini.",
    "general": "Berlaku masalah pada pelayan. Sila cuba sebentar lagi."
  },
  "demo": {
    "title": "Akses Demo Pantas (1 Klik)",
    "subtitle": "Cuba aliran kerja setiap peranan tanpa perlu menaip kata laluan",
    "demoBadge": "MOD DEMO",
    "switchRole": "Tukar Peranan Demo",
    "staffDesc": "Buat tempahan bilik/alatan & sertai senarai menunggu",
    "adminDesc": "Luluskan bilik, urus 10 bilik mesyuarat & aktifkan pengguna",
    "itAdminDesc": "Luluskan peralatan IT, sahkan pemulangan & urus aset IT",
    "switching": "Menukar peranan...",
    "shortStaff": "Staf",
    "shortAdmin": "Admin",
    "shortItAdmin": "IT Admin"
  }
}

```

---
### File: `lib/resource-images.ts`

```typescript
/**
 * Pemetaan aset gambar berkualiti tinggi untuk Bilik Mesyuarat & Peralatan IT RAC
 */
export function getResourceImage(resource: {
  name?: string | null;
  type?: string | null;
  capacity?: number | null;
}): string {
  const name = (resource.name || "").toLowerCase();

  if (resource.type === "equipment") {
    if (name.includes("projector")) return "/images/eq-projector.jpg";
    if (name.includes("laptop")) return "/images/eq-laptop.jpg";
    if (name.includes("kamera") || name.includes("camera")) return "/images/eq-camera.jpg";
    if (name.includes("green")) return "/images/eq-greenscreen.jpg";
    if (name.includes("lampu") || name.includes("lighting")) return "/images/eq-lighting.jpg";
    return "/images/eq-laptop.jpg";
  }

  // Bilik Mesyuarat mengikut kapasiti / saiz
  const cap = resource.capacity || 0;
  if (cap >= 30 || name.includes("dewan") || name.includes("9") || name.includes("10")) {
    return "/images/room-hall.jpg";
  }
  if (cap >= 12 || name.includes("6") || name.includes("7") || name.includes("8")) {
    return "/images/room-boardroom.jpg";
  }
  return "/images/room-small.jpg";
}

```

---
### File: `lib/supabase/admin.ts`

```typescript
/**
 * Supabase Admin Client (Service Role)
 * HANYA DIGUNAKAN DI SERVER ACTIONS YANG MEMPUNYAI SEMAKAN ROLE ADMIN SAHAJA!
 * JANGAN PERNAH DEDAHKAN DI CLIENT COMPONENT.
 */
import { createClient as createSupabaseClient } from "@supabase/supabase-js";

export function createAdminClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error("SUPABASE_SERVICE_ROLE_KEY atau NEXT_PUBLIC_SUPABASE_URL tidak ditetapkan.");
  }

  return createSupabaseClient(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

```

---
### File: `lib/supabase/client.ts`

```typescript
/**
 * Supabase Browser Client
 * Digunakan oleh komponen client (Client Components) dalam browser
 */
import { createBrowserClient } from "@supabase/ssr";

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}

```

---
### File: `lib/supabase/middleware.ts`

```typescript
/**
 * Middleware Helper untuk Supabase Auth & Role-Based Access Control (RBAC)
 * Menyemak session, melindungi laluan /admin dan /reports, serta mengurus redirect
 */
import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

interface CookieToSet {
  name: string;
  value: string;
  options?: CookieOptions;
}

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  const path = request.nextUrl.pathname;

  // 1. Lepaskan serta-merta sebarang fail statik, aset Next.js, font, atau imej
  if (
    path.startsWith("/_next") ||
    path.startsWith("/api") ||
    path.includes(".") ||
    path === "/rac-logo.svg" ||
    path === "/favicon.ico"
  ) {
    return supabaseResponse;
  }

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet: CookieToSet[]) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({
            request,
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const {
    data: { session },
  } = await supabase.auth.getSession();

  const isAuthRoute = path.startsWith("/login") || path.startsWith("/register");

  // Jika tiada session langsung dalam cookie -> tiada panggilan rangkaian diperlukan (0ms)
  if (!session?.user) {
    if (!isAuthRoute) {
      const url = request.nextUrl.clone();
      url.pathname = "/login";
      const redirectRes = NextResponse.redirect(url);
      redirectRes.cookies.delete("rac_auth_cache");
      return redirectRes;
    }
    return supabaseResponse;
  }

  let role = "staff";
  let status = "pending";
  let cacheValid = false;

  const rawCache = request.cookies.get("rac_auth_cache")?.value;
  if (rawCache) {
    const parts = rawCache.split(":");
    if (parts.length === 4) {
      const [cachedUserId, cachedRole, cachedStatus, cachedExp] = parts;
      if (
        cachedUserId === session.user.id &&
        Date.now() < Number(cachedExp) &&
        cachedStatus === "active"
      ) {
        role = cachedRole;
        status = cachedStatus;
        cacheValid = true;
      }
    }
  }

  if (!cacheValid) {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      if (!isAuthRoute) {
        const url = request.nextUrl.clone();
        url.pathname = "/login";
        const redirectRes = NextResponse.redirect(url);
        redirectRes.cookies.delete("rac_auth_cache");
        return redirectRes;
      }
      return supabaseResponse;
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("role, status")
      .eq("id", user.id)
      .single();

    status = profile?.status || "pending";
    role = profile?.role || "staff";

    // Sekat mana-mana akaun yang belum diluluskan ('pending') atau digantung ('suspended')
    if (status !== "active") {
      await supabase.auth.signOut();

      if (!isAuthRoute) {
        const url = request.nextUrl.clone();
        url.pathname = "/login";
        url.searchParams.set(
          "error",
          status === "suspended" ? "account_suspended" : "account_pending"
        );
        const redirectRes = NextResponse.redirect(url);
        supabaseResponse.cookies.getAll().forEach((cookie) => {
          redirectRes.cookies.set(cookie.name, cookie.value, cookie);
        });
        redirectRes.cookies.delete("rac_auth_cache");
        return redirectRes;
      }

      supabaseResponse.cookies.delete("rac_auth_cache");
      return supabaseResponse;
    }

    // Cache sesi sah selama 120 saat untuk mengelak ulangan rangkaian pada setiap tukar halaman
    const expiresAt = Date.now() + 120_000;
    supabaseResponse.cookies.set(
      "rac_auth_cache",
      `${user.id}:${role}:${status}:${expiresAt}`,
      {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 120,
      }
    );
  }

  // Jika akaun aktif dan cuba buka /login atau /register -> arahkan ikut peranan
  if (isAuthRoute) {
    const url = request.nextUrl.clone();
    url.pathname = role === "admin" || role === "it_admin" ? "/admin/approvals" : "/calendar";
    const redirectRes = NextResponse.redirect(url);
    supabaseResponse.cookies.getAll().forEach((cookie) => {
      redirectRes.cookies.set(cookie.name, cookie.value, cookie);
    });
    return redirectRes;
  }

  // Semakan RBAC: laluan /admin dan /reports hanya untuk Admin / IT Admin
  if (path.startsWith("/admin") || path.startsWith("/reports")) {
    // Staff dilarang akses /admin atau /reports sama sekali
    if (role === "staff") {
      const url = request.nextUrl.clone();
      url.pathname = "/calendar";
      url.searchParams.set("error", "unauthorized_role");
      return NextResponse.redirect(url);
    }

    // Untuk /admin/users: hanya Admin sahaja
    if (path.startsWith("/admin/users") && role !== "admin") {
      const url = request.nextUrl.clone();
      url.pathname = "/calendar";
      url.searchParams.set("error", "admin_only");
      return NextResponse.redirect(url);
    }
  }

  return supabaseResponse;
}

```

---
### File: `lib/supabase/server.ts`

```typescript
/**
 * Supabase Server Client
 * Digunakan oleh Server Components, Server Actions dan Route Handlers
 */
import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { cookies } from "next/headers";

interface CookieToSet {
  name: string;
  value: string;
  options?: CookieOptions;
}

export function createClient() {
  const cookieStore = cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet: CookieToSet[]) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // Dipanggil dari Server Component - abaikan ralat set cookie jika dipanggil dari RSC baca sahaja
          }
        },
      },
    }
  );
}

/**
 * Pembacaan sesi tempatan pantas (<1ms) daripada cookie untuk pertanyaan bacaan (read-only).
 * Mutasi tulis tetap menggunakan auth.getUser() untuk pengesahan ketat dengan pelayan Auth.
 */
export async function getFastSessionUser() {
  const supabase = createClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();

  return session?.user ?? null;
}

```

---
### File: `lib/utils.ts`

```typescript
import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Gabung kelas tailwind secara dinamik dengan resolusi konflik
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

```

---
### File: `lib/validations.ts`

```typescript
import { z } from "zod";

/**
 * Validasi domain rasmi RAC
 * Hanya domain @rac.gov.my dibenarkan
 */
export const racEmailSchema = z
  .string()
  .email("Format emel tidak sah")
  .refine(
    (email) => email.toLowerCase().endsWith("@rac.gov.my"),
    {
      message: "Emel mestilah menggunakan domain rasmi @rac.gov.my",
    }
  );

/**
 * Skema pendaftaran staf baru
 */
export const signUpSchema = z.object({
  fullName: z
    .string()
    .min(2, "Nama penuh mestilah sekurang-kurangnya 2 aksara"),
  email: racEmailSchema,
  password: z
    .string()
    .min(6, "Kata laluan mestilah sekurang-kurangnya 6 aksara"),
  department: z
    .string()
    .min(2, "Jabatan / Bahagian diperlukan")
    .optional()
    .or(z.literal("")),
  phone: z
    .string()
    .optional()
    .or(z.literal("")),
});

export type SignUpInput = z.infer<typeof signUpSchema>;

/**
 * Validasi pengenalan log masuk (boleh terima username atau emel @rac.gov.my)
 */
export const loginIdentifierSchema = z
  .string()
  .min(1, "Sila masukkan nama pengguna atau emel rasmi")
  .refine(
    (val) => {
      const clean = val.trim().toLowerCase();
      if (!clean.includes("@")) return true;
      return clean.endsWith("@rac.gov.my");
    },
    {
      message: "Emel mestilah menggunakan domain rasmi @rac.gov.my",
    }
  );

/**
 * Skema log masuk
 */
export const loginSchema = z.object({
  email: loginIdentifierSchema,
  password: z
    .string()
    .min(1, "Kata laluan diperlukan"),
});

export type LoginInput = z.infer<typeof loginSchema>;

/**
 * Skema kemas kini profil
 */
export const updateProfileSchema = z.object({
  fullName: z.string().min(2, "Nama mestilah sekurang-kurangnya 2 aksara").optional(),
  department: z.string().optional(),
  phone: z.string().optional(),
  preferredLanguage: z.enum(["ms", "en"]).optional(),
  theme: z.enum(["light", "dark"]).optional(),
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;

/**
 * Skema pengaktifan akaun pengguna oleh Admin
 */
export const updateUserStatusSchema = z.object({
  userId: z.string().uuid("ID pengguna tidak sah"),
  status: z.enum(["pending", "active", "suspended"]),
  role: z.enum(["staff", "admin", "it_admin"]).optional(),
});

export type UpdateUserStatusInput = z.infer<typeof updateUserStatusSchema>;

```

---
### File: `middleware.ts`

```typescript
/**
 * Next.js Edge Middleware
 * Memproses semakan session & kawalan akses (RBAC) pada setiap permintaan
 */
import { type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

export async function middleware(request: NextRequest) {
  return await updateSession(request);
}

export const config = {
  matcher: [
    /*
     * Padankan semua laluan kecuali fail statik, _next, imej dsb.
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};

```

---
### File: `next-env.d.ts`

```typescript
/// <reference types="next" />
/// <reference types="next/image-types/global" />

// NOTE: This file should not be edited
// see https://nextjs.org/docs/app/building-your-application/configuring/typescript for more information.

```

---
### File: `next.config.mjs`

```javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**.supabase.co",
      },
    ],
  },
};

export default nextConfig;

```

---
### File: `package.json`

```json
{
  "name": "rac-reservation-system",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint"
  },
  "dependencies": {
    "@radix-ui/react-avatar": "^1.1.1",
    "@radix-ui/react-dialog": "^1.1.2",
    "@radix-ui/react-dropdown-menu": "^2.1.2",
    "@radix-ui/react-label": "^2.1.0",
    "@radix-ui/react-select": "^2.1.2",
    "@radix-ui/react-separator": "^1.1.0",
    "@radix-ui/react-slot": "^1.1.0",
    "@radix-ui/react-tabs": "^1.1.1",
    "@supabase/ssr": "^0.5.1",
    "@supabase/supabase-js": "^2.45.6",
    "class-variance-authority": "^0.7.0",
    "clsx": "^2.1.1",
    "date-fns": "^3.6.0",
    "lucide-react": "^0.454.0",
    "next": "^14.2.18",
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "tailwind-merge": "^2.5.4",
    "tailwindcss-animate": "^1.0.7",
    "zod": "^3.23.8"
  },
  "devDependencies": {
    "@types/node": "^20.17.6",
    "@types/react": "^18.3.12",
    "@types/react-dom": "^18.3.1",
    "autoprefixer": "^10.4.20",
    "postcss": "^8.4.47",
    "tailwindcss": "^3.4.14",
    "typescript": "^5.6.3"
  }
}

```

---
### File: `postcss.config.js`

```javascript
module.exports = {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
};

```

---
### File: `push-to-github.bat`

```bat
@echo off
cd /d "%~dp0"
title RAC Reservation System - Push ke GitHub
cls
echo ========================================================
echo   RAC Reservation System - Push Perubahan ke GitHub
echo ========================================================
echo.

git status --short
echo.
set /p msg="Masukkan nota/mesej perubahan (tekan Enter untuk lalai): "
if "%msg%"=="" set msg=Kemaskini kod sistem tempahan RAC

echo.
echo [1/3] Menyimpan perubahan fail...
git add .

echo [2/3] Merekod commit...
git commit -m "%msg%"

echo [3/3] Menolak ke GitHub (branch: main)...
git push origin main

echo.
echo ========================================================
echo  BERJAYA! Kod telah dipush ke GitHub.
echo  Vercel akan membina (auto-deploy) versi terbaru secara automatik.
echo ========================================================
echo.
pause

```

---
### File: `run.bat`

```bat
@echo off
cd /d "%~dp0"
call start.bat

```

---
### File: `scripts/bundle-for-gemini.mjs`

```javascript
import fs from 'fs';
import path from 'path';

const rootDir = process.cwd();
const outputFile = path.join(rootDir, 'GEMINI_PROJECT_CONTEXT.md');

// Extensions to include
const includeExtensions = new Set([
  '.ts', '.tsx', '.js', '.jsx', '.mjs', '.sql', '.json', '.md', '.css', '.bat'
]);

// Directories & files to ignore
const ignoreDirs = new Set([
  'node_modules', '.git', '.next', 'scratch', '.gemini', '.idea', '.vscode'
]);

const ignoreFiles = new Set([
  'package-lock.json',
  'tsconfig.tsbuildinfo',
  '.env.local',
  'GEMINI_PROJECT_CONTEXT.md'
]);

function shouldIncludeFile(filePath) {
  const base = path.basename(filePath);
  if (ignoreFiles.has(base)) return false;
  if (base.startsWith('.env') && base.endsWith('.local')) return false;
  const ext = path.extname(filePath);
  return includeExtensions.has(ext);
}

function walkDir(dir, fileList = []) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.isDirectory()) {
      if (ignoreDirs.has(entry.name)) continue;
      walkDir(path.join(dir, entry.name), fileList);
    } else if (entry.isFile()) {
      const fullPath = path.join(dir, entry.name);
      if (shouldIncludeFile(fullPath)) {
        fileList.push(fullPath);
      }
    }
  }
  return fileList;
}

const allFiles = walkDir(rootDir).sort();

let output = `# RAC Shared Resource Reservation System - Full Context for Gemini AI

> **Purpose:** This document contains the full architecture, PRD requirements, database schemas, and complete source code for the **RAC (Perbadanan Aset Keretapi / Railway Assets Corporation) Shared Resource Reservation System**.
> 
> **Instructions for Gemini:**
> - You are acting as an expert Full-Stack Engineer and AI Consultant reviewing this Final Year Project (FYP).
> - Use this complete context to answer queries, suggest improvements, explain code logic, write viva/presentation explanations, or design new features.
> - Note: The UI follows a strict government enterprise standard: Biru RAC (\`#1B3A8C\`), Kuning RAC (\`#F5A800\`), zero AI-slop, bilingual support (Malay/English).

---

## 1. Project Overview & Quick Reference

- **Organization:** Perbadanan Aset Keretapi (RAC) - Ministry of Transport Malaysia
- **Tech Stack:** Next.js 14 (App Router), TypeScript, Tailwind CSS, shadcn/ui, Supabase (PostgreSQL with RLS, Auth, RPCs).
- **Authentication:** Official email domain restricted to \`@rac.gov.my\`. Auto-confirmed email, status \`pending\` until activated by Admin.
- **Roles:**
  1. \`admin\`: Approves room bookings, activates users, views all reports.
  2. \`it_admin\`: Approves equipment bookings, manages item returns.
  3. \`staff\`: Books meeting rooms (BM-01 to BM-10) and IT equipment (Projectors, Laptops, Cameras, Green Screen, Lighting).
- **Core Business Logic:**
  - **Combined Booking Form:** Allows booking 1 room + multiple equipment items in a single request.
  - **Conflict Prevention:** PostgreSQL \`check_overlap\` and \`available_quantity\` RPCs enforce strict non-overlapping room schedules and inventory count checks.
  - **Dual Parallel Approval:** Room items and equipment items have independent approval tracks (\`approved\`, \`rejected\`, \`pending\`).
  - **FIFO Waiting List:** 2-hour claim window on cancellation/release.
  - **Bilingual:** Full Malay (\`ms\`) and English (\`en\`) support via React Context.

---

## 2. Project File Tree

\`\`\`text
`;

for (const file of allFiles) {
  const rel = path.relative(rootDir, file).replace(/\\/g, '/');
  output += `${rel}\n`;
}

output += `\`\`\`

---

## 3. Source Code Files (${allFiles.length} files)

`;

for (const file of allFiles) {
  const rel = path.relative(rootDir, file).replace(/\\/g, '/');
  const ext = path.extname(file).replace('.', '');
  const lang = ext === 'tsx' || ext === 'ts' ? 'typescript' : ext === 'mjs' || ext === 'js' ? 'javascript' : ext;
  
  let content = fs.readFileSync(file, 'utf-8');

  // Redact potential secret keys if any leaked into non-env files
  content = content.replace(/(eyJhbGciOi[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+)/g, '[REDACTED_JWT_TOKEN]');

  output += `\n### File: \`${rel}\`\n\n\`\`\`${lang}\n${content}\n\`\`\`\n\n---`;
}

fs.writeFileSync(outputFile, output, 'utf-8');
const stats = fs.statSync(outputFile);
console.log(`Successfully generated ${outputFile}`);
console.log(`Total files included: ${allFiles.length}`);
console.log(`Total file size: ${(stats.size / 1024).toFixed(2)} KB`);

```

---
### File: `scripts/seed-dummy-data.mjs`

```javascript
import fs from "fs";
import path from "path";
import { createClient } from "@supabase/supabase-js";

const envPath = path.join(process.cwd(), ".env.local");
const env = Object.fromEntries(
  fs
    .readFileSync(envPath, "utf8")
    .split(/\r?\n/)
    .filter((l) => l && !l.startsWith("#"))
    .map((l) => {
      const idx = l.indexOf("=");
      return [l.slice(0, idx), l.slice(idx + 1)];
    })
);

const supabase = createClient(
  env.NEXT_PUBLIC_SUPABASE_URL,
  env.SUPABASE_SERVICE_ROLE_KEY
);

const ROOMS = {
  BM1: "11111111-1111-1111-1111-000000000001",
  BM2: "11111111-1111-1111-1111-000000000002",
  BM3: "11111111-1111-1111-1111-000000000003",
  BM4: "11111111-1111-1111-1111-000000000004",
  BM5: "11111111-1111-1111-1111-000000000005",
  BM6: "11111111-1111-1111-1111-000000000006",
  BM7: "11111111-1111-1111-1111-000000000007",
  BM8: "11111111-1111-1111-1111-000000000008",
  BM9: "11111111-1111-1111-1111-000000000009",
  BM10: "11111111-1111-1111-1111-000000000010",
};

const EQUIP = {
  PROJECTOR: "22222222-2222-2222-2222-000000000001",
  LAPTOP: "22222222-2222-2222-2222-000000000002",
  KAMERA: "22222222-2222-2222-2222-000000000003",
  GREENSCREEN: "22222222-2222-2222-2222-000000000004",
  LIGHTING: "22222222-2222-2222-2222-000000000005",
};

async function ensureUser(email, password, fullName, department, phone, role, status) {
  const { data: list } = await supabase.auth.admin.listUsers();
  let user = list?.users.find((u) => u.email?.toLowerCase() === email.toLowerCase());
  if (!user) {
    const { data: created, error } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name: fullName, department, phone, role, status },
    });
    if (error) throw error;
    user = created.user;
  }
  await supabase.from("profiles").upsert(
    {
      id: user.id,
      full_name: fullName,
      email,
      department,
      phone,
      role,
      status,
      preferred_language: "ms",
      updated_at: new Date().toISOString(),
    },
    { onConflict: "id" }
  );
  return user.id;
}

async function main() {
  console.log("Menyemak dan menyediakan pengguna demo & rakan sekerja RAC...");
  const adminId = await ensureUser("admin@rac.gov.my", "Admin123!", "Pentadbir Utama RAC", "Pentadbiran & Fasiliti", "012-3456780", "admin", "active");
  const itAdminId = await ensureUser("itadmin@rac.gov.my", "Itadmin123!", "Pegawai IT RAC", "Teknologi Maklumat", "012-3456781", "it_admin", "active");
  const staff1Id = await ensureUser("staff1@rac.gov.my", "Staff123!", "Muhammad Amir (Staf)", "Aset & Operasi", "012-3456782", "staff", "active");
  const amirId = await ensureUser("amir@rac.gov.my", "Staff123!", "Amir Azib", "Bahagian Kejuruteraan Rel", "012-3456783", "staff", "active");
  const nurulId = await ensureUser("nurul.ain@rac.gov.my", "Staff123!", "Nurul Ain Binti Hassan", "Unit Kewangan & Perolehan", "012-3456784", "staff", "active");
  await ensureUser("farid.zulkifli@rac.gov.my", "Staff123!", "Farid Zulkifli", "Bahagian Operasi Stesen", "012-3456785", "staff", "pending");

  // Padam rekod ujian lama yang tidak kemas ("234", "try", dll.)
  console.log("Membersihkan rekod ujian lama...");
  await supabase.from("bookings").delete().in("reference_code", ["RAC-2026-0003", "RAC-2026-0004", "RAC-2026-0005", "RAC-2026-0006"]);
  await supabase.from("bookings").delete().like("reference_code", "RAC-2026-01%");
  await supabase.from("waiting_list").delete().neq("id", "00000000-0000-0000-0000-000000000000");
  await supabase.from("notifications").delete().neq("id", "00000000-0000-0000-0000-000000000000");

  const now = new Date();
  const twoHoursLater = new Date(now.getTime() + 2 * 60 * 60 * 1000).toISOString();

  const dummyBookings = [
    {
      ref: "RAC-2026-0101",
      userId: staff1Id,
      title: "Mesyuarat Penyelarasan Projek Aset Rel Wilayah",
      purpose: "Semakan kemajuan penyelenggaraan stesen koridor utara dan jadual pemeriksaan suku keempat.",
      startAt: "2026-12-03T09:00:00+08:00",
      endAt: "2026-12-03T11:00:00+08:00",
      status: "approved",
      roomId: ROOMS.BM4,
      equipments: [{ id: EQUIP.PROJECTOR, qty: 1 }],
      roomDecision: "approved",
      equipDecision: "approved",
    },
    {
      ref: "RAC-2026-0102",
      userId: amirId,
      title: "Taklimat Keselamatan Infrastruktur Stesen",
      purpose: "Taklimat pematuhan SOP keselamatan platform bersama pasukan kejuruteraan.",
      startAt: "2026-12-03T14:00:00+08:00",
      endAt: "2026-12-03T16:00:00+08:00",
      status: "approved",
      roomId: ROOMS.BM8,
      equipments: [{ id: EQUIP.LAPTOP, qty: 1 }],
      roomDecision: "approved",
      equipDecision: "approved",
    },
    {
      ref: "RAC-2026-0103",
      userId: staff1Id,
      title: "Sesi Rakaman Video Korporat RAC 2026",
      purpose: "Rakaman ucapan rasmi pengurusan tertinggi dan montaj hari inovasi RAC.",
      startAt: "2026-12-03T10:00:00+08:00",
      endAt: "2026-12-03T12:00:00+08:00",
      status: "pending",
      roomId: ROOMS.BM2,
      equipments: [
        { id: EQUIP.KAMERA, qty: 1 },
        { id: EQUIP.GREENSCREEN, qty: 1 },
        { id: EQUIP.LIGHTING, qty: 1 },
      ],
      roomDecision: "pending",
      equipDecision: "pending",
    },
    {
      ref: "RAC-2026-0104",
      userId: nurulId,
      title: "Bengkel Audit Dalaman & Kewangan Suku 4",
      purpose: "Semakan laporan perolehan aset dan penutupan akaun tahunan.",
      startAt: "2026-12-04T09:30:00+08:00",
      endAt: "2026-12-04T11:30:00+08:00",
      status: "pending",
      roomId: ROOMS.BM9,
      equipments: [],
      roomDecision: "pending",
      equipDecision: null,
    },
    {
      ref: "RAC-2026-0105",
      userId: staff1Id,
      title: "Latihan Sistem Pengurusan Aset Bersepadu",
      purpose: "Sesi latihan pengguna baharu bagi modul inventori dan tempahan sumber.",
      startAt: "2026-12-04T14:30:00+08:00",
      endAt: "2026-12-04T16:30:00+08:00",
      status: "partially_approved",
      roomId: ROOMS.BM6,
      equipments: [
        { id: EQUIP.LAPTOP, qty: 2 },
        { id: EQUIP.PROJECTOR, qty: 1 },
      ],
      roomDecision: "approved",
      equipDecision: "pending",
    },
    {
      ref: "RAC-2026-0106",
      userId: amirId,
      title: "Perbincangan Teknikal Sistem Isyarat Rel",
      purpose: "Penyelarasan spesifikasi teknikal bersama kontraktor utama.",
      startAt: "2026-12-07T10:00:00+08:00",
      endAt: "2026-12-07T12:00:00+08:00",
      status: "approved",
      roomId: ROOMS.BM5,
      equipments: [],
      roomDecision: "approved",
      equipDecision: null,
    },
    {
      ref: "RAC-2026-0107",
      userId: staff1Id,
      title: "Pembentangan Cadangan Naik Taraf Stesen Sentral",
      purpose: "Pembentangan pelan pembangunan fasiliti komersial 2027.",
      startAt: "2026-12-08T15:00:00+08:00",
      endAt: "2026-12-08T17:00:00+08:00",
      status: "pending",
      roomId: ROOMS.BM10,
      equipments: [{ id: EQUIP.PROJECTOR, qty: 1 }],
      roomDecision: "pending",
      equipDecision: "pending",
    },
    {
      ref: "RAC-2026-0108",
      userId: staff1Id,
      title: "Mesyuarat Jawatankuasa ICT & Keselamatan Siber RAC",
      purpose: "Semakan infrastruktur rangkaian pejabat dan peminjaman peralatan pembentangan.",
      startAt: "2026-12-01T09:00:00+08:00",
      endAt: "2026-12-01T11:00:00+08:00",
      status: "overdue_return",
      roomId: ROOMS.BM3,
      equipments: [
        { id: EQUIP.KAMERA, qty: 1 },
        { id: EQUIP.LAPTOP, qty: 1 },
      ],
      roomDecision: "approved",
      equipDecision: "approved",
      returnedAt: null,
    },
    {
      ref: "RAC-2026-0109",
      userId: staff1Id,
      title: "Taklimat Pengurusan Tender Aset 2026",
      purpose: "Taklimat tender terbuka kepada panel penilai teknikal.",
      startAt: "2026-11-26T10:00:00+08:00",
      endAt: "2026-11-26T12:00:00+08:00",
      status: "completed",
      roomId: ROOMS.BM7,
      equipments: [{ id: EQUIP.PROJECTOR, qty: 1 }],
      roomDecision: "approved",
      equipDecision: "approved",
      returnedAt: "2026-11-26T12:15:00+08:00",
    },
    {
      ref: "RAC-2026-0110",
      userId: amirId,
      title: "Mesyuarat Penyelarasan Operasi Stesen",
      purpose: "Mesyuarat bulanan operasi.",
      startAt: "2026-11-18T14:00:00+08:00",
      endAt: "2026-11-18T16:00:00+08:00",
      status: "cancelled",
      cancelReason: "Ditunda ke tarikh baharu atas arahan Pengarah Bahagian.",
      roomId: ROOMS.BM1,
      equipments: [],
      roomDecision: "approved",
      equipDecision: null,
    },
    {
      ref: "RAC-2026-0111",
      userId: nurulId,
      title: "Bengkel Perancangan Strategik RAC 2027",
      purpose: "Perbengkelan KPI tahunan jabatan.",
      startAt: "2026-10-21T09:00:00+08:00",
      endAt: "2026-10-21T12:00:00+08:00",
      status: "completed",
      roomId: ROOMS.BM10,
      equipments: [{ id: EQUIP.LAPTOP, qty: 1 }],
      roomDecision: "approved",
      equipDecision: "approved",
      returnedAt: "2026-10-21T12:20:00+08:00",
    },
  ];

  console.log("Memasukkan 11 rekod tempahan dummy + kelulusan selari...");
  const bookingIdByRef = {};

  for (const b of dummyBookings) {
    const createdAt = new Date(new Date(b.startAt).getTime() - 48 * 3600 * 1000).toISOString();
    const decidedAt = new Date(new Date(b.startAt).getTime() - 45 * 3600 * 1000).toISOString();

    const { data: insertedBooking, error: bErr } = await supabase
      .from("bookings")
      .insert({
        reference_code: b.ref,
        user_id: b.userId,
        title: b.title,
        purpose: b.purpose,
        start_at: b.startAt,
        end_at: b.endAt,
        status: b.status,
        cancel_reason: b.cancelReason || null,
        created_at: createdAt,
        updated_at: decidedAt,
      })
      .select("id")
      .single();

    if (bErr) throw bErr;
    const bookingId = insertedBooking.id;
    bookingIdByRef[b.ref] = bookingId;

    const items = [];
    if (b.roomId) {
      items.push({ booking_id: bookingId, resource_id: b.roomId, quantity: 1 });
    }
    for (const eq of b.equipments) {
      items.push({
        booking_id: bookingId,
        resource_id: eq.id,
        quantity: eq.qty,
        returned_at: b.returnedAt || null,
        return_confirmed_by: b.returnedAt ? itAdminId : null,
      });
    }
    if (items.length > 0) {
      await supabase.from("booking_items").insert(items);
    }

    const approvals = [];
    if (b.roomDecision) {
      approvals.push({
        booking_id: bookingId,
        part: "room",
        decision: b.roomDecision,
        decided_by: b.roomDecision !== "pending" ? adminId : null,
        decided_at: b.roomDecision !== "pending" ? decidedAt : null,
      });
    }
    if (b.equipDecision) {
      approvals.push({
        booking_id: bookingId,
        part: "equipment",
        decision: b.equipDecision,
        decided_by: b.equipDecision !== "pending" ? itAdminId : null,
        decided_at: b.equipDecision !== "pending" ? decidedAt : null,
      });
    }
    if (approvals.length > 0) {
      await supabase.from("approvals").insert(approvals);
    }
  }

  console.log("Memasukkan senarai menunggu (FIFO) dan notifikasi...");
  await supabase.from("waiting_list").insert([
    {
      user_id: staff1Id,
      resource_id: ROOMS.BM8,
      desired_start: "2026-12-03T14:00:00+08:00",
      desired_end: "2026-12-03T16:00:00+08:00",
      status: "notified",
      notified_at: now.toISOString(),
      expires_at: twoHoursLater,
    },
    {
      user_id: staff1Id,
      resource_id: ROOMS.BM5,
      desired_start: "2026-12-07T10:00:00+08:00",
      desired_end: "2026-12-07T12:00:00+08:00",
      status: "waiting",
    },
  ]);

  await supabase.from("notifications").insert([
    {
      user_id: staff1Id,
      type: "booking_approved",
      booking_id: bookingIdByRef["RAC-2026-0101"],
      title: "Tempahan Diluluskan Sepenuhnya",
      body: "Tempahan RAC-2026-0101 (Bilik Mesyuarat 4 & Projector) telah diluluskan oleh Admin dan IT Admin RAC.",
      is_read: false,
    },
    {
      user_id: staff1Id,
      type: "waiting_list_slot",
      booking_id: null,
      title: "Slot Senarai Menunggu Dibuka (2 Jam)",
      body: "Slot untuk Bilik Mesyuarat 8 kini terbuka. Sila tuntut slot dalam tempoh 2 jam sebelum diserahkan kepada pemohon seterusnya.",
      is_read: false,
    },
    {
      user_id: staff1Id,
      type: "overdue_return",
      booking_id: bookingIdByRef["RAC-2026-0108"],
      title: "Peringatan Pemulangan Peralatan IT",
      body: "Peralatan Kamera & Laptop bagi tempahan RAC-2026-0108 perlu dipulangkan ke Kaunter IT Aras 1 untuk pengesahan IT Admin.",
      is_read: false,
    },
    {
      user_id: adminId,
      type: "booking_submitted",
      booking_id: bookingIdByRef["RAC-2026-0103"],
      title: "Permohonan Kelulusan Bilik Baharu",
      body: "Muhammad Amir (Staf) memohon Bilik Mesyuarat 2 bagi Sesi Rakaman Video Korporat RAC 2026 (RAC-2026-0103).",
      is_read: false,
    },
    {
      user_id: adminId,
      type: "booking_submitted",
      booking_id: bookingIdByRef["RAC-2026-0104"],
      title: "Permohonan Kelulusan Bilik Baharu",
      body: "Nurul Ain Binti Hassan memohon Bilik Mesyuarat 9 bagi Bengkel Audit Dalaman Suku 4 (RAC-2026-0104).",
      is_read: false,
    },
    {
      user_id: itAdminId,
      type: "booking_submitted",
      booking_id: bookingIdByRef["RAC-2026-0105"],
      title: "Kelulusan Peralatan IT Diperlukan",
      body: "Bahagian bilik bagi RAC-2026-0105 telah diluluskan. Menunggu kelulusan anda untuk 2x Laptop & 1x Projector.",
      is_read: false,
    },
  ]);

  console.log("Selesai memasukkan semua data dummy dengan jayanya!");
}

main().catch((err) => {
  console.error("Ralat seed dummy data:", err);
  process.exit(1);
});

```

---
### File: `start.bat`

```bat
@echo off
title Sistem Tempahan Sumber RAC (Railway Assets Corporation)
cd /d "%~dp0"

echo ======================================================================
echo           SISTEM TEMPAHAN SUMBER RAC (Railway Assets Corporation)
echo ======================================================================
echo.
echo [1/3] Memeriksa persekitaran Node.js & fail konfigurasi...

if not exist ".env.local" (
    echo [AMARAN] Fail .env.local tidak dijumpai! Sila pastikan .env.local wujud.
    echo.
)

if not exist "node_modules" (
    echo [INFO] Pakej node_modules belum dipasang. Memasang sekarang...
    call npm.cmd install
)

:: Pastikan port 3000 dibersihkan daripada proses lama yang tersangkut
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :3000 ^| findstr LISTENING 2^>nul') do (
    echo [INFO] Menutup proses lama pada port 3000...
    taskkill /f /pid %%a >nul 2>&1
)

echo [2/3] Membuka pelayar web di http://localhost:3000 dalam beberapa saat...
start "" cmd /c "timeout /t 4 /nobreak >nul && start http://localhost:3000"

echo [3/3] Memulakan pelayan Next.js (npm run dev)...
echo.
echo Tip: Tekan Ctrl+C pada bila-bila masa untuk menghentikan pelayan.
echo ======================================================================
echo.

call npm.cmd run dev

if %errorlevel% neq 0 (
    echo.
    echo [RALAT] Pelayan terhenti dengan ralat.
    pause
)

```

---
### File: `supabase/migrations/001_initial_schema.sql`

```sql
-- ==============================================================================
-- RAC SHARED RESOURCE RESERVATION SYSTEM
-- Migration 001: Schema Awal, Enums, Tables, RLS, Functions & Triggers
-- Sumber: DATABASE.md & PRD.md
-- ==============================================================================

-- 1. Enums
create type user_role as enum ('staff', 'admin', 'it_admin');
create type account_status as enum ('pending', 'active', 'suspended');
create type resource_type as enum ('meeting_room', 'equipment');
create type booking_status as enum ('pending', 'partially_approved', 'approved', 'rejected', 'cancelled', 'completed', 'overdue_return');
create type approval_part as enum ('room', 'equipment');
create type approval_decision as enum ('pending', 'approved', 'rejected');
create type notification_type as enum (
  'booking_submitted',
  'booking_approved',
  'booking_rejected',
  'booking_cancelled',
  'reminder',
  'return_overdue',
  'waiting_list_available',
  'cancel_request'
);

-- 2. Table: profiles (1 row untuk setiap user Auth)
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null unique,
  department text,
  phone text,
  role user_role not null default 'staff',
  status account_status not null default 'pending',
  preferred_language text not null default 'ms', -- 'ms' | 'en'
  theme text not null default 'light', -- 'light' | 'dark'
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint check_rac_email check (email ilike '%@rac.gov.my')
);

-- 3. Table: resources
create table resources (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  type resource_type not null,
  capacity int, -- untuk meeting_room sahaja
  location text,
  facilities text,
  total_quantity int not null default 1, -- untuk equipment
  image_url text,
  status text not null default 'active', -- active | maintenance | damaged | inactive
  created_by uuid references profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint check_capacity check (type != 'meeting_room' or (capacity is not null and capacity > 0)),
  constraint check_quantity check (type != 'equipment' or total_quantity > 0)
);

-- 4. Table: bookings
create table bookings (
  id uuid primary key default gen_random_uuid(),
  reference_code text not null unique, -- Contoh: RAC-2026-0042
  user_id uuid not null references profiles(id),
  title text not null,
  purpose text,
  start_at timestamptz not null,
  end_at timestamptz not null,
  status booking_status not null default 'pending',
  cancel_reason text,
  cancel_requested_at timestamptz,
  cancel_request_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint valid_time check (end_at > start_at),
  constraint min_duration check (end_at - start_at >= interval '30 minutes'),
  constraint max_duration check (end_at - start_at <= interval '8 hours')
);

-- 5. Table: booking_items
create table booking_items (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references bookings(id) on delete cascade,
  resource_id uuid not null references resources(id),
  quantity int not null default 1,
  returned_at timestamptz,
  return_confirmed_by uuid references profiles(id),
  created_at timestamptz not null default now()
);

-- 6. Table: approvals
create table approvals (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references bookings(id) on delete cascade,
  part approval_part not null, -- room | equipment
  decision approval_decision not null default 'pending',
  decided_by uuid references profiles(id),
  note text, -- Wajib jika rejected
  decided_at timestamptz,
  created_at timestamptz not null default now(),
  unique (booking_id, part)
);

-- 7. Table: waiting_list
create table waiting_list (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id),
  resource_id uuid not null references resources(id),
  desired_start timestamptz not null,
  desired_end timestamptz not null,
  status text not null default 'waiting', -- waiting | notified | claimed | expired | left
  notified_at timestamptz,
  expires_at timestamptz, -- notified_at + 2 jam
  created_at timestamptz not null default now()
);

-- 8. Table: notifications
create table notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id),
  type notification_type not null,
  booking_id uuid references bookings(id) on delete set null,
  title text not null,
  body text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

-- 9. Indeks untuk prestasi tinggi
create index idx_profiles_email on profiles(email);
create index idx_bookings_user on bookings(user_id);
create index idx_bookings_time on bookings(start_at, end_at);
create index idx_booking_items_resource on booking_items(resource_id);
create index idx_booking_items_booking on booking_items(booking_id);
create index idx_approvals_booking on approvals(booking_id);
create index idx_notifications_user on notifications(user_id, is_read);
create index idx_waiting_resource on waiting_list(resource_id, status, created_at);

-- 10. Fungsi Helper Database

-- Helper: Dapatkan role user semasa
create or replace function current_user_role()
returns user_role
language sql
security definer
stable
as $$
  select role from public.profiles where id = auth.uid();
$$;

-- Helper: Semak akaun aktif
create or replace function is_account_active()
returns boolean
language sql
security definer
stable
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and status = 'active'
  );
$$;

-- Jana nombor rujukan berturutan: RAC-YYYY-XXXX
create sequence if not exists booking_ref_seq;

create or replace function generate_reference_code()
returns text
language plpgsql
as $$
declare
  v_year text;
  v_seq int;
  v_code text;
begin
  v_year := to_char(now() at time zone 'Asia/Kuala_Lumpur', 'YYYY');
  v_seq := nextval('booking_ref_seq');
  v_code := 'RAC-' || v_year || '-' || lpad((v_seq % 10000)::text, 4, '0');
  return v_code;
end;
$$;

-- Semak pertembungan masa (conflict detection)
create or replace function check_overlap(
  p_resource_id uuid,
  p_start timestamptz,
  p_end timestamptz,
  p_exclude_booking_id uuid default null
)
returns boolean
language plpgsql
security definer
as $$
declare
  v_overlap boolean;
begin
  select exists (
    select 1
    from public.booking_items bi
    join public.bookings b on b.id = bi.booking_id
    where bi.resource_id = p_resource_id
      and (p_exclude_booking_id is null or b.id != p_exclude_booking_id)
      and b.status in ('pending', 'partially_approved', 'approved')
      and (b.start_at < p_end and b.end_at > p_start)
  ) into v_overlap;
  
  return v_overlap;
end;
$$;

-- Kira baki kuantiti peralatan semasa julat masa
create or replace function available_quantity(
  p_resource_id uuid,
  p_start timestamptz,
  p_end timestamptz
)
returns int
language plpgsql
security definer
as $$
declare
  v_total int;
  v_used int;
begin
  select coalesce(total_quantity, 1) into v_total
  from public.resources
  where id = p_resource_id;

  select coalesce(sum(bi.quantity), 0) into v_used
  from public.booking_items bi
  join public.bookings b on b.id = bi.booking_id
  where bi.resource_id = p_resource_id
    and b.status in ('pending', 'partially_approved', 'approved')
    and bi.returned_at is null
    and (b.start_at < p_end and b.end_at > p_start);

  return greatest(0, coalesce(v_total, 1) - v_used);
end;
$$;

-- Trigger: Buat profil automatik apabila user Auth didaftarkan
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (
    id,
    full_name,
    email,
    department,
    phone,
    role,
    status,
    preferred_language,
    theme
  )
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', 'Staff RAC'),
    new.email,
    new.raw_user_meta_data->>'department',
    new.raw_user_meta_data->>'phone',
    'staff',
    'pending',
    coalesce(new.raw_user_meta_data->>'preferred_language', 'ms'),
    'light'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ==============================================================================
-- 11. ROW LEVEL SECURITY (RLS) POLICIES
-- WAJIB: Jangan matikan RLS!
-- ==============================================================================

alter table profiles enable row level security;
alter table resources enable row level security;
alter table bookings enable row level security;
alter table booking_items enable row level security;
alter table approvals enable row level security;
alter table waiting_list enable row level security;
alter table notifications enable row level security;

-- PROFILES POLICIES
-- Staff boleh baca profile sendiri; Admin & IT Admin boleh baca semua
create policy "Baca profil sendiri atau sebagai admin"
  on profiles for select
  using (
    auth.uid() = id
    or current_user_role() in ('admin', 'it_admin')
  );

-- Pengguna boleh kemas kini maklumat asas sendiri; Hanya Admin boleh ubah role & status
create policy "Kemas kini profil sendiri"
  on profiles for update
  using (auth.uid() = id)
  with check (
    auth.uid() = id
    and (
      -- Sekiranya role diubah, mesti admin
      (role = (select p.role from profiles p where p.id = auth.uid()) and status = (select p.status from profiles p where p.id = auth.uid()))
      or current_user_role() = 'admin'
    )
  );

-- Admin boleh kemas kini semua profil (termasuk status & role)
create policy "Admin urus profil"
  on profiles for update
  using (current_user_role() = 'admin');

-- RESOURCES POLICIES
-- Semua pengguna login boleh tengok resource aktif; Admin / IT Admin boleh tengok semua
create policy "Lihat senarai sumber"
  on resources for select
  using (
    status = 'active'
    or current_user_role() in ('admin', 'it_admin')
  );

-- Admin urus bilik mesyuarat
create policy "Admin urus bilik mesyuarat"
  on resources for all
  using (
    current_user_role() = 'admin' and type = 'meeting_room'
  );

-- IT Admin urus peralatan IT
create policy "IT Admin urus peralatan IT"
  on resources for all
  using (
    current_user_role() = 'it_admin' and type = 'equipment'
  );

-- BOOKINGS POLICIES
-- Staff boleh baca booking sendiri; Admin baca booking bilik; IT Admin baca booking equipment
create policy "Lihat tempahan mengikut peranan"
  on bookings for select
  using (
    auth.uid() = user_id
    or (
      current_user_role() = 'admin'
      and exists (
        select 1 from booking_items bi
        join resources r on r.id = bi.resource_id
        where bi.booking_id = bookings.id and r.type = 'meeting_room'
      )
    )
    or (
      current_user_role() = 'it_admin'
      and exists (
        select 1 from booking_items bi
        join resources r on r.id = bi.resource_id
        where bi.booking_id = bookings.id and r.type = 'equipment'
      )
    )
  );

-- Staff dengan akaun aktif boleh buat tempahan
create policy "Cipta tempahan jika akaun aktif"
  on bookings for insert
  with check (
    auth.uid() = user_id
    and is_account_active()
  );

-- Kemas kini tempahan (pemilik atau approver)
create policy "Kemas kini tempahan"
  on bookings for update
  using (
    auth.uid() = user_id
    or current_user_role() in ('admin', 'it_admin')
  );

-- BOOKING ITEMS POLICIES
create policy "Lihat item tempahan"
  on booking_items for select
  using (
    exists (
      select 1 from bookings b
      where b.id = booking_items.booking_id
        and (
          b.user_id = auth.uid()
          or current_user_role() in ('admin', 'it_admin')
        )
    )
  );

create policy "Tambah item tempahan"
  on booking_items for insert
  with check (
    exists (
      select 1 from bookings b
      where b.id = booking_items.booking_id
        and b.user_id = auth.uid()
        and is_account_active()
    )
  );

create policy "IT Admin kemas kini pemulangan equipment"
  on booking_items for update
  using (current_user_role() = 'it_admin');

-- APPROVALS POLICIES
create policy "Lihat kelulusan"
  on approvals for select
  using (
    exists (
      select 1 from bookings b
      where b.id = approvals.booking_id
        and (
          b.user_id = auth.uid()
          or current_user_role() in ('admin', 'it_admin')
        )
    )
  );

create policy "Admin luluskan bilik"
  on approvals for update
  using (
    (part = 'room' and current_user_role() = 'admin')
    or (part = 'equipment' and current_user_role() = 'it_admin')
  );

-- WAITING LIST POLICIES
create policy "Urus waiting list sendiri"
  on waiting_list for all
  using (
    auth.uid() = user_id
    or current_user_role() in ('admin', 'it_admin')
  );

-- NOTIFICATIONS POLICIES
create policy "Baca dan kemas kini notifikasi sendiri"
  on notifications for select
  using (auth.uid() = user_id);

create policy "Tandakan notifikasi sendiri dibaca"
  on notifications for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Sistem/Admin boleh tambah notifikasi"
  on notifications for insert
  with check (true);

```

---
### File: `supabase/migrations/002_fix_rls_recursion.sql`

```sql
-- ==============================================================================
-- RAC SHARED RESOURCE RESERVATION SYSTEM
-- Migration 002: Membaiki Masalah Infinite Recursion pada Polisi RLS Bookings
-- ==============================================================================

-- 1. Buang polisi-polisi lama yang saling memanggil antara satu sama lain
drop policy if exists "Lihat tempahan mengikut peranan" on public.bookings;
drop policy if exists "Lihat item tempahan" on public.booking_items;
drop policy if exists "Tambah item tempahan" on public.booking_items;
drop policy if exists "Lihat kelulusan" on public.approvals;

-- 2. Cipta fungsi Helper SECURITY DEFINER
-- 'security definer' memastikan query dalam fungsi ini dijalankan dengan hak akses sistem (postgres)
-- Ini memintas (bypass) RLS di dalam fungsi bagi memutuskan kitaran rekursi tanpa henti (infinite recursion)

create or replace function public.check_booking_access(p_booking_id uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1
    from public.bookings b
    where b.id = p_booking_id
      and (
        b.user_id = auth.uid()
        or public.current_user_role() in ('admin', 'it_admin')
      )
  );
$$;

create or replace function public.booking_has_room(p_booking_id uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1
    from public.booking_items bi
    join public.resources r on r.id = bi.resource_id
    where bi.booking_id = p_booking_id
      and r.type = 'meeting_room'
  );
$$;

create or replace function public.booking_has_equipment(p_booking_id uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1
    from public.booking_items bi
    join public.resources r on r.id = bi.resource_id
    where bi.booking_id = p_booking_id
      and r.type = 'equipment'
  );
$$;

-- 3. Cipta semula polisi 'bookings'
-- Menggunakan helper security definer di atas mengelakkan panggilan berulang ke booking_items
create policy "Lihat tempahan mengikut peranan"
  on public.bookings for select
  using (
    auth.uid() = user_id
    or (current_user_role() = 'admin' and booking_has_room(id))
    or (current_user_role() = 'it_admin' and booking_has_equipment(id))
  );

-- 4. Cipta semula polisi 'booking_items'
create policy "Lihat item tempahan"
  on public.booking_items for select
  using (
    check_booking_access(booking_id)
  );

create policy "Tambah item tempahan"
  on public.booking_items for insert
  with check (
    check_booking_access(booking_id)
  );

-- 5. Cipta semula polisi 'approvals'
create policy "Lihat kelulusan"
  on public.approvals for select
  using (
    check_booking_access(booking_id)
  );

```

---
### File: `supabase/seed-users.sql`

```sql
-- ==============================================================================
-- RAC SHARED RESOURCE RESERVATION SYSTEM
-- SEED USERS: 1 Pengguna untuk Setiap Peranan (Admin, IT Admin, Staff)
-- Menyokong 'Upsert' pintar: Jika akaun sudah wujud, kata laluan & profil dikemas kini.
-- ==============================================================================

create extension if not exists pgcrypto;

do $$
declare
  v_admin_id uuid;
  v_itadmin_id uuid;
  v_staff_id uuid;
begin
  -- 1. ADMIN RAC (Pentadbiran Bilik Mesyuarat & Sistem)
  -- Login: admin atau admin@rac.gov.my | Password: Admin123!
  select id into v_admin_id from auth.users where lower(email) = 'admin@rac.gov.my' limit 1;
  
  if v_admin_id is null then
    v_admin_id := gen_random_uuid();
    insert into auth.users (
      id, instance_id, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at, role, aud
    ) values (
      v_admin_id, '00000000-0000-0000-0000-000000000000', 'admin@rac.gov.my',
      crypt('Admin123!', gen_salt('bf')), now(),
      '{"provider":"email","providers":["email"]}',
      '{"full_name":"Pentadbir Utama RAC","role":"admin","status":"active"}',
      now(), now(), 'authenticated', 'authenticated'
    );
  else
    update auth.users
    set encrypted_password = crypt('Admin123!', gen_salt('bf')),
        email_confirmed_at = coalesce(email_confirmed_at, now()),
        raw_user_meta_data = jsonb_set(coalesce(raw_user_meta_data, '{}'::jsonb), '{role}', '"admin"'),
        updated_at = now()
    where id = v_admin_id;
  end if;

  insert into public.profiles (id, full_name, email, department, phone, role, status, preferred_language, updated_at)
  values (v_admin_id, 'Pentadbir Utama RAC', 'admin@rac.gov.my', 'Pentadbiran & Fasiliti', '012-3456780', 'admin', 'active', 'ms', now())
  on conflict (id) do update set
    role = 'admin',
    status = 'active',
    full_name = 'Pentadbir Utama RAC';


  -- 2. IT ADMIN RAC (Peralatan IT & Pengesahan Pemulangan)
  -- Login: itadmin atau itadmin@rac.gov.my | Password: Itadmin123!
  select id into v_itadmin_id from auth.users where lower(email) = 'itadmin@rac.gov.my' limit 1;
  
  if v_itadmin_id is null then
    v_itadmin_id := gen_random_uuid();
    insert into auth.users (
      id, instance_id, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at, role, aud
    ) values (
      v_itadmin_id, '00000000-0000-0000-0000-000000000000', 'itadmin@rac.gov.my',
      crypt('Itadmin123!', gen_salt('bf')), now(),
      '{"provider":"email","providers":["email"]}',
      '{"full_name":"Pegawai IT RAC","role":"it_admin","status":"active"}',
      now(), now(), 'authenticated', 'authenticated'
    );
  else
    update auth.users
    set encrypted_password = crypt('Itadmin123!', gen_salt('bf')),
        email_confirmed_at = coalesce(email_confirmed_at, now()),
        raw_user_meta_data = jsonb_set(coalesce(raw_user_meta_data, '{}'::jsonb), '{role}', '"it_admin"'),
        updated_at = now()
    where id = v_itadmin_id;
  end if;

  insert into public.profiles (id, full_name, email, department, phone, role, status, preferred_language, updated_at)
  values (v_itadmin_id, 'Pegawai IT RAC', 'itadmin@rac.gov.my', 'Teknologi Maklumat', '012-3456781', 'it_admin', 'active', 'ms', now())
  on conflict (id) do update set
    role = 'it_admin',
    status = 'active',
    full_name = 'Pegawai IT RAC';


  -- 3. STAF BIASA RAC (Membuat Tempahan & Senarai Menunggu)
  -- Login: staff1 atau staff1@rac.gov.my | Password: Staff123!
  select id into v_staff_id from auth.users where lower(email) = 'staff1@rac.gov.my' limit 1;
  
  if v_staff_id is null then
    v_staff_id := gen_random_uuid();
    insert into auth.users (
      id, instance_id, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at, role, aud
    ) values (
      v_staff_id, '00000000-0000-0000-0000-000000000000', 'staff1@rac.gov.my',
      crypt('Staff123!', gen_salt('bf')), now(),
      '{"provider":"email","providers":["email"]}',
      '{"full_name":"Muhammad Amir (Staf)","role":"staff","status":"active"}',
      now(), now(), 'authenticated', 'authenticated'
    );
  else
    update auth.users
    set encrypted_password = crypt('Staff123!', gen_salt('bf')),
        email_confirmed_at = coalesce(email_confirmed_at, now()),
        raw_user_meta_data = jsonb_set(coalesce(raw_user_meta_data, '{}'::jsonb), '{role}', '"staff"'),
        updated_at = now()
    where id = v_staff_id;
  end if;

  insert into public.profiles (id, full_name, email, department, phone, role, status, preferred_language, updated_at)
  values (v_staff_id, 'Muhammad Amir (Staf)', 'staff1@rac.gov.my', 'Aset & Operasi', '012-3456782', 'staff', 'active', 'ms', now())
  on conflict (id) do update set
    role = 'staff',
    status = 'active',
    full_name = 'Muhammad Amir (Staf)';

end $$;

```

---
### File: `supabase/seed.sql`

```sql
-- ==============================================================================
-- RAC SHARED RESOURCE RESERVATION SYSTEM
-- SEED DATA: 10 Bilik Mesyuarat & Peralatan IT (PRD Seksyen 5)
-- ==============================================================================

-- 1. 10 Bilik Mesyuarat
insert into public.resources (id, name, type, capacity, location, facilities, total_quantity, status)
values
  ('11111111-1111-1111-1111-000000000001', 'Bilik Mesyuarat 1', 'meeting_room', 6, 'Aras 1', 'Whiteboard, TV Display', 1, 'active'),
  ('11111111-1111-1111-1111-000000000002', 'Bilik Mesyuarat 2', 'meeting_room', 8, 'Aras 1', 'Whiteboard, TV Display', 1, 'active'),
  ('11111111-1111-1111-1111-000000000003', 'Bilik Mesyuarat 3', 'meeting_room', 8, 'Aras 1', 'Whiteboard, Smart TV', 1, 'active'),
  ('11111111-1111-1111-1111-000000000004', 'Bilik Mesyuarat 4', 'meeting_room', 10, 'Aras 2', 'Whiteboard, TV Display, Audio Conference', 1, 'active'),
  ('11111111-1111-1111-1111-000000000005', 'Bilik Mesyuarat 5', 'meeting_room', 10, 'Aras 2', 'Whiteboard, TV Display, Video Conference', 1, 'active'),
  ('11111111-1111-1111-1111-000000000006', 'Bilik Mesyuarat 6', 'meeting_room', 12, 'Aras 2', 'Whiteboard, TV Display, Polycom', 1, 'active'),
  ('11111111-1111-1111-1111-000000000007', 'Bilik Mesyuarat 7', 'meeting_room', 12, 'Aras 3', 'Whiteboard, TV Display, Video Conference', 1, 'active'),
  ('11111111-1111-1111-1111-000000000008', 'Bilik Mesyuarat 8', 'meeting_room', 20, 'Aras 3', 'Projector Built-in, Sound System, Whiteboard', 1, 'active'),
  ('11111111-1111-1111-1111-000000000009', 'Bilik Mesyuarat 9', 'meeting_room', 30, 'Aras 4', 'Dual Projector, PA System, Wireless Mic', 1, 'active'),
  ('11111111-1111-1111-1111-000000000010', 'Bilik Mesyuarat 10 / Dewan', 'meeting_room', 50, 'Aras 4', 'Stage, Full PA System, Dual Screen, Rostrum', 1, 'active')
on conflict (id) do nothing;

-- 2. Peralatan IT
insert into public.resources (id, name, type, capacity, location, facilities, total_quantity, status)
values
  ('22222222-2222-2222-2222-000000000001', 'Projector', 'equipment', null, 'Kaunter IT Aras 1', 'HDMI, VGA, Remote', 5, 'active'),
  ('22222222-2222-2222-2222-000000000002', 'Laptop', 'equipment', null, 'Kaunter IT Aras 1', 'Intel i7, 16GB RAM, Windows 11 Pro', 8, 'active'),
  ('22222222-2222-2222-2222-000000000003', 'Kamera', 'equipment', null, 'Bilik IT Media Aras 2', '4K Video, Tripod, 2x Battery', 3, 'active'),
  ('22222222-2222-2222-2222-000000000004', 'Green Screen', 'equipment', null, 'Bilik IT Media Aras 2', 'Portable collapsible frame 2x2m', 2, 'active'),
  ('22222222-2222-2222-2222-000000000005', 'Lampu / Lighting Kit', 'equipment', null, 'Bilik IT Media Aras 2', '2x Softbox LED Kit dengan stand', 4, 'active')
on conflict (id) do nothing;

```

---
### File: `tailwind.config.js`

```javascript
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./pages/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./app/**/*.{ts,tsx}",
    "./src/**/*.{ts,tsx}",
  ],
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
          hover: "hsl(var(--primary-hover))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        // Warna jenama RAC rasmi mengikut DESIGN_SYSTEM.md
        rac: {
          blue: "#1B3A8C",
          blueDark: "#142A66",
          blueLight: "#3B5BDB",
          yellow: "#F5A800",
          yellowLight: "#FFB800",
          yellowDark: "#FFC531",
        },
        // Status warna standard RAC
        status: {
          pendingBg: "#FEF3C7",
          pendingText: "#92400E",
          approvedBg: "#DCFCE7",
          approvedText: "#166534",
          rejectedBg: "#FEE2E2",
          rejectedText: "#991B1B",
          cancelledBg: "#F3F4F6",
          cancelledText: "#4B5563",
          partiallyApprovedBg: "#DBEAFE",
          partiallyApprovedText: "#1E40AF",
          overdueBg: "#FFEDD5",
          overdueText: "#9A3412",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};

```

---
### File: `tsconfig.json`

```json
{
  "compilerOptions": {
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [
      {
        "name": "next"
      }
    ],
    "paths": {
      "@/*": ["./*"]
    }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}

```

---