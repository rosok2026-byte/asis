export type Role =
  | 'platform_admin'
  | 'admin_sekolah'
  | 'kepala_sekolah'
  | 'tata_usaha'
  | 'bendahara'
  | 'guru'
  | 'wali_kelas'
  | 'siswa'
  | 'orang_tua'

export interface SessionUser {
  id: string
  name: string
  email?: string | null
  role: Role
  kodeSekolah: string | null
  tipe: 'platform_admin' | 'sekolah'
  username: string | null
}

export type ActionResult<T = void> =
  | { success: true; data?: T; message?: string }
  | { success: false; error: string }
