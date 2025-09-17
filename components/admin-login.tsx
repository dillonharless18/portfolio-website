'use client'
import { useSearchParams } from 'next/navigation'
import { Suspense, useState } from 'react'

function AdminLogin() {
  const [token, setToken] = useState('')
  const [busy, setBusy] = useState(false)
  const params = useSearchParams()
  const isAdmin = params.get('admin') === '1'

  return isAdmin ?
        (
          <form
            onSubmit={async (e) => {
              e.preventDefault()
              setBusy(true)
              await fetch('/api/admin/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ token }),
              })
              location.reload()
            }}
            className="flex w-full max-w-md mx-auto py-24"
          >
            <input
              type="password"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="Admin token"
              className="min-w-0 flex-1 rounded-md border px-3 py-2 text-sm"
            />
            <button disabled={busy} className="rounded-md border px-3 py-2 text-sm">
              {busy ? 'Signing in…' : 'Sign in'}
            </button>
            <button
              onClick={async () => { await fetch('/api/admin/logout', { method: 'POST' }); location.reload() }}
              className="ml-2 rounded-md border px-3 py-2 text-sm"
            >
              Log out
            </button>
          </form>
        )
        : null
}

export default AdminLogin