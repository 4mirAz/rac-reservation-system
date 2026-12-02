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
