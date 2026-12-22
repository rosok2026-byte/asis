'use client'

import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

export default function LoginPage() {
  const router = useRouter()
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')
    setLoading(true)

    const form = new FormData(e.currentTarget)
    const kodeSekolah = form.get('kodeSekolah') as string
    const username = form.get('username') as string
    const password = form.get('password') as string

    const res = await signIn('credentials', {
      kodeSekolah,
      username,
      password,
      redirect: false,
    })

    setLoading(false)

    if (res?.error) {
      setError('Kode sekolah, username, atau password salah.')
    } else {
      router.push('/dashboard')
      router.refresh()
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1e3a5f] to-[#2563eb] flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8">
        {/* Logo & Title */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-[#1e3a5f] rounded-2xl mb-4">
            <span className="text-3xl">🏫</span>
          </div>
          <h1 className="text-2xl font-bold text-[#1e3a5f]">ASIS</h1>
          <p className="text-gray-500 text-sm mt-1">Aplikasi Administrasi Sekolah Indonesia</p>
        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 mb-6 text-sm">
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-2">
              Kode Sekolah
            </label>
            <input
              name="kodeSekolah"
              type="text"
              placeholder="Contoh: SMPA001"
              className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
              autoComplete="off"
              autoFocus
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-2">
              Username
            </label>
            <input
              name="username"
              type="text"
              placeholder="Username Anda"
              className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
              autoComplete="username"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-2">
              Password
            </label>
            <input
              name="password"
              type="password"
              placeholder="Password Anda"
              className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
              autoComplete="current-password"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#1e3a5f] text-white py-3 rounded-lg font-semibold text-sm hover:bg-blue-700 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? 'Memproses...' : 'Masuk'}
          </button>
        </form>

        {/* Demo hint */}
        <div className="mt-6 p-4 bg-blue-50 rounded-lg text-xs text-blue-700">
          <div className="font-semibold mb-1">Akun Demo:</div>
          <div>Kode: SMPA001 | Username: admin | Password: password123</div>
          <div className="mt-1">Platform Admin: PLATFORM / superadmin / admin123</div>
        </div>
      </div>
    </div>
  )
}
