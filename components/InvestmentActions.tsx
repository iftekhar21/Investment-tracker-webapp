"use client"
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import InstrumentSearch from './InstrumentSearch'
import { createClient } from '../lib/supabase/client'
import { logActivity } from '../lib/activity'
export default function InvestmentActions({id,name,status,category}:{id:string,name:string,status:string,category?:string}){
  const router=useRouter(); const [linking,setLinking]=useState(false)
  async function sell(){
    const v=prompt(`Sold value for ${name} (Rs)?`); if(!v) return
    const supabase=createClient()
    const {error}=await supabase.from('investments').update({status:'sold',sold_value:Number(v),sold_on:new Date().toISOString().slice(0,10),current_value:Number(v)}).eq('id',id)
    if(error) return alert(error.message)
    await logActivity('Sold investment',`${name} sold for Rs ${v}`); router.refresh()
  }
  async function remove(){
    if(!confirm(`Delete ${name} permanently? Use Sell if you sold it, to keep history.`)) return
    const supabase=createClient()
    const {error}=await supabase.from('investments').delete().eq('id',id)
    if(error) return alert(error.message)
    await logActivity('Deleted investment',name); router.refresh()
  }
  async function saveLink(code:string,exchange?:string){
    const supabase=createClient()
    const patch=category==='mutual_fund'?{scheme_code:code}:{symbol:code,exchange:exchange||undefined}
    const {error}=await supabase.from('investments').update(patch).eq('id',id)
    if(error) return alert(error.message)
    await logActivity('Linked live price',`${name} -> ${code}`)
    setLinking(false); router.refresh()
  }
  return (<div style={{display:'flex',gap:8,marginTop:8,flexWrap:'wrap'}}>
    {(category==='stocks'||category==='ipo'||category==='mutual_fund')&&status!=='sold'&&<button className="btn btn-ghost" style={{padding:'7px 12px'}} onClick={()=>setLinking(!linking)}>Link Live</button>}
    {status!=='sold' && <button className="btn btn-ghost" style={{padding:'7px 12px'}} onClick={sell}>Sell</button>}
    <button className="btn btn-ghost" style={{padding:'7px 12px',color:'#ff7a90'}} onClick={remove}>Delete</button>
    {linking&&<div style={{width:'100%',minWidth:260,marginTop:6}}>
      <InstrumentSearch type={category==='mutual_fund'?'mf':'stock'}
        placeholder={category==='mutual_fund'?'Type fund name...':'Type company name...'}
        value="" onSelect={r=>saveLink(r.code,r.exchange)}/>
      <div className="muted" style={{fontSize:12,marginTop:6}}>List se select karo, code auto save ho jayega.</div>
    </div>}
  </div>)
}
