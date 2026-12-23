import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import LogoutButton from '@/components/LogoutButton'
import AddInvestmentForm from '@/components/AddInvestmentForm'

const GOAL = 10000000 // 1 Cr
const MONTHLY_TARGET = 200000

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: rows } = await supabase
    .from('investments').select('*').order('invested_on',{ascending:false})

  const list = rows ?? []
  const totalInvested = list.reduce((s,r)=>s+Number(r.amount||0),0)
  const currentValue = list.reduce((s,r)=>s+Number(r.current_value||r.amount||0),0)
  const profit = currentValue - totalInvested
  const returnPct = totalInvested ? (profit/totalInvested)*100 : 0
  const goalPct = Math.min((currentValue/GOAL)*100,100)

  const byCategory = ['mutual_fund','stocks','ipo','business'].map(cat=>{
    const items=list.filter(r=>r.category===cat)
    return {cat, invested:items.reduce((s,r)=>s+Number(r.amount||0),0),
            value:items.reduce((s,r)=>s+Number(r.current_value||r.amount||0),0)}
  })

  const fmt=(n:number)=>'₹'+n.toLocaleString('en-IN')

  return (
    <main style={{maxWidth:900,margin:'0 auto',padding:24}}>
      <header style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
        <div><h1>Dashboard</h1><p>{user.email}</p></div><LogoutButton/>
      </header>
      <section style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))',gap:12}}>
        <div><b>Total Invested</b><br/>{fmt(totalInvested)}</div>
        <div><b>Current Value</b><br/>{fmt(currentValue)}</div>
        <div><b>Profit / Loss</b><br/>{fmt(profit)} ({returnPct.toFixed(2)}%)</div>
        <div><b>1 Cr Goal</b><br/>{goalPct.toFixed(2)}%</div>
        <div><b>Monthly Target</b><br/>{fmt(MONTHLY_TARGET)}</div>
      </section>
      <h2>Category-wise</h2>
      {byCategory.map(c=><p key={c.cat}><b>{c.cat}</b>: Invested {fmt(c.invested)} | Value {fmt(c.value)}</p>)}
      <h2>Add Investment</h2><AddInvestmentForm/>
      <h2>All Investments</h2>
      {list.length===0 ? <p>No investments yet.</p> : list.map(r=>(
        <p key={r.id}>{r.invested_on} | {r.category} | {r.name} | {fmt(Number(r.amount))} → {fmt(Number(r.current_value||r.amount))}</p>
      ))}
    </main>
  )
}
