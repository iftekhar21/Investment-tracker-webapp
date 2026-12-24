"use client"
import { useRouter } from 'next/navigation'
import { createClient } from '../lib/supabase/client'
import { logActivity } from '../lib/activity'
export default function InvestmentActions({id,name,status,category}:{id:string,name:string,status:string,category?:string}){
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
  async function linkLive(){
    const supabase=createClient()
    if(category==='mutual_fund'){
      const v=prompt(`Scheme code for ${name}? (search at api.mfapi.in/mf/search?q=fundname)`); if(!v) return
      const {error}=await supabase.from('investments').update({scheme_code:v.trim()}).eq('id',id)
      if(error) return alert(error.message)
    }else{
      const v=prompt(`NSE symbol for ${name}? (e.g. RELIANCE, TCS, INFY)`); if(!v) return
      const {error}=await supabase.from('investments').update({symbol:v.trim().toUpperCase()}).eq('id',id)
      if(error) return alert(error.message)
    }
    await logActivity('Linked live price',name); router.refresh()
  }
  return (<div style={{display:'flex',gap:8,marginTop:8,flexWrap:'wrap'}}>
    {(category==='stocks'||category==='ipo'||category==='mutual_fund')&&status!=='sold'&&<button className="btn btn-ghost" style={{padding:'7px 12px'}} onClick={linkLive}>Link Live</button>}
    {status!=='sold' && <button className="btn btn-ghost" style={{padding:'7px 12px'}} onClick={sell}>Sell</button>}
    <button className="btn btn-ghost" style={{padding:'7px 12px',color:'#ff7a90'}} onClick={remove}>Delete</button>
  </div>)
}
