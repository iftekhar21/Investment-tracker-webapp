"use client"
import { createClient } from '@/lib/supabase/client'
export default function LoginPage() {
  const supabase = createClient()
  async function login() {
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
        queryParams: { prompt: 'select_account' },
      },
    })
  }
  return (
    <main style={{minHeight:'100vh',display:'grid',placeItems:'center',padding:24}}>
      <div style={{maxWidth:380,width:'100%',textAlign:'center'}}>
        <h1>Investment Tracker</h1>
        <p>Sign in to view your portfolio.</p>
        <button onClick={login} style={{width:'100%',padding:'14px 16px',borderRadius:12,cursor:'pointer'}}>
          Connect with Google
        </button>
      </div>
    </main>
  )
}
