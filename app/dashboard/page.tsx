import { redirect } from 'next/navigation'
import { createClient } from '../../lib/supabase/server'
import LogoutButton from '../../components/LogoutButton'
import AddInvestmentForm from '../../components/AddInvestmentForm'
const GOAL=10000000, MONTHLY_TARGET=200000
const labels:Record<string,string>={mutual_fund:'Mutual Funds',stocks:'Stocks',ipo:'IPO',business:'Business'}
const icons:Record<string,string>={mutual_fund:'◈',stocks:'↗',ipo:'◎',business:'⬢'}
export default async function DashboardPage() {
  const supabase=createClient()
  const {data:{user}}=await supabase.auth.getUser()
  if(!user) redirect('/login')
  const {data:rows}=await supabase.from('investments').select('*').order('invested_on',{ascending:false})
  const list=rows??[]
  const totalInvested=list.reduce((s,r)=>s+Number(r.amount||0),0)
  const currentValue=list.reduce((s,r)=>s+Number(r.current_value||r.amount||0),0)
  const profit=currentValue-totalInvested
  const returnPct=totalInvested?(profit/totalInvested)*100:0
  const goalPct=Math.min((currentValue/GOAL)*100,100)
  const fmt=(n:number)=>'\u20B9'+Math.round(n).toLocaleString('en-IN')
  const cats=Object.keys(labels).map(cat=>{const items=list.filter(r=>r.category===cat);const invested=items.reduce((s,r)=>s+Number(r.amount||0),0);const value=items.reduce((s,r)=>s+Number(r.current_value||r.amount||0),0);return{cat,invested,value,share:currentValue?(value/currentValue)*100:0}})
  const kpis=[
    {label:'Current Value',value:fmt(currentValue),sub:'Portfolio worth today'},
    {label:'Total Invested',value:fmt(totalInvested),sub:list.length+' entries'},
    {label:'Profit / Loss',value:fmt(profit),sub:returnPct.toFixed(2)+'% return',cls:profit>=0?'positive':'negative'},
    {label:'Monthly Target',value:fmt(MONTHLY_TARGET),sub:'SIP + stocks + IPO'},
  ]
  return (
  <div className="shell" style={{display:'grid',gridTemplateColumns:'250px 1fr',minHeight:'100vh'}}>
    <aside className="sidebar" style={{borderRight:'1px solid #1b2742',padding:26,background:'#0a1020',position:'sticky',top:0,height:'100vh'}}>
      <div style={{display:'flex',gap:12,alignItems:'center',marginBottom:36}}>
        <div style={{width:44,height:44,borderRadius:13,display:'grid',placeItems:'center',fontWeight:900,background:'linear-gradient(135deg,#7c6cff,#00c2a8)'}}>₹</div>
        <div><b>WealthTrack</b><div className="muted" style={{fontSize:12}}>₹1 Cr journey</div></div>
      </div>
      {['Dashboard','Mutual Funds','Stocks','IPO','Business'].map((x,i)=>(
        <div key={x} style={{padding:'12px 14px',borderRadius:12,marginBottom:6,background:i===0?'#17213d':'transparent',color:i===0?'white':'#93a4c3',fontWeight:i===0?700:500}}>{x}</div>
      ))}
      <div className="card" style={{marginTop:28,padding:16}}>
        <div className="muted" style={{fontSize:12}}>GOAL PROGRESS</div>
        <div style={{fontSize:26,fontWeight:900,margin:'6px 0'}}>{goalPct.toFixed(1)}%</div>
        <div className="progress"><div style={{width:goalPct+'%'}}/></div>
        <p className="muted" style={{fontSize:12}}>{fmt(currentValue)} of {fmt(GOAL)}</p>
      </div>
    </aside>
    <main style={{padding:'28px clamp(18px,4vw,42px)',maxWidth:1250,width:'100%',margin:'0 auto'}}>
      <header style={{display:'flex',justifyContent:'space-between',alignItems:'center',gap:16,flexWrap:'wrap'}}>
        <div><p className="muted" style={{margin:0}}>Welcome back</p>
        <h1 style={{margin:'4px 0',fontSize:'clamp(28px,4vw,42px)'}}>Your money, clearly tracked.</h1>
        <p className="muted" style={{margin:0}}>{user.email}</p></div>
        <LogoutButton/>
      </header>

      <section className="grid" style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:16,marginTop:28}}>
        {kpis.map(k=>(<article className="card" key={k.label}>
          <div className="muted" style={{fontSize:13}}>{k.label}</div>
          <div className={k.cls||''} style={{fontSize:28,fontWeight:900,margin:'8px 0 4px'}}>{k.value}</div>
          <div className="muted" style={{fontSize:13}}>{k.sub}</div></article>))}
      </section>

      <section className="card" style={{marginTop:16}}>
        <div style={{display:'flex',justifyContent:'space-between',flexWrap:'wrap',gap:8}}>
          <b>₹1 Crore Goal</b><span className="muted">{fmt(Math.max(GOAL-currentValue,0))} remaining</span></div>
        <div className="progress" style={{marginTop:14,height:14}}><div style={{width:goalPct+'%'}}/></div>
      </section>

      <section className="grid" style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:16,marginTop:16}}>
        {cats.map(c=>(<article className="card" key={c.cat}>
          <div style={{fontSize:24}}>{icons[c.cat]}</div><h3 style={{margin:'10px 0 4px'}}>{labels[c.cat]}</h3>
          <div style={{fontSize:22,fontWeight:850}}>{fmt(c.value)}</div>
          <p className="muted" style={{fontSize:13}}>Invested {fmt(c.invested)} · {c.share.toFixed(1)}% of portfolio</p>
          <div className="progress"><div style={{width:c.share+'%'}}/></div></article>))}
      </section>

      <section className="grid" style={{display:'grid',gridTemplateColumns:'380px 1fr',gap:16,marginTop:16,alignItems:'start'}}>
        <article className="card"><h2 style={{marginTop:0}}>Add Investment</h2><AddInvestmentForm/></article>
        <article className="card">
          <h2 style={{marginTop:0}}>Recent Investments</h2>
          {list.length===0 ? <div style={{textAlign:'center',padding:36}}><div style={{fontSize:40}}>◈</div><b>No investments yet</b><p className="muted">Add your first SIP, stock, IPO or business entry.</p></div>
          : list.map(r=>{const gain=Number(r.current_value||r.amount)-Number(r.amount);return(
            <div key={r.id} style={{display:'flex',justifyContent:'space-between',gap:14,padding:'15px 0',borderBottom:'1px solid #1e2a47'}}>
              <div><b>{r.name}</b><div className="muted" style={{fontSize:13}}>{labels[r.category]||r.category} · {r.invested_on}</div></div>
              <div style={{textAlign:'right'}}><b>{fmt(Number(r.current_value||r.amount))}</b>
              <div className={gain>=0?'positive':'negative'} style={{fontSize:13}}>{gain>=0?'+':''}{fmt(gain)}</div></div>
            </div>)})}
        </article>
      </section>
    </main>
  </div>)
}
