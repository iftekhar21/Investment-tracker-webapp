"use client"
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '../lib/supabase/client'
import { logActivity } from '../lib/activity'
import InstrumentSearch from './InstrumentSearch'
export default function AddInvestmentForm({defaultCategory='mutual_fund',locked=false}:{defaultCategory?:string,locked?:boolean}) {
  const router=useRouter(); const [loading,setLoading]=useState(false)
  const today=new Date().toISOString().slice(0,10)
  const [f,setF]=useState({category:defaultCategory,name:'',amount:'',current_value:'',invested_on:today,units:'',price:'',notes:'',folio:'',exchange:'NSE',lots:'',partner:'',symbol:'',scheme_code:''})
  const set=(k:string,v:string)=>setF({...f,[k]:v})
  async function submit(e:React.FormEvent){
    e.preventDefault(); setLoading(true)
    const supabase=createClient(); const {data:{user}}=await supabase.auth.getUser()
    if(!user){setLoading(false);return alert('Please login again')}
    const amount=Number(f.amount)
    let current: number
    if(f.current_value.trim()!== ''){
      current=Number(f.current_value)
    }else if(f.units.trim()!=='' && f.price.trim()!=='' && Number(f.units)>0 && Number(f.price)>0){
      current=Number(f.units)*Number(f.price)
    }else{
      current=amount
    }
    const {error}=await supabase.from('investments').insert({
      user_id:user.id,category:f.category,name:f.name,amount,current_value:current,
      invested_on:f.invested_on,units:f.units?Number(f.units):null,price:f.price?Number(f.price):null,
      notes:f.notes||null,status:'active',
      symbol:f.symbol?f.symbol.toUpperCase():null,scheme_code:f.scheme_code||null,extra:{folio:f.folio,exchange:f.exchange,lots:f.lots,partner:f.partner}
    })
    setLoading(false); if(error) return alert(error.message)
    await logActivity('Added investment',`${f.category}: ${f.name} Rs ${amount}`)
    setF({...f,name:'',amount:'',current_value:'',units:'',price:'',notes:''}); router.refresh()
  }
  const L={fontSize:13,color:'#93a4c3',display:'grid',gap:7} as React.CSSProperties
  return (<form onSubmit={submit} style={{display:'grid',gap:14}}>
    {locked
      ? <div style={{display:'flex',alignItems:'center',gap:10}}>
          <span className="muted" style={{fontSize:13}}>Category</span>
          <span style={{fontSize:12,fontWeight:800,background:'#26335c',padding:'5px 12px',borderRadius:999}}>
            {f.category==='mutual_fund'?'Mutual Fund':f.category==='stocks'?'Stocks':f.category==='ipo'?'IPO':'Business'}
          </span>
        </div>
      : <label style={L}>Category<select value={f.category} onChange={e=>set('category',e.target.value)}>
          <option value="mutual_fund">Mutual Fund</option><option value="stocks">Stocks</option>
          <option value="ipo">IPO</option><option value="business">Business</option></select></label>}
    <label style={L}>{f.category==='stocks'?'Stock name / symbol':f.category==='ipo'?'IPO company':f.category==='business'?'Business name':'Fund name'}
      <input required placeholder="Name" value={f.name} onChange={e=>set('name',e.target.value)}/></label>

    {f.category==='mutual_fund' && <>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}>
        <label style={L}>NAV ₹<input type="number" step="0.0001" placeholder="85.42" value={f.price} onChange={e=>set('price',e.target.value)}/></label>
        <label style={L}>Units<input type="number" step="0.0001" placeholder="585.21" value={f.units} onChange={e=>set('units',e.target.value)}/></label>
      </div>
      <label style={L}>Search fund (live NAV auto-link)<InstrumentSearch type="mf" placeholder="Type fund name... e.g. Parag Parikh" value={f.scheme_code?f.name:''} onSelect={r=>setF({...f,scheme_code:r.code,name:r.name})}/>{f.scheme_code&&<span style={{color:'#3ddc97',fontSize:12}}>Linked scheme {f.scheme_code}</span>}</label>
      <label style={L}>Folio number (optional)<input placeholder="Folio" value={f.folio} onChange={e=>set('folio',e.target.value)}/></label>
    </>}
    {f.category==='stocks' && <>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:12}}>
        <label style={L}>Buy price ₹<input type="number" step="0.01" value={f.price} onChange={e=>set('price',e.target.value)}/></label>
        <label style={L}>Quantity<input type="number" step="1" value={f.units} onChange={e=>set('units',e.target.value)}/></label>
        <label style={L}>Search stock (live price auto-link)<InstrumentSearch type="stock" placeholder="Type company... e.g. Reliance" value={f.symbol} onSelect={r=>setF({...f,symbol:r.code,name:f.name||r.name,exchange:r.exchange||f.exchange})}/></label>
        <label style={L}>Exchange<select value={f.exchange} onChange={e=>set('exchange',e.target.value)}><option>NSE</option><option>BSE</option></select></label>
      </div>
    </>}
    {f.category==='ipo' && <>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:12}}>
        <label style={L}>Issue price ₹<input type="number" step="0.01" value={f.price} onChange={e=>set('price',e.target.value)}/></label>
        <label style={L}>Shares allotted<input type="number" step="1" value={f.units} onChange={e=>set('units',e.target.value)}/></label>
        <label style={L}>Search after listing (optional)<InstrumentSearch type="stock" placeholder="Type company name..." value={f.symbol} onSelect={r=>setF({...f,symbol:r.code,exchange:r.exchange||f.exchange})}/></label>
        <label style={L}>Lots applied<input type="number" step="1" value={f.lots} onChange={e=>set('lots',e.target.value)}/></label>
      </div>
    </>}
    {f.category==='business' && <>
      <label style={L}>Partner / platform (optional)<input placeholder="Partner name" value={f.partner} onChange={e=>set('partner',e.target.value)}/></label>
      <label style={L}>Ownership %<input type="number" step="0.01" placeholder="50" value={f.units} onChange={e=>set('units',e.target.value)}/></label>
    </>}

    <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}>
      <label style={L}>Invested ₹<input required type="number" min="1" value={f.amount} onChange={e=>set('amount',e.target.value)}/></label>
      <label style={L}>Current value ₹<input type="number" min="0" placeholder="Auto if units x price" value={f.current_value} onChange={e=>set('current_value',e.target.value)}/></label>
    </div>
    <label style={L}>Date<input required type="date" value={f.invested_on} onChange={e=>set('invested_on',e.target.value)}/></label>
    <label style={L}>Notes<input placeholder="Optional note" value={f.notes} onChange={e=>set('notes',e.target.value)}/></label>
    <button className="btn" disabled={loading}>{loading?'Saving...':'＋ Add Investment'}</button>
  </form>)
}
