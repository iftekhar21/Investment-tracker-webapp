"use client"
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '../lib/supabase/client'
import { logActivity } from '../lib/activity'
import InstrumentSearch from './InstrumentSearch'
const fmt=(n:number)=>'Rs '+Math.round(n).toLocaleString('en-IN')
const L={fontSize:13,color:'#93a4c3',display:'grid',gap:7} as React.CSSProperties

export function SipPlanner({monthly,goal,currentValue}:{monthly:number,goal:number,currentValue:number}){
  const [sip,setSip]=useState(String(monthly)); const [years,setYears]=useState('4'); const [ret,setRet]=useState('12'); const [step,setStep]=useState('10')
  const calc=()=>{
    let value=currentValue, m=Number(sip), total=0; const r=Number(ret)/100/12
    for(let y=0;y<Number(years);y++){ for(let i=0;i<12;i++){ value=value*(1+r)+m; total+=m } m=m*(1+Number(step)/100) }
    return {value,total,gain:value-currentValue-total}
  }
  const out=calc()
  return (<article className="card" style={{marginTop:16}}><h2 style={{marginTop:0}}>✦ SIP Step-Up Planner</h2>
    <p className="muted" style={{fontSize:13}}>Har saal SIP badhane se goal kitna jaldi hoga — live calculate karo.</p>
    <div className="grid" style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:12}}>
      <label style={L}>Monthly SIP Rs<input type="number" value={sip} onChange={e=>setSip(e.target.value)}/></label>
      <label style={L}>Years<input type="number" value={years} onChange={e=>setYears(e.target.value)}/></label>
      <label style={L}>Expected return %<input type="number" value={ret} onChange={e=>setRet(e.target.value)}/></label>
      <label style={L}>Yearly step-up %<input type="number" value={step} onChange={e=>setStep(e.target.value)}/></label>
    </div>
    <div className="grid" style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:16,marginTop:16}}>
      {[['You will invest',fmt(out.total)],['Estimated gain',fmt(out.gain)],['Final value',fmt(out.value)]].map(([a,b])=>(
        <div key={a}><div className="muted" style={{fontSize:13}}>{a}</div><div style={{fontSize:24,fontWeight:900}}>{b}</div></div>))}
    </div>
    <p className={out.value>=goal?'positive':'negative'}>{out.value>=goal?`Goal ${fmt(goal)} reach ho jayega.`:`Goal se ${fmt(goal-out.value)} short — SIP ya step-up badhao.`}</p>
  </article>)
}

export function Watchlist({items}:{items:any[]}){
  const router=useRouter()
  const [f,setF]=useState({symbol:'',exchange:'NSE',cmp:'',buy_below:'',target:'',stop_loss:''})
  const set=(k:string,v:string)=>setF({...f,[k]:v})
  async function add(e:React.FormEvent){
    e.preventDefault(); const supabase=createClient(); const {data:{user}}=await supabase.auth.getUser()
    if(!user) return alert('Login again')
    const {error}=await supabase.from('stock_watchlist').insert({user_id:user.id,symbol:f.symbol.toUpperCase(),exchange:f.exchange,cmp:f.cmp?Number(f.cmp):null,buy_below:f.buy_below?Number(f.buy_below):null,target:f.target?Number(f.target):null,stop_loss:f.stop_loss?Number(f.stop_loss):null})
    if(error) return alert(error.message)
    setF({symbol:'',exchange:'NSE',cmp:'',buy_below:'',target:'',stop_loss:''}); router.refresh()
  }
  async function updateCmp(w:any){
    const v=prompt(`Current price (CMP) for ${w.symbol}?`); if(!v) return
    const supabase=createClient(); await supabase.from('stock_watchlist').update({cmp:Number(v)}).eq('id',w.id); router.refresh()
  }
  async function remove(id:string){ const supabase=createClient(); await supabase.from('stock_watchlist').delete().eq('id',id); router.refresh() }
  return (<article className="card" style={{marginTop:16}}><h2 style={{marginTop:0}}>✦ Stock Watchlist — Buy Zone Alerts</h2>
    <form onSubmit={add} style={{display:'grid',gridTemplateColumns:'repeat(5,1fr) auto',gap:12,alignItems:'end'}}>
      <label style={L}>Search stock<InstrumentSearch type="stock" placeholder="Type company..." value={f.symbol} onSelect={r=>setF({...f,symbol:r.code,exchange:r.exchange||'NSE'})}/></label>
      <label style={L}>CMP Rs<input type="number" step="any" value={f.cmp} onChange={e=>set('cmp',e.target.value)}/></label>
      <label style={L}>Buy below Rs<input type="number" step="any" value={f.buy_below} onChange={e=>set('buy_below',e.target.value)}/></label>
      <label style={L}>Target Rs<input type="number" step="any" value={f.target} onChange={e=>set('target',e.target.value)}/></label>
      <label style={L}>Stop loss Rs<input type="number" step="any" value={f.stop_loss} onChange={e=>set('stop_loss',e.target.value)}/></label>
      <button className="btn">＋ Watch</button>
    </form>
    {items.length===0?<p className="muted">Watchlist empty hai. Stock add karo buy-below price ke saath.</p>:items.map(w=>{
      const inZone=w.cmp&&w.buy_below&&Number(w.cmp)<=Number(w.buy_below)
      const upside=w.cmp&&w.target?((Number(w.target)-Number(w.cmp))/Number(w.cmp))*100:null
      const risk=w.cmp&&w.stop_loss?((Number(w.cmp)-Number(w.stop_loss))/Number(w.cmp))*100:null
      return (<div key={w.id} style={{display:'flex',justifyContent:'space-between',gap:14,padding:'13px 0',borderBottom:'1px solid #1e2a47',flexWrap:'wrap'}}>
        <div><b>{w.symbol}</b> {inZone&&<span style={{fontSize:11,background:'#173a2e',color:'#3ddc97',padding:'3px 9px',borderRadius:999}}>BUY ZONE</span>}
          <div className="muted" style={{fontSize:13}}>CMP {w.cmp?'Rs '+w.cmp:'—'} · Buy below {w.buy_below?'Rs '+w.buy_below:'—'} · Target {w.target?'Rs '+w.target:'—'} · SL {w.stop_loss?'Rs '+w.stop_loss:'—'}</div>
          {upside!==null&&<div style={{fontSize:13}}><span className="positive">Upside {upside.toFixed(1)}%</span>{risk!==null&&<span className="negative"> · Risk {risk.toFixed(1)}% · R:R {(upside/Math.max(risk,0.1)).toFixed(1)}</span>}</div>}
        </div>
        <div style={{display:'flex',gap:8}}>
          <button className="btn btn-ghost" style={{padding:'7px 12px'}} onClick={()=>updateCmp(w)}>Update CMP</button>
          <button className="btn btn-ghost" style={{padding:'7px 12px',color:'#ff7a90'}} onClick={()=>remove(w.id)}>Delete</button>
        </div>
      </div>)})}
  </article>)
}

export function IpoTracker({apps}:{apps:any[]}){
  const router=useRouter(); const today=new Date().toISOString().slice(0,10)
  const [f,setF]=useState({company:'',lots:'1',lot_size:'',price:'',applied_on:today})
  const set=(k:string,v:string)=>setF({...f,[k]:v})
  const blocked=apps.filter(a=>a.status==='applied').reduce((s,a)=>s+Number(a.blocked||0),0)
  const gain=apps.filter(a=>a.status==='listed').reduce((s,a)=>s+Number(a.allotted_shares||0)*(Number(a.listing_price||0)-Number(a.price||0)),0)
  async function add(e:React.FormEvent){
    e.preventDefault(); const supabase=createClient(); const {data:{user}}=await supabase.auth.getUser()
    if(!user) return alert('Login again')
    const blockedAmt=Number(f.lots)*Number(f.lot_size||0)*Number(f.price||0)
    const {error}=await supabase.from('ipo_applications').insert({user_id:user.id,company:f.company,lots:Number(f.lots),lot_size:f.lot_size?Number(f.lot_size):null,price:f.price?Number(f.price):null,blocked:blockedAmt,applied_on:f.applied_on,status:'applied'})
    if(error) return alert(error.message)
    await logActivity('IPO applied',`${f.company} ${f.lots} lots, blocked Rs ${blockedAmt}`)
    setF({...f,company:'',lot_size:'',price:''}); router.refresh()
  }
  async function setStatus(a:any,status:string){
    const supabase=createClient(); const patch:any={status}
    if(status==='allotted'||status==='listed'){ const v=prompt('Allotted shares?'); if(v===null) return; patch.allotted_shares=Number(v) }
    if(status==='listed'){ const v=prompt('Listing price Rs?'); if(v===null) return; patch.listing_price=Number(v) }
    if(status==='applied') patch.blocked=Number(a.blocked||0)
    else patch.blocked=0
    const {error}=await supabase.from('ipo_applications').update(patch).eq('id',a.id)
    if(error) return alert(error.message)
    await logActivity('IPO status',`${a.company} -> ${status}`); router.refresh()
  }
  async function remove(id:string){ const supabase=createClient(); await supabase.from('ipo_applications').delete().eq('id',id); router.refresh() }
  return (<article className="card" style={{marginTop:16}}><h2 style={{marginTop:0}}>✦ IPO Application Tracker</h2>
    <div className="grid" style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16,marginBottom:16}}>
      <div><div className="muted" style={{fontSize:13}}>Amount Blocked (applied)</div><div style={{fontSize:26,fontWeight:900}}>{fmt(blocked)}</div></div>
      <div><div className="muted" style={{fontSize:13}}>Listing Gain (all time)</div><div className={gain>=0?'positive':'negative'} style={{fontSize:26,fontWeight:900}}>{fmt(gain)}</div></div>
    </div>
    <form onSubmit={add} style={{display:'grid',gridTemplateColumns:'2fr 1fr 1fr 1fr auto',gap:12,alignItems:'end'}}>
      <label style={L}>Company<input required value={f.company} onChange={e=>set('company',e.target.value)}/></label>
      <label style={L}>Lots<input type="number" step="any" value={f.lots} onChange={e=>set('lots',e.target.value)}/></label>
      <label style={L}>Lot size<input type="number" step="any" value={f.lot_size} onChange={e=>set('lot_size',e.target.value)}/></label>
      <label style={L}>Price Rs<input type="number" step="any" value={f.price} onChange={e=>set('price',e.target.value)}/></label>
      <button className="btn">＋ Applied</button>
    </form>
    {apps.length===0?<p className="muted">Koi application nahi. IPO apply karte hi yahan daal do, blocked amount auto calculate hoga.</p>:apps.map(a=>{
      const g=a.status==='listed'?Number(a.allotted_shares||0)*(Number(a.listing_price||0)-Number(a.price||0)):null
      return (<div key={a.id} style={{padding:'13px 0',borderBottom:'1px solid #1e2a47'}}>
        <div style={{display:'flex',justifyContent:'space-between',gap:14,flexWrap:'wrap'}}>
          <div><b>{a.company}</b> <span style={{fontSize:11,background:'#26335c',padding:'3px 9px',borderRadius:999}}>{String(a.status).toUpperCase()}</span>
            <div className="muted" style={{fontSize:13}}>{a.lots} lots · {a.lot_size||'—'} shares/lot · Rs {a.price||'—'} · Applied {a.applied_on}{a.allotted_shares?` · Allotted ${a.allotted_shares}`:''}{a.listing_price?` · Listed Rs ${a.listing_price}`:''}</div></div>
          <div style={{textAlign:'right'}}>
            {a.status==='applied'?<>
              <b>{fmt(Number(a.blocked||0))}</b><div className="muted" style={{fontSize:12}}>blocked</div>
            </>:a.status==='not_allotted'?<>
              <b>{fmt(0)}</b><div className="muted" style={{fontSize:12}}>released / refunded</div>
            </>:<>
              <b>{fmt(Number(a.allotted_shares||0)*Number(a.price||0))}</b><div className="muted" style={{fontSize:12}}>invested</div>
            </>}
            {g!==null&&<div className={g>=0?'positive':'negative'} style={{fontSize:13}}>{g>=0?'+':''}{fmt(g)} gain</div>}</div>
        </div>
        <div style={{display:'flex',gap:8,marginTop:9,flexWrap:'wrap'}}>
          {['allotted','not_allotted','listed'].filter(s=>s!==a.status).map(s=>(
            <button key={s} className="btn btn-ghost" style={{padding:'6px 11px',fontSize:13}} onClick={()=>setStatus(a,s)}>{s.replace('_',' ')}</button>))}
          <button className="btn btn-ghost" style={{padding:'6px 11px',fontSize:13,color:'#ff7a90'}} onClick={()=>remove(a.id)}>Delete</button>
        </div>
      </div>)})}
  </article>)
}
