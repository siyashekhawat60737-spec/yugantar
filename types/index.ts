/**
 * Database Category entity.
 */
export interface Category {
  id: string;
  name: string;
  slug: string;
  icon: string | null;
  color: string | null;
  created_at: string;
}

/**
 * Database Profile entity (linked to auth.users).
 */
export interface Profile {
  id: string;
  username: string;
  avatar_url: string | null;
  bio: string | null;
  role: "user" | "admin";
  created_at: string;
}

/**
 * Database Talk entity.
 */
export interface Talk {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  content: string | null;
  category: string | null; // UUID referencing Category.id
  author_id: string; // UUID referencing Profile.id
  views: number;
  likes: number;
  status: "draft" | "published" | "archived";
  cover_image_url?: string | null;
  created_at: string;
}

/**
 * Rich Talk entity with joined relation models (e.g. from Supabase queries).
 */
export interface TalkWithRelations extends Talk {
  profiles?: Profile | null;
  categories?: Category | null;
}
