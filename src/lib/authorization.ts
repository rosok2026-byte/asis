import 'server-only'
import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'
import type { Role, SessionUser } from '@/types'

export async function requireRole(allowedRoles: Role[]): Promise<SessionUser> {
  const session = await auth()
  if (!session?.user) redirect('/login')

  const user = session.user as SessionUser
  if (!allowedRoles.includes(user.role)) redirect('/dashboard')

  return user
}
