import type { Role } from './index'
import type { DefaultSession } from 'next-auth'

declare module 'next-auth' {
  interface User {
    role: Role
    kodeSekolah: string | null
    tipe: 'platform_admin' | 'sekolah'
    username: string | null
  }

  interface Session {
    user: DefaultSession['user'] & {
      id: string
      role: Role
      kodeSekolah: string | null
      tipe: 'platform_admin' | 'sekolah'
      username: string | null
    }
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id?: string
    role?: Role
    kodeSekolah?: string | null
    tipe?: 'platform_admin' | 'sekolah'
    username?: string | null
  }
}
