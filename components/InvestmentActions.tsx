"use client"
import { useRouter } from 'next/navigation'
import { createClient } from '../lib/supabase/client'
import { logActivity } from '../lib/activity'
export default function InvestmentActions({id,name,status}:{id:string,name:string,status:string}){
  const router=useRouter()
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
  return (<div style={{display:'flex',gap:8,marginTop:8}}>
    {status!=='sold' && <button className="btn btn-ghost" style={{padding:'7px 12px'}} onClick={sell}>Sell</button>}
    <button className="btn btn-ghost" style={{padding:'7px 12px',color:'#ff7a90'}} onClick={remove}>Delete</button>
  </div>)
}
