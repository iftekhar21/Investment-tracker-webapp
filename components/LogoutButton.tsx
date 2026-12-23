"use client"
import { createClient } from '../lib/supabase/client'
import { useRouter } from 'next/navigation'
export default function LogoutButton() {
  const router = useRouter()
  async function logout() { await createClient().auth.signOut(); router.push('/login'); router.refresh() }
  return <button className="btn btn-ghost" onClick={logout}>Logout</button>
}
