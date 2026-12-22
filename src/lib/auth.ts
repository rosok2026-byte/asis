import NextAuth from 'next-auth'
import Credentials from 'next-auth/providers/credentials'
import bcrypt from 'bcryptjs'
import { prisma } from './prisma'
import type { Role } from '@/types'

export const { handlers, signIn, signOut, auth } = NextAuth({
  session: { strategy: 'jwt' },
  pages: {
    signIn: '/login',
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id
        token.role = user.role
        token.kodeSekolah = user.kodeSekolah
        token.tipe = user.tipe
        token.username = user.username
      }
      return token
    },
    async session({ session, token }) {
      if (token) {
        session.user.id = token.id as string
        session.user.role = token.role as Role
        session.user.kodeSekolah = token.kodeSekolah as string | null
        session.user.tipe = token.tipe as 'platform_admin' | 'sekolah'
        session.user.username = token.username as string | null
      }
      return session
    },
  },
  providers: [
    Credentials({
      credentials: {
        kodeSekolah: { label: 'Kode Sekolah', type: 'text' },
        username: { label: 'Username', type: 'text' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        const { kodeSekolah, username, password } = credentials as Record<string, string> as {
          kodeSekolah: string
          username: string
          password: string
        }

        // Platform Admin login
        if (
          kodeSekolah.toUpperCase() === 'PLATFORM' ||
          kodeSekolah === ''
        ) {
          const user = await prisma.user.findFirst({
            where: { tipe: 'platform_admin', username },
          })
          if (!user || !user.aktif) return null
          const valid = await bcrypt.compare(password, user.password)
          if (!valid) return null
          return {
            id: String(user.id),
            name: user.name,
            email: user.email,
            role: user.role,
            kodeSekolah: null,
            tipe: user.tipe,
            username: user.username,
          }
        }

        // Cek sekolah aktif
        const sekolah = await prisma.sekolah.findUnique({
          where: { kodeSekolah: kodeSekolah.toUpperCase() },
        })
        if (!sekolah || sekolah.status !== 'aktif') return null

        // Cari user
        const user = await prisma.user.findFirst({
          where: {
            kodeSekolah: kodeSekolah.toUpperCase(),
            username,
          },
        })
        if (!user || !user.aktif) return null

        const valid = await bcrypt.compare(password, user.password)
        if (!valid) return null

        // Update last login
        await prisma.user.update({
          where: { id: user.id },
          data: { lastLoginAt: new Date() },
        })

        return {
          id: String(user.id),
          name: user.name,
          email: user.email,
          role: user.role,
          kodeSekolah: user.kodeSekolah,
          tipe: user.tipe,
          username: user.username,
        }
      },
    }),
  ],
})
