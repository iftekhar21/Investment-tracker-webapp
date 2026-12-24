"use client"
import { useState } from 'react'
import { useRouter } from 'next/navigation'
export default function RefreshPrices(){
  const router=useRouter(); const [loading,setLoading]=useState(false); const [msg,setMsg]=useState('')
  async function run(){
    setLoading(true); setMsg('')
    try{
      const res=await fetch('/api/refresh-prices',{method:'POST'})
      const data=await res.json()
      if(data.error){ setMsg(data.error) }
      else{
        let text=`Updated ${data.updated} holdings + ${data.watchUpdated} watchlist · ${new Date(data.at).toLocaleTimeString('en-IN')}`
        if(data.skipped?.length) text+=`\nSkipped: ${data.skipped.join(' | ')}`
        if(data.errors?.length) text+=`\nErrors: ${data.errors.join(' | ')}`
        setMsg(text); router.refresh()
      }
    }catch{ setMsg('Refresh failed. Try again.') }
    setLoading(false)
  }
  return (<div>
    <button className="btn" onClick={run} disabled={loading}>{loading?'Fetching live prices...':'⟳ Refresh Live Prices'}</button>
    {msg&&<div style={{whiteSpace:'pre-wrap',fontSize:13,lineHeight:1.6,marginTop:10,color:'#a9bce0'}}>{msg}</div>}
  </div>)
}
