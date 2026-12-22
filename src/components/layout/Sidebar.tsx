'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { signOut, useSession } from 'next-auth/react'
import type { Role } from '@/types'

interface NavItem {
  href: string
  label: string
  icon: string
  roles?: Role[]
}

const navItems: NavItem[] = [
  { href: '/dashboard', label: 'Dashboard', icon: '🏠' },
  { href: '/profil', label: 'Profil Saya', icon: '👤' },
  { href: '/profil/institusi', label: 'Pengaturan Institusi', icon: '🏫', roles: ['admin_sekolah', 'kepala_sekolah'] },
  { href: '/platform/sekolah', label: 'Kelola Sekolah', icon: '🏫', roles: ['platform_admin'] },
  { href: '/master/tahun-ajaran', label: 'Tahun Ajaran', icon: '📅', roles: ['admin_sekolah', 'tata_usaha', 'kepala_sekolah'] },
  { href: '/master/semester', label: 'Semester', icon: '📆', roles: ['admin_sekolah', 'tata_usaha', 'kepala_sekolah'] },
  { href: '/master/kelas', label: 'Kelas', icon: '🏷️', roles: ['admin_sekolah', 'tata_usaha', 'kepala_sekolah'] },
  { href: '/master/rombel', label: 'Rombel', icon: '👥', roles: ['admin_sekolah', 'tata_usaha', 'kepala_sekolah'] },
  { href: '/master/mata-pelajaran', label: 'Mata Pelajaran', icon: '📚', roles: ['admin_sekolah', 'tata_usaha', 'kepala_sekolah'] },
  { href: '/kesiswaan/siswa', label: 'Data Siswa', icon: '🎒', roles: ['admin_sekolah', 'tata_usaha', 'kepala_sekolah', 'wali_kelas'] },
  { href: '/kesiswaan/orang-tua', label: 'Orang Tua', icon: '👨‍👩‍👧', roles: ['admin_sekolah', 'tata_usaha', 'kepala_sekolah'] },
  { href: '/kepegawaian/guru', label: 'Data Guru', icon: '👨‍🏫', roles: ['admin_sekolah', 'tata_usaha', 'kepala_sekolah'] },
  { href: '/akademik/penugasan', label: 'Penugasan Guru', icon: '📋', roles: ['admin_sekolah', 'tata_usaha', 'kepala_sekolah'] },
  { href: '/akademik/wali-kelas', label: 'Wali Kelas', icon: '👩‍🏫', roles: ['admin_sekolah', 'tata_usaha', 'kepala_sekolah'] },
  { href: '/akademik/jadwal', label: 'Jadwal', icon: '🗓️', roles: ['admin_sekolah', 'tata_usaha', 'kepala_sekolah'] },
  { href: '/akademik/jadwal/lihat', label: 'Jadwal Saya', icon: '🗓️', roles: ['guru', 'wali_kelas', 'siswa', 'orang_tua'] },
  { href: '/akademik/penilaian', label: 'Penilaian', icon: '📝', roles: ['admin_sekolah', 'tata_usaha', 'kepala_sekolah', 'guru', 'wali_kelas', 'siswa', 'orang_tua'] },
  { href: '/akademik/rapor', label: 'Rapor', icon: '📄', roles: ['admin_sekolah', 'tata_usaha', 'kepala_sekolah', 'guru', 'wali_kelas', 'siswa', 'orang_tua'] },
  { href: '/presensi/siswa', label: 'Presensi', icon: '✅', roles: ['admin_sekolah', 'tata_usaha', 'kepala_sekolah', 'guru', 'wali_kelas', 'siswa', 'orang_tua'] },
  { href: '/presensi/izin', label: 'Pengajuan Izin', icon: '📄', roles: ['admin_sekolah', 'tata_usaha', 'kepala_sekolah', 'guru', 'wali_kelas', 'siswa', 'orang_tua'] },
  { href: '/keuangan/jenis-tagihan', label: 'Jenis Tagihan', icon: '💰', roles: ['admin_sekolah', 'bendahara', 'kepala_sekolah'] },
  { href: '/keuangan/tagihan', label: 'Tagihan', icon: '📑', roles: ['admin_sekolah', 'bendahara', 'kepala_sekolah', 'orang_tua'] },
  { href: '/keuangan/pembayaran', label: 'Pembayaran', icon: '💳', roles: ['admin_sekolah', 'bendahara', 'kepala_sekolah', 'orang_tua'] },
  { href: '/laporan', label: 'Laporan', icon: '📊', roles: ['admin_sekolah', 'kepala_sekolah', 'tata_usaha', 'bendahara', 'guru', 'wali_kelas'] },
  { href: '/pengaturan/users', label: 'Kelola Pengguna', icon: '⚙️', roles: ['admin_sekolah'] },
]

const SECTIONS = [
  { label: null,          keys: ['/dashboard', '/profil', '/platform'] },  { label: 'Data Master', keys: ['/master/'] },
  { label: 'Kesiswaan',   keys: ['/kesiswaan/'] },
  { label: 'Kepegawaian', keys: ['/kepegawaian/'] },
  { label: 'Akademik',    keys: ['/akademik/'] },
  { label: 'Presensi',    keys: ['/presensi/'] },
  { label: 'Keuangan',    keys: ['/keuangan/'] },
  { label: 'Laporan',     keys: ['/laporan'] },
  { label: 'Pengaturan',  keys: ['/pengaturan/'] },
]

export default function Sidebar() {
  const pathname = usePathname()
  const { data: session } = useSession()
  const userRole = session?.user.role

  const visible = navItems.filter(
    (item) => !item.roles || (userRole !== undefined && item.roles.includes(userRole))
  )

  return (
    <aside className="fixed left-0 top-0 h-screen w-60 bg-[#1e3a5f] text-white flex flex-col z-50 overflow-y-auto">
      {/* Header */}
      <div className="px-4 py-5 border-b border-white/10 flex-shrink-0">
        <div className="font-bold text-base tracking-wide">ASIS</div>
        <div className="text-xs text-white/50 mt-0.5 truncate">
          {session?.user.kodeSekolah ?? 'Platform Admin'}
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 py-2 overflow-y-auto">
        {visible.map((item) => {
          const active =
            pathname === item.href ||
            (item.href !== '/dashboard' && pathname.startsWith(item.href))
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-2.5 text-sm transition-colors ${
                active
                  ? 'bg-white/15 text-white font-medium'
                  : 'text-white/65 hover:bg-white/10 hover:text-white'
              }`}
            >
              <span>{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          )
        })}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-white/10 flex-shrink-0">
        <div className="text-xs text-white/40 mb-2 truncate">{session?.user?.name}</div>
        <button
          onClick={() => signOut({ callbackUrl: '/login' })}
          className="w-full text-left text-sm text-white/60 hover:text-white py-1.5 px-3 rounded-lg hover:bg-white/10 transition-colors"
        >
          🚪 Keluar
        </button>
      </div>
    </aside>
  )
}
