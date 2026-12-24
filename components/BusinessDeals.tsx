"use client"
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '../lib/supabase/client'
import { logActivity } from '../lib/activity'
const fmt=(n:number)=>'Rs '+Math.round(n).toLocaleString('en-IN')
export default function BusinessDeals({deals}:{deals:any[]}){
  const router=useRouter(); const today=new Date().toISOString().slice(0,10)
  const [f,setF]=useState({item:'',party:'',quantity:'1',buy_price:'',expenses:'0',bought_on:today,due_date:''})
  const set=(k:string,v:string)=>setF({...f,[k]:v})
  const open=deals.filter(d=>d.status==='open'), closed=deals.filter(d=>d.status==='closed')
  const locked=open.reduce((s,d)=>s+Number(d.quantity)*Number(d.buy_price)+Number(d.expenses||0),0)
  const profit=closed.reduce((s,d)=>s+(Number(d.quantity)*Number(d.sell_price||0)-Number(d.quantity)*Number(d.buy_price)-Number(d.expenses||0)),0)
  const overdue=open.filter(d=>d.due_date && d.due_date<today)
  async function add(e:React.FormEvent){
    e.preventDefault(); const supabase=createClient(); const {data:{user}}=await supabase.auth.getUser()
    if(!user) return alert('Login again')
    const {error}=await supabase.from('business_deals').insert({user_id:user.id,item:f.item,party:f.party||null,quantity:Number(f.quantity),buy_price:Number(f.buy_price),expenses:Number(f.expenses||0),bought_on:f.bought_on,due_date:f.due_date||null,status:'open'})
    if(error) return alert(error.message)
    await logActivity('Business deal opened',`${f.item} x${f.quantity} @ ${f.buy_price}`)
    setF({...f,item:'',party:'',buy_price:''}); router.refresh()
  }
  async function closeDeal(d:any){
    const v=prompt(`Sell price per unit for ${d.item} (Rs)?`); if(!v) return
    const supabase=createClient()
    const {error}=await supabase.from('business_deals').update({status:'closed',sell_price:Number(v),sold_on:today}).eq('id',d.id)
    if(error) return alert(error.message)
    const p=Number(d.quantity)*Number(v)-Number(d.quantity)*Number(d.buy_price)-Number(d.expenses||0)
    await logActivity('Business deal closed',`${d.item} profit Rs ${Math.round(p)}`); router.refresh()
  }
  async function remove(d:any){
    if(!confirm(`Delete deal ${d.item}?`)) return
    const supabase=createClient(); const {error}=await supabase.from('business_deals').delete().eq('id',d.id)
    if(error) return alert(error.message); router.refresh()
  }
  const L={fontSize:13,color:'#93a4c3',display:'grid',gap:7} as React.CSSProperties
  return (<div style={{display:'grid',gap:16}}>
    <div className="grid" style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:16}}>
      {[['Capital Locked',fmt(locked),open.length+' open deals'],['Realised Profit',fmt(profit),closed.length+' closed deals'],['Overdue Dues',String(overdue.length),overdue.length?'Follow up today':'All clear'],['Avg Profit / Deal',fmt(closed.length?profit/closed.length:0),'Closed deals only']].map(([a,b,c])=>(
        <article className="card" key={a}><div className="muted" style={{fontSize:13}}>{a}</div><div style={{fontSize:26,fontWeight:900,margin:'8px 0 4px'}}>{b}</div><div className="muted" style={{fontSize:13}}>{c}</div></article>))}
    </div>
    <div className="grid" style={{display:'grid',gridTemplateColumns:'380px 1fr',gap:16,alignItems:'start'}}>
      <article className="card"><h2 style={{marginTop:0}}>New Buy Deal</h2>
        <form onSubmit={add} style={{display:'grid',gap:12}}>
          <label style={L}>Item / product<input required value={f.item} onChange={e=>set('item',e.target.value)}/></label>
          <label style={L}>Party / supplier / customer<input value={f.party} onChange={e=>set('party',e.target.value)}/></label>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}>
            <label style={L}>Quantity<input type="number" step="any" value={f.quantity} onChange={e=>set('quantity',e.target.value)}/></label>
            <label style={L}>Buy price / unit Rs<input required type="number" step="any" value={f.buy_price} onChange={e=>set('buy_price',e.target.value)}/></label>
          </div>
          <label style={L}>Expenses Rs (transport, commission)<input type="number" step="any" value={f.expenses} onChange={e=>set('expenses',e.target.value)}/></label>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}>
            <label style={L}>Bought on<input type="date" value={f.bought_on} onChange={e=>set('bought_on',e.target.value)}/></label>
            <label style={L}>Payment due date<input type="date" value={f.due_date} onChange={e=>set('due_date',e.target.value)}/></label>
          </div>
          <button className="btn">＋ Open Deal</button>
        </form></article>
      <article className="card"><h2 style={{marginTop:0}}>Deals — Open + Closed</h2>
        {deals.length===0?<p className="muted">No deals yet. Add your first buy deal.</p>:deals.map(d=>{
          const cost=Number(d.quantity)*Number(d.buy_price)+Number(d.expenses||0)
          const p=d.status==='closed'?Number(d.quantity)*Number(d.sell_price||0)-cost:null
          const roi=p!==null&&cost?(p/cost)*100:0
          const days=Math.max(0,Math.round((new Date(d.sold_on||today).getTime()-new Date(d.bought_on).getTime())/86400000))
          return (<div key={d.id} style={{display:'flex',justifyContent:'space-between',gap:14,padding:'14px 0',borderBottom:'1px solid #1e2a47',flexWrap:'wrap'}}>
            <div><b>{d.item}</b> <span style={{fontSize:11,background:d.status==='open'?'#173a2e':'#26335c',padding:'3px 8px',borderRadius:999}}>{d.status.toUpperCase()}</span>
              <div className="muted" style={{fontSize:13}}>{d.party||'—'} · Qty {d.quantity} · Buy Rs {d.buy_price}{d.sell_price?` · Sell Rs ${d.sell_price}`:''} · {days} days{d.due_date?` · Due ${d.due_date}`:''}</div>
              <div style={{display:'flex',gap:8,marginTop:8}}>
                {d.status==='open'&&<button className="btn btn-ghost" style={{padding:'7px 12px'}} onClick={()=>closeDeal(d)}>Sell / Close</button>}
                <button className="btn btn-ghost" style={{padding:'7px 12px',color:'#ff7a90'}} onClick={()=>remove(d)}>Delete</button>
              </div></div>
            <div style={{textAlign:'right'}}><b>{fmt(cost)}</b><div className="muted" style={{fontSize:12}}>total cost</div>
              {p!==null&&<div className={p>=0?'positive':'negative'} style={{fontSize:13}}>{p>=0?'+':''}{fmt(p)} ({roi.toFixed(1)}% ROI)</div>}</div>
          </div>)})}
      </article>
    </div>
  </div>)
}
