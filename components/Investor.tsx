"use client"
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '../lib/supabase/client'
import { logActivity } from '../lib/activity'
const fmt=(n:number)=>'Rs '+Math.round(n).toLocaleString('en-IN')
export default function Investor({positions}:{positions:any[]}){
  const router=useRouter(); const today=new Date().toISOString().slice(0,10)
  const [f,setF]=useState({business_name:'',partner:'',capital:'',profit_share_pct:'',expected_monthly:'',invested_on:today,exit_date:''})
  const set=(k:string,v:string)=>setF({...f,[k]:v})
  const active=positions.filter(p=>p.status==='active')
  const capital=active.reduce((s,p)=>s+Number(p.capital),0)
  const deployed=positions.reduce((s,p)=>s+Number(p.capital||0),0)
  const capitalReturned=positions.reduce((s,p)=>s+Number(p.capital_returned||0),0)
  const received=positions.reduce((s,p)=>s+Number(p.received||0),0)
  const expected=active.reduce((s,p)=>s+Number(p.expected_monthly||0),0)
  async function add(e:React.FormEvent){
    e.preventDefault(); const supabase=createClient(); const {data:{user}}=await supabase.auth.getUser()
    if(!user) return alert('Login again')
    const {error}=await supabase.from('investor_positions').insert({user_id:user.id,business_name:f.business_name,partner:f.partner||null,capital:Number(f.capital),profit_share_pct:f.profit_share_pct?Number(f.profit_share_pct):null,expected_monthly:Number(f.expected_monthly||0),invested_on:f.invested_on,exit_date:f.exit_date||null,status:'active'})
    if(error) return alert(error.message)
    await logActivity('Investor position added',`${f.business_name} capital Rs ${f.capital}`)
    setF({...f,business_name:'',partner:'',capital:''}); router.refresh()
  }
  async function payout(p:any){
    const v=prompt(`Payout received from ${p.business_name} (Rs)?`); if(!v) return
    const payoutAmount=Number(v)
    if(!Number.isFinite(payoutAmount)||payoutAmount<=0) return alert('Enter a valid payout amount')
    const supabase=createClient()
    const {error}=await supabase.from('investor_positions').update({received:Number(p.received||0)+payoutAmount}).eq('id',p.id)
    if(error) return alert(error.message)
    await logActivity('Investor payout',`${p.business_name} Rs ${v}`); router.refresh()
  }
  async function exit(p:any){
    if(!confirm(`Mark ${p.business_name} as exited / capital returned?`)) return
    const v=prompt(`Capital returned from ${p.business_name} (Rs)?`); if(v===null) return
    const returned=Number(v)
    if(!Number.isFinite(returned)||returned<0) return alert('Enter a valid capital returned amount')
    const supabase=createClient()
    const {error}=await supabase.from('investor_positions').update({status:'exited',exit_date:new Date().toISOString().slice(0,10),capital_returned:returned}).eq('id',p.id)
    if(error) return alert(error.message)
    await logActivity('Investor position exited',`${p.business_name} capital returned Rs ${returned}`); router.refresh()
  }
  async function remove(p:any){
    if(!confirm(`Delete ${p.business_name}?`)) return
    const supabase=createClient(); await supabase.from('investor_positions').delete().eq('id',p.id); router.refresh()
  }
  const L={fontSize:13,color:'#93a4c3',display:'grid',gap:7} as React.CSSProperties
  return (<div style={{display:'grid',gap:16}}>
    <div className="grid" style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:16}}>
      {[['Active Capital',fmt(capital),active.length+' active positions'],['Total Payouts Received',fmt(received),'All time'],['Expected / Month',fmt(expected),'From active positions'],['Capital Recovered',deployed?((capitalReturned/deployed)*100).toFixed(1)+'%':'0%','Returned principal vs lifetime deployed']].map(([a,b,c])=>(
        <article className="card" key={a}><div className="muted" style={{fontSize:13}}>{a}</div><div style={{fontSize:26,fontWeight:900,margin:'8px 0 4px'}}>{b}</div><div className="muted" style={{fontSize:13}}>{c}</div></article>))}
    </div>
    <div className="grid" style={{display:'grid',gridTemplateColumns:'380px 1fr',gap:16,alignItems:'start'}}>
      <article className="card"><h2 style={{marginTop:0}}>New Investor Position</h2>
        <p className="muted" style={{fontSize:13}}>Kisi aur ke business me paisa lagaya hai? Yahan track karo — capital, profit share, payout.</p>
        <form onSubmit={add} style={{display:'grid',gap:12}}>
          <label style={L}>Business name<input required value={f.business_name} onChange={e=>set('business_name',e.target.value)}/></label>
          <label style={L}>Partner / owner name<input value={f.partner} onChange={e=>set('partner',e.target.value)}/></label>
          <label style={L}>Capital invested Rs<input required type="number" value={f.capital} onChange={e=>set('capital',e.target.value)}/></label>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}>
            <label style={L}>Profit share %<input type="number" step="any" value={f.profit_share_pct} onChange={e=>set('profit_share_pct',e.target.value)}/></label>
            <label style={L}>Expected payout / month Rs<input type="number" value={f.expected_monthly} onChange={e=>set('expected_monthly',e.target.value)}/></label>
          </div>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}>
            <label style={L}>Invested on<input type="date" value={f.invested_on} onChange={e=>set('invested_on',e.target.value)}/></label>
            <label style={L}>Planned exit date<input type="date" value={f.exit_date} onChange={e=>set('exit_date',e.target.value)}/></label>
          </div>
          <button className="btn">＋ Add Position</button>
        </form></article>
      <article className="card"><h2 style={{marginTop:0}}>My Investor Positions</h2>
        {positions.length===0?<p className="muted">No positions yet.</p>:positions.map(p=>{
          const rec=Number(p.capital)?(Number(p.capital_returned||0)/Number(p.capital))*100:0
          return (<div key={p.id} style={{padding:'14px 0',borderBottom:'1px solid #1e2a47'}}>
            <div style={{display:'flex',justifyContent:'space-between',gap:14,flexWrap:'wrap'}}>
              <div><b>{p.business_name}</b> <span style={{fontSize:11,background:p.status==='active'?'#173a2e':'#26335c',padding:'3px 8px',borderRadius:999}}>{p.status.toUpperCase()}</span>
                <div className="muted" style={{fontSize:13}}>{p.partner||'—'}{p.profit_share_pct?` · ${p.profit_share_pct}% profit share`:''} · Since {p.invested_on}{p.exit_date?` · Exit ${p.exit_date}`:''}</div></div>
              <div style={{textAlign:'right'}}><b>{fmt(Number(p.capital))}</b><div className="muted" style={{fontSize:12}}>capital</div>
                <div className="positive" style={{fontSize:13}}>Payouts {fmt(Number(p.received||0))}</div>
                <div className="muted" style={{fontSize:12}}>Capital returned {fmt(Number(p.capital_returned||0))} ({rec.toFixed(0)}%)</div></div>
            </div>
            <div className="progress" style={{marginTop:10}}><div style={{width:Math.min(rec,100)+'%'}}/></div>
            <div style={{display:'flex',gap:8,marginTop:10,flexWrap:'wrap'}}>
              <button className="btn btn-ghost" style={{padding:'7px 12px'}} onClick={()=>payout(p)}>＋ Payout Received</button>
              {p.status==='active'&&<button className="btn btn-ghost" style={{padding:'7px 12px'}} onClick={()=>exit(p)}>Exit / Capital Returned</button>}
              <button className="btn btn-ghost" style={{padding:'7px 12px',color:'#ff7a90'}} onClick={()=>remove(p)}>Delete</button>
            </div>
          </div>)})}
      </article>
    </div>
  </div>)
}
