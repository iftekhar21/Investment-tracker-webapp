"use client"
import { useState } from 'react'
export default function AiAnalysis(){
  const [text,setText]=useState(''); const [loading,setLoading]=useState(false)
  async function run(){
    setLoading(true); setText('')
    try{
      const res=await fetch('/api/ai-analysis',{method:'POST'})
      const data=await res.json(); setText(data.analysis||data.error||'No analysis returned')
    }catch{ setText('Could not run analysis. Try again.') }
    setLoading(false)
  }
  return (<div>
    <button className="btn" onClick={run} disabled={loading}>{loading?'Analysing portfolio...':'✦ Run AI Portfolio Analysis'}</button>
    {text && <div style={{whiteSpace:'pre-wrap',lineHeight:1.7,marginTop:16,color:'#dbe4ff'}}>{text}</div>}
    {!text && <p className="muted" style={{fontSize:13}}>Checks allocation, concentration, goal pace and category balance. Add GEMINI_API_KEY in Vercel for full AI model analysis; without it, built-in financial rules run.</p>}
  </div>)
}
