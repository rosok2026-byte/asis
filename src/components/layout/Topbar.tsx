'use client'

import { useSession } from 'next-auth/react'
import Link from 'next/link'
import type { Role } from '@/types'

const ROLE_LABEL: Record<Role, string> = {
  platform_admin: 'Platform Admin',
  admin_sekolah:  'Admin Sekolah',
  kepala_sekolah: 'Kepala Sekolah',
  tata_usaha:     'Tata Usaha',
  bendahara:      'Bendahara',
  guru:           'Guru',
  wali_kelas:     'Wali Kelas',
  siswa:          'Siswa',
  orang_tua:      'Orang Tua',
}

export default function Topbar({ breadcrumb }: { breadcrumb?: string }) {
  const { data: session } = useSession()
  const role = session?.user.role

  return (
    <header className="h-14 bg-white border-b border-gray-100 flex items-center justify-between px-6 flex-shrink-0">
      <div className="text-sm text-gray-500">{breadcrumb ?? 'Dashboard'}</div>
      <div className="flex items-center gap-3">
        <Link
          href="/profil"
          className="flex items-center gap-2 text-sm text-gray-700 hover:text-blue-600 transition-colors"
        >
          <div className="w-8 h-8 bg-[#1e3a5f] rounded-full flex items-center justify-center text-white text-xs font-bold">
            {session?.user?.name?.charAt(0).toUpperCase()}
          </div>
          <div className="hidden sm:block">
            <div className="font-medium text-xs leading-none">{session?.user?.name}</div>
            <div className="text-[10px] text-gray-400 mt-0.5">{role ? ROLE_LABEL[role] : ''}</div>
          </div>
        </Link>
      </div>
    </header>
  )
}
