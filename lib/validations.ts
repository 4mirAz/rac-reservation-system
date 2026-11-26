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
