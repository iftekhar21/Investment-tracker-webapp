"use client"
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '../lib/supabase/client'
import { logActivity } from '../lib/activity'
const fmt=(n:number)=>'Rs '+Math.round(n).toLocaleString('en-IN')
export default function Cashflow({entries}:{entries:any[]}){
  const router=useRouter(); const today=new Date().toISOString().slice(0,10)
  const month=today.slice(0,7)
  const [f,setF]=useState({kind:'income',category:'Business',amount:'',entry_on:today,notes:''})
  const set=(k:string,v:string)=>setF({...f,[k]:v})
  const thisMonth=entries.filter(e=>String(e.entry_on).startsWith(month))
  const income=thisMonth.filter(e=>e.kind==='income').reduce((s,e)=>s+Number(e.amount),0)
  const expense=thisMonth.filter(e=>e.kind==='expense').reduce((s,e)=>s+Number(e.amount),0)
  async function add(e:React.FormEvent){
    e.preventDefault(); const supabase=createClient(); const {data:{user}}=await supabase.auth.getUser()
    if(!user) return alert('Login again')
    const {error}=await supabase.from('cashflow_entries').insert({user_id:user.id,kind:f.kind,category:f.category,amount:Number(f.amount),entry_on:f.entry_on,notes:f.notes||null})
    if(error) return alert(error.message)
    await logActivity('Cashflow entry',`${f.kind} ${f.category} Rs ${f.amount}`)
    setF({...f,amount:'',notes:''}); router.refresh()
  }
  async function remove(id:string){
    const supabase=createClient(); await supabase.from('cashflow_entries').delete().eq('id',id); router.refresh()
  }
  const L={fontSize:13,color:'#93a4c3',display:'grid',gap:7} as React.CSSProperties
  return (<div style={{display:'grid',gap:16}}>
    <div className="grid" style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:16}}>
      {[['Income — This Month',fmt(income)],['Expense — This Month',fmt(expense)],['Net Cashflow',fmt(income-expense)]].map(([a,b])=>(
        <article className="card" key={a}><div className="muted" style={{fontSize:13}}>{a}</div><div style={{fontSize:28,fontWeight:900,marginTop:8}}>{b}</div></article>))}
    </div>
    <div className="grid" style={{display:'grid',gridTemplateColumns:'380px 1fr',gap:16,alignItems:'start'}}>
      <article className="card"><h2 style={{marginTop:0}}>Add Entry</h2>
        <form onSubmit={add} style={{display:'grid',gap:12}}>
          <label style={L}>Type<select value={f.kind} onChange={e=>set('kind',e.target.value)}><option value="income">Income</option><option value="expense">Expense</option></select></label>
          <label style={L}>Category<select value={f.category} onChange={e=>set('category',e.target.value)}>
            {['Business','Salary','Rent','EMI','Household','Tax/GST','Travel','Other'].map(c=><option key={c}>{c}</option>)}</select></label>
          <label style={L}>Amount Rs<input required type="number" min="1" value={f.amount} onChange={e=>set('amount',e.target.value)}/></label>
          <label style={L}>Date<input type="date" value={f.entry_on} onChange={e=>set('entry_on',e.target.value)}/></label>
          <label style={L}>Notes<input value={f.notes} onChange={e=>set('notes',e.target.value)}/></label>
          <button className="btn">＋ Add Entry</button>
        </form></article>
      <article className="card"><h2 style={{marginTop:0}}>Recent Entries</h2>
        {entries.length===0?<p className="muted">No entries yet.</p>:entries.slice(0,40).map(e=>(
          <div key={e.id} style={{display:'flex',justifyContent:'space-between',padding:'12px 0',borderBottom:'1px solid #1e2a47'}}>
            <div><b>{e.category}</b><div className="muted" style={{fontSize:13}}>{e.entry_on}{e.notes?` · ${e.notes}`:''}</div></div>
            <div style={{textAlign:'right'}}><b className={e.kind==='income'?'positive':'negative'}>{e.kind==='income'?'+':'-'}{fmt(Number(e.amount))}</b>
            <div><button className="btn btn-ghost" style={{padding:'4px 10px',fontSize:12,color:'#ff7a90'}} onClick={()=>remove(e.id)}>Delete</button></div></div>
          </div>))}
      </article>
    </div>
  </div>)
}
