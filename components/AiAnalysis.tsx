"use client"
import { useState } from 'react'

function renderBold(text:string){
  return text.split(/\*\*(.+?)\*\*/g).map((part,i)=>
    i%2===1 ? <strong key={i} style={{color:'#ffffff'}}>{part}</strong> : <span key={i}>{part}</span>
  )
}

function Formatted({text}:{text:string}){
  const lines=text.split('\n').map(l=>l.trim()).filter(Boolean)
  return (<div style={{marginTop:18,display:'grid',gap:6}}>
    {lines.map((line,i)=>{
      if(line.startsWith('## ')) return (
        <h3 key={i} style={{margin:'18px 0 6px',fontSize:16,color:'#8ea2ff',letterSpacing:'.02em',borderBottom:'1px solid #1e2a47',paddingBottom:7}}>
          {line.replace(/^##\s*/,'')}
        </h3>)
      if(line.startsWith('# ')) return (
        <h3 key={i} style={{margin:'18px 0 6px',fontSize:17}}>{line.replace(/^#\s*/,'')}</h3>)
      if(/^[-*•]\s+/.test(line)) return (
        <div key={i} style={{display:'flex',gap:10,lineHeight:1.65,color:'#dbe4ff',paddingLeft:4}}>
          <span style={{color:'#00c2a8'}}>•</span>
          <span>{renderBold(line.replace(/^[-*•]\s+/,''))}</span>
        </div>)
      if(/^\d+[.)]\s+/.test(line)){
        const num=line.match(/^\d+/)?.[0]
        return (
        <div key={i} style={{display:'flex',gap:10,lineHeight:1.65,color:'#dbe4ff',paddingLeft:4}}>
          <span style={{color:'#8ea2ff',fontWeight:800,minWidth:18}}>{num}.</span>
          <span>{renderBold(line.replace(/^\d+[.)]\s+/,''))}</span>
        </div>)}
      if(line.startsWith('DEBUG:')) return (
        <div key={i} style={{marginTop:14,padding:'10px 12px',borderRadius:10,background:'#2a1620',color:'#ff9db0',fontSize:13,lineHeight:1.6}}>{line}</div>)
      if(line.startsWith('Note:')) return (
        <p key={i} className="muted" style={{fontSize:12,marginTop:12}}>{line}</p>)
      return <p key={i} style={{lineHeight:1.65,color:'#dbe4ff',margin:'2px 0'}}>{renderBold(line)}</p>
    })}
  </div>)
}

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
    {text && <Formatted text={text}/>}
    {!text && <p className="muted" style={{fontSize:13}}>Checks allocation, concentration, goal pace and category balance.</p>}
  </div>)
}
