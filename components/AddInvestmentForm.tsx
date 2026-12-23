"use client"
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '../lib/supabase/client'
export default function AddInvestmentForm() {
  const router = useRouter()
  const [loading,setLoading]=useState(false)
  const [form,setForm]=useState({category:'mutual_fund',name:'',amount:'',current_value:'',invested_on:new Date().toISOString().slice(0,10)})
  async function submit(e:React.FormEvent){
    e.preventDefault(); setLoading(true)
    const supabase=createClient()
    const {data:{user}}=await supabase.auth.getUser()
    if(!user){setLoading(false);return alert('Please login again')}
    const {error}=await supabase.from('investments').insert({user_id:user.id,category:form.category,name:form.name,amount:Number(form.amount),current_value:Number(form.current_value||form.amount),invested_on:form.invested_on})
    setLoading(false)
    if(error) return alert(error.message)
    setForm({...form,name:'',amount:'',current_value:''}); router.refresh()
  }
  const label={fontSize:13,color:'#93a4c3',display:'grid',gap:7} as React.CSSProperties
  return (<form onSubmit={submit} style={{display:'grid',gap:14}}>
    <label style={label}>Category
      <select value={form.category} onChange={e=>setForm({...form,category:e.target.value})}>
        <option value="mutual_fund">Mutual Fund</option><option value="stocks">Stocks</option>
        <option value="ipo">IPO</option><option value="business">Business</option></select></label>
    <label style={label}>Name
      <input required placeholder="e.g. Parag Parikh Flexi Cap" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} /></label>
    <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}>
      <label style={label}>Invested ₹<input required type="number" min="1" placeholder="50000" value={form.amount} onChange={e=>setForm({...form,amount:e.target.value})} /></label>
      <label style={label}>Current ₹<input type="number" min="0" placeholder="Optional" value={form.current_value} onChange={e=>setForm({...form,current_value:e.target.value})} /></label>
    </div>
    <label style={label}>Date<input required type="date" value={form.invested_on} onChange={e=>setForm({...form,invested_on:e.target.value})} /></label>
    <button className="btn" type="submit" disabled={loading}>{loading?'Saving...':'＋ Add Investment'}</button>
  </form>)
}
