"use client"
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
export default function AddInvestmentForm() {
  const router = useRouter()
  const [form,setForm]=useState({category:'mutual_fund',name:'',amount:'',current_value:'',invested_on:new Date().toISOString().slice(0,10)})
  async function submit(e:React.FormEvent){
    e.preventDefault()
    const supabase=createClient()
    const {data:{user}}=await supabase.auth.getUser()
    if(!user) return alert('Please login again')
    const {error}=await supabase.from('investments').insert({
      user_id:user.id, category:form.category, name:form.name,
      amount:Number(form.amount), current_value:Number(form.current_value||form.amount),
      invested_on:form.invested_on
    })
    if(error) return alert(error.message)
    setForm({...form,name:'',amount:'',current_value:''}); router.refresh()
  }
  return (
    <form onSubmit={submit} style={{display:'grid',gap:10,maxWidth:420}}>
      <select value={form.category} onChange={e=>setForm({...form,category:e.target.value})}>
        <option value="mutual_fund">Mutual Fund</option><option value="stocks">Stocks</option>
        <option value="ipo">IPO</option><option value="business">Business</option>
      </select>
      <input required placeholder="Name e.g. Parag Parikh Flexi Cap" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} />
      <input required type="number" min="1" placeholder="Invested amount" value={form.amount} onChange={e=>setForm({...form,amount:e.target.value})} />
      <input type="number" min="0" placeholder="Current value (optional)" value={form.current_value} onChange={e=>setForm({...form,current_value:e.target.value})} />
      <input required type="date" value={form.invested_on} onChange={e=>setForm({...form,invested_on:e.target.value})} />
      <button type="submit">Add Investment</button>
    </form>
  )
}
