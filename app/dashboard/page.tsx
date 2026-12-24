import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '../../lib/supabase/server'
import LogoutButton from '../../components/LogoutButton'
import AddInvestmentForm from '../../components/AddInvestmentForm'
import InvestmentActions from '../../components/InvestmentActions'
import SettingsForm from '../../components/SettingsForm'
import AiAnalysis from '../../components/AiAnalysis'
import BusinessDeals from '../../components/BusinessDeals'
import Cashflow from '../../components/Cashflow'
import Insights from '../../components/Insights'
import Investor from '../../components/Investor'
import { SipPlanner, Watchlist, IpoTracker } from '../../components/MarketTools'
import RefreshPrices from '../../components/RefreshPrices'
const labels:Record<string,string>={mutual_fund:'Mutual Funds',stocks:'Stocks',ipo:'IPO',business:'Business'}
const icons:Record<string,string>={mutual_fund:'◈',stocks:'↗',ipo:'◎',business:'⬢'}
export default async function DashboardPage({searchParams}:{searchParams:{view?:string}}) {
  const view=searchParams.view||'dashboard'
  const supabase=createClient()
  const {data:{user}}=await supabase.auth.getUser()
  if(!user) redirect('/login')
  const {data:rows}=await supabase.from('investments').select('*').order('invested_on',{ascending:false})
  const {data:settings}=await supabase.from('user_settings').select('*').eq('user_id',user.id).single()
  const {data:deals}=await supabase.from('business_deals').select('*').order('bought_on',{ascending:false})
  const {data:cashflow}=await supabase.from('cashflow_entries').select('*').order('entry_on',{ascending:false})
  const {data:positions}=await supabase.from('investor_positions').select('*').order('invested_on',{ascending:false})
  const {data:watchlist}=await supabase.from('stock_watchlist').select('*').order('created_at',{ascending:false})
  const {data:ipoApps}=await supabase.from('ipo_applications').select('*').order('applied_on',{ascending:false})
  const {data:activity}=await supabase.from('activity_log').select('*').order('created_at',{ascending:false}).limit(50)
  const GOAL=Number(settings?.goal_amount||10000000), MONTHLY=Number(settings?.monthly_target||200000)
  const all=rows??[]; const list=all.filter(r=>r.status!=='sold'); const sold=all.filter(r=>r.status==='sold')
  const filtered=labels[view]?list.filter(r=>r.category===view):list
  const totalInvested=list.reduce((s,r)=>s+Number(r.amount||0),0)
  const valueFor=(r:any)=>r.current_value===null||r.current_value===undefined?Number(r.amount||0):Number(r.current_value)
  const currentValue=list.reduce((s,r)=>s+valueFor(r),0)
  const profit=currentValue-totalInvested; const returnPct=totalInvested?(profit/totalInvested)*100:0
  const goalPct=Math.min((currentValue/GOAL)*100,100)
  const fmt=(n:number)=>'\u20B9'+Math.round(n).toLocaleString('en-IN')
  const cats=Object.keys(labels).map(cat=>{const items=list.filter(r=>r.category===cat);const invested=items.reduce((s,r)=>s+Number(r.amount||0),0);const value=items.reduce((s,r)=>s+valueFor(r),0);return{cat,invested,value,share:currentValue?(value/currentValue)*100:0}})
  const nav=[['dashboard','Dashboard'],['mutual_fund','Mutual Funds'],['stocks','Stocks'],['ipo','IPO'],['business','Business'],['investor','As Investor'],['cashflow','Cashflow'],['insights','Insights'],['history','History'],['activity','Activity Log'],['settings','Settings']]
  const title=view==='dashboard'?'Your money, clearly tracked.':view==='history'?'Investment History':view==='activity'?'Activity Log':view==='settings'?'Settings':view==='cashflow'?'Cashflow':view==='investor'?'As Investor':view==='insights'?'Insights & Projection':labels[view]
  const showList=view==='dashboard'||(!!labels[view]&&view!=='business')
  const historyList=view==='history'?all:filtered
  const monthInvested=list.filter(r=>String(r.invested_on).startsWith(new Date().toISOString().slice(0,7))).reduce((s,r)=>s+Number(r.amount||0),0)
  return (
  <div className="shell" style={{display:'grid',gridTemplateColumns:'250px 1fr',minHeight:'100vh'}}>
    <aside className="sidebar" style={{borderRight:'1px solid #1b2742',padding:26,background:'#0a1020',position:'sticky',top:0,height:'100vh',overflowY:'auto'}}>
      <div style={{display:'flex',gap:12,alignItems:'center',marginBottom:30}}>
        <div style={{width:44,height:44,borderRadius:13,display:'grid',placeItems:'center',fontWeight:900,background:'linear-gradient(135deg,#7c6cff,#00c2a8)'}}>₹</div>
        <div><b>WealthTrack</b><div className="muted" style={{fontSize:12}}>₹1 Cr journey</div></div></div>
      {nav.map(([key,label])=>(
        <Link key={key} href={`/dashboard?view=${key}`} style={{display:'block',padding:'12px 14px',borderRadius:12,marginBottom:6,background:view===key?'#17213d':'transparent',color:view===key?'white':'#93a4c3',fontWeight:view===key?700:500}}>{label}</Link>
      ))}
      <div className="card" style={{marginTop:24,padding:16}}>
        <div className="muted" style={{fontSize:12}}>GOAL PROGRESS</div>
        <div style={{fontSize:26,fontWeight:900,margin:'6px 0'}}>{goalPct.toFixed(1)}%</div>
        <div className="progress"><div style={{width:goalPct+'%'}}/></div>
        <p className="muted" style={{fontSize:12}}>{fmt(currentValue)} of {fmt(GOAL)}</p></div>
    </aside>
    <main style={{padding:'28px clamp(18px,4vw,42px)',maxWidth:1250,width:'100%',margin:'0 auto'}}>
      <div style={{display:'flex',gap:8,flexWrap:'wrap',marginBottom:16}}>
        {nav.map(([key,label])=><Link key={key} href={`/dashboard?view=${key}`} className="btn btn-ghost" style={{padding:'8px 12px',fontSize:13,background:view===key?'#26335c':undefined}}>{label}</Link>)}
      </div>
      <header style={{display:'flex',justifyContent:'space-between',alignItems:'center',gap:16,flexWrap:'wrap'}}>
        <div><p className="muted" style={{margin:0}}>Welcome back</p>
        <h1 style={{margin:'4px 0',fontSize:'clamp(28px,4vw,42px)'}}>{title}</h1>
        <p className="muted" style={{margin:0}}>{user.email}</p></div><div style={{display:'flex',gap:10,alignItems:'start',flexWrap:'wrap'}}><RefreshPrices/><LogoutButton/></div></header>

      {view==='dashboard' && <>
        <section className="grid" style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:16,marginTop:28}}>
          {[{label:'Current Value',value:fmt(currentValue),sub:'Active portfolio'},{label:'Total Invested',value:fmt(totalInvested),sub:list.length+' active entries'},{label:'Profit / Loss',value:fmt(profit),sub:returnPct.toFixed(2)+'% return',cls:profit>=0?'positive':'negative'},{label:'Monthly Target',value:fmt(MONTHLY),sub:'Editable in Settings'}].map(k=>(
            <article className="card" key={k.label}><div className="muted" style={{fontSize:13}}>{k.label}</div>
            <div className={(k as any).cls||''} style={{fontSize:28,fontWeight:900,margin:'8px 0 4px'}}>{k.value}</div>
            <div className="muted" style={{fontSize:13}}>{k.sub}</div></article>))}
        </section>
        <section className="card" style={{marginTop:16}}><h2 style={{marginTop:0}}>✦ AI Portfolio Analysis</h2><AiAnalysis/></section>
        <section className="grid" style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:16,marginTop:16}}>
          {cats.map(c=>(<Link key={c.cat} href={`/dashboard?view=${c.cat}`}><article className="card">
            <div style={{fontSize:24}}>{icons[c.cat]}</div><h3 style={{margin:'10px 0 4px'}}>{labels[c.cat]}</h3>
            <div style={{fontSize:22,fontWeight:850}}>{fmt(c.value)}</div>
            <p className="muted" style={{fontSize:13}}>Invested {fmt(c.invested)} · {c.share.toFixed(1)}%</p>
            <div className="progress"><div style={{width:c.share+'%'}}/></div></article></Link>))}
        </section>
      </>}

      {view==='business' && <div style={{marginTop:24}}><BusinessDeals deals={deals??[]}/></div>}
      {view==='investor' && <div style={{marginTop:24}}><Investor positions={positions??[]}/></div>}
      {view==='mutual_fund' && <SipPlanner monthly={MONTHLY} goal={GOAL} currentValue={currentValue}/>}
      {view==='stocks' && <Watchlist items={watchlist??[]}/>}
      {view==='ipo' && <IpoTracker apps={ipoApps??[]}/>}
      {view==='cashflow' && <div style={{marginTop:24}}><Cashflow entries={cashflow??[]}/></div>}
      {view==='insights' && <div style={{marginTop:24}}><Insights currentValue={currentValue} monthly={MONTHLY} goal={GOAL} cats={cats} monthInvested={monthInvested} rows={all}/></div>}
      {view==='settings' && <section className="card" style={{marginTop:24,maxWidth:520}}><h2 style={{marginTop:0}}>Editable Fields</h2>
        <SettingsForm monthlyTarget={MONTHLY} goalAmount={GOAL}/></section>}

      {view==='activity' && <section className="card" style={{marginTop:24}}><h2 style={{marginTop:0}}>Activity Log</h2>
        {(activity??[]).length===0?<p className="muted">No activity yet. Add, sell or update settings.</p>:(activity??[]).map(a=>(
          <div key={a.id} style={{padding:'13px 0',borderBottom:'1px solid #1e2a47'}}><b>{a.action}</b>
          <div className="muted" style={{fontSize:13}}>{a.details} · {new Date(a.created_at).toLocaleString('en-IN')}</div></div>))}
      </section>}

      {(showList||view==='history') && (
      <section className="grid" style={{display:'grid',gridTemplateColumns:view==='history'?'1fr':'380px 1fr',gap:16,marginTop:16,alignItems:'start'}}>
        {view!=='history' && <article className="card"><h2 style={{marginTop:0}}>Add {labels[view]||'Investment'}</h2>
          <AddInvestmentForm key={view} defaultCategory={labels[view]?view:'mutual_fund'} locked={!!labels[view]}/></article>}
        <article className="card"><h2 style={{marginTop:0}}>{view==='history'?'All Investments — Active + Sold':labels[view]?labels[view]+' Holdings':'Recent Investments'}</h2>
          {historyList.length===0?<div style={{textAlign:'center',padding:36}}><div style={{fontSize:40}}>◈</div><b>No entries here yet</b><p className="muted">Add your first entry from the form.</p></div>
          :historyList.map(r=>{const gain=valueFor(r)-Number(r.amount);return(
            <div key={r.id} style={{display:'flex',justifyContent:'space-between',gap:14,padding:'15px 0',borderBottom:'1px solid #1e2a47',flexWrap:'wrap'}}>
              <div><b>{r.name}</b> {r.status==='sold'&&<span style={{fontSize:11,background:'#26335c',padding:'3px 8px',borderRadius:999}}>SOLD</span>}
                <div className="muted" style={{fontSize:13}}>{labels[r.category]||r.category} · {r.invested_on}
                {r.units?` · ${r.category==='mutual_fund'?'Units':r.category==='business'?'Ownership %':'Qty'} ${r.units}`:''}
                {r.price?` · ${r.category==='mutual_fund'?'NAV':'Price'} ₹${r.price}`:''}
                {r.sold_on?` · Sold ${r.sold_on} for ${fmt(Number(r.sold_value||0))}`:''}</div>
                {r.last_price&&<div style={{fontSize:13}}><span className="positive">Live {r.category==='mutual_fund'?'NAV':'price'} Rs {r.last_price}</span><span className="muted"> · {r.symbol||('Scheme '+r.scheme_code)} · updated {r.last_updated_at?new Date(r.last_updated_at).toLocaleString('en-IN'):''}</span></div>}
                {!r.symbol&&!r.scheme_code&&(r.category==='stocks'||r.category==='ipo'||r.category==='mutual_fund')&&r.status!=='sold'&&<div className="muted" style={{fontSize:12}}>Live price not linked — Link Live dabao</div>}
                {r.notes&&<div className="muted" style={{fontSize:13}}>{r.notes}</div>}
                <InvestmentActions id={r.id} name={r.name} status={r.status||'active'} category={r.category}/></div>
              <div style={{textAlign:'right'}}><b>{fmt(valueFor(r))}</b>
                <div className={gain>=0?'positive':'negative'} style={{fontSize:13}}>{gain>=0?'+':''}{fmt(gain)}</div>
                <div className="muted" style={{fontSize:12}}>Invested {fmt(Number(r.amount))}</div></div>
            </div>)})}
          {view==='history'&&<p className="muted">Sold entries stay here for history. Delete removes permanently.</p>}
        </article>
      </section>)}
    </main>
  </div>)
}
