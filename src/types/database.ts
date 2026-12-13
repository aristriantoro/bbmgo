export type UserRole = "admin" | "petugas" | "user";

export type QueueStatusType = "sepi" | "sedang" | "padat" | "belum_diketahui";
export type FuelStatusType = "tersedia" | "terbatas" | "habis" | "belum_diketahui";
export type OperationalStatusType = "operasional" | "tutup_sementara" | "belum_diketahui";
export type ReportType =
  | "antrean_panjang"
  | "bbm_habis"
  | "bbm_tersedia"
  | "kemacetan"
  | "lainnya";
export type ReportStatusType = "menunggu" | "diverifikasi" | "ditolak";

export interface UserRecord {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  password_hash: string;
  role: UserRole;
  is_active: boolean;
  last_login_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface SafeUser {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  role: UserRole;
  is_active: boolean;
  last_login_at: string | null;
  created_at: string;
}

export interface FuelTypeRecord {
  id: number;
  code: string;
  name: string;
  provider: string;
  description: string | null;
}

export interface SpbuFuelItem {
  id: number;
  spbu_id: number;
  fuel_type_id: number;
  fuel_code: string;
  fuel_name: string;
  provider: string;
  status: FuelStatusType;
  updated_by?: number | null;
  updated_by_name?: string | null;
  updated_at: string;
}

export interface SpbuWithDetails {
  id: number;
  code: string;
  name: string;
  address: string;
  province: string;
  city: string;
  district: string;
  latitude: number;
  longitude: number;
  operator_name: string | null;
  operator_verified: boolean;
  operational_status: OperationalStatusType;
  source: string;
  osm_id: string | null;
  is_demo: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  queue_status: QueueStatusType;
  queue_updated_at: string | null;
  queue_updated_by?: number | null;
  queue_updated_by_name?: string | null;
  fuels: SpbuFuelItem[];
  distance_km?: number;
}

export interface RecommendedSpbu extends SpbuWithDetails {
  distance_km: number;
  score: number;
  reasons: string[];
}

export interface ReportWithDetails {
  id: number;
  user_id: number;
  user_name?: string;
  user_email?: string;
  spbu_id: number;
  spbu_name?: string;
  spbu_code?: string;
  fuel_type_id: number | null;
  fuel_name?: string | null;
  report_type: ReportType;
  description: string | null;
  photo_path: string | null;
  status: ReportStatusType;
  created_at: string;
  verification?: {
    id: number;
    admin_id: number;
    admin_name?: string;
    decision: "diverifikasi" | "ditolak";
    note: string | null;
    applied_to_spbu: boolean;
    verified_at: string;
  } | null;
}

export interface QueueHistoryRecord {
  id: number;
  spbu_id: number;
  spbu_name?: string;
  spbu_code?: string;
  old_status: QueueStatusType | null;
  new_status: QueueStatusType;
  changed_by: number | null;
  changed_by_name?: string | null;
  changed_by_role?: UserRole | null;
  source: "admin" | "petugas" | "laporan";
  report_id: number | null;
  created_at: string;
}

export interface FuelHistoryRecord {
  id: number;
  spbu_id: number;
  spbu_name?: string;
  spbu_code?: string;
  fuel_type_id: number;
  fuel_name?: string;
  fuel_code?: string;
  old_status: FuelStatusType | null;
  new_status: FuelStatusType;
  changed_by: number | null;
  changed_by_name?: string | null;
  changed_by_role?: UserRole | null;
  source: "admin" | "petugas" | "laporan";
  created_at: string;
}

export interface PetugasAssignmentRecord {
  id: number;
  petugas_id: number;
  spbu_id: number;
  spbu_name?: string;
  spbu_code?: string;
  assigned_by: number | null;
  assigned_at: string;
}

export interface PetugasWithAssignments extends SafeUser {
  assigned_spbus: {
    id: number;
    code: string;
    name: string;
    city: string;
    district: string;
  }[];
  total_updates?: number;
}

export interface ActivityLogRecord {
  id: number;
  user_id: number | null;
  user_name?: string | null;
  user_role?: UserRole | null;
  action: string;
  entity: string | null;
  entity_id: number | null;
  description: string | null;
  ip_address: string | null;
  created_at: string;
}

export interface PublicStats {
  totalSpbu: number;
  verifiedPertaminaSpbu: number;
  unverifiedSpbu: number;
  queueCounts: Record<QueueStatusType, number>;
  fuelAvailableCounts: Record<string, number>;
  totalReports: number;
  verifiedReports: number;
  configured: boolean;
}
