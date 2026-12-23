"use client"
import { createClient } from '../../lib/supabase/client'
export default function LoginPage() {
  async function login() {
    const supabase = createClient()
    await supabase.auth.signInWithOAuth({ provider: 'google', options: {
      redirectTo: `${window.location.origin}/auth/callback`,
      queryParams: { prompt: 'select_account' },
    }})
  }
  return (
    <main style={{minHeight:'100vh',display:'grid',placeItems:'center',padding:24,background:'radial-gradient(900px 500px at 20% 0%,rgba(124,108,255,.35),transparent),radial-gradient(800px 500px at 90% 100%,rgba(0,194,168,.28),transparent),#070b14'}}>
      <section className="card" style={{maxWidth:430,width:'100%',padding:36,textAlign:'center'}}>
        <div style={{width:64,height:64,margin:'0 auto 18px',borderRadius:18,display:'grid',placeItems:'center',fontSize:30,background:'linear-gradient(135deg,#7c6cff,#00c2a8)'}}>₹</div>
        <h1 style={{margin:'0 0 8px',fontSize:32}}>Investment Tracker</h1>
        <p className="muted" style={{lineHeight:1.6}}>Track mutual funds, stocks, IPOs and business investments toward your ₹1 crore goal.</p>
        <button className="btn" onClick={login} style={{width:'100%',marginTop:22,padding:15}}>Connect with Google</button>
        <p className="muted" style={{fontSize:13,marginTop:16}}>Secure login · Your data is visible only to you</p>
      </section>
    </main>
  )
}
