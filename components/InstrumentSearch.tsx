"use client"
import { useEffect, useRef, useState } from 'react'
type Result={code:string,name:string,sub:string,exchange?:string}
export default function InstrumentSearch({type,placeholder,value,onSelect}:{
  type:'stock'|'mf', placeholder:string, value:string,
  onSelect:(r:Result)=>void
}){
  const [query,setQuery]=useState(value||'')
  const [results,setResults]=useState<Result[]>([])
  const [open,setOpen]=useState(false)
  const [loading,setLoading]=useState(false)
  const timer=useRef<any>(null)
  useEffect(()=>{ setQuery(value||'') },[value])
  function onChange(v:string){
    setQuery(v); setOpen(true)
    if(timer.current) clearTimeout(timer.current)
    if(v.trim().length<2){ setResults([]); return }
    timer.current=setTimeout(async()=>{
      setLoading(true)
      try{
        const res=await fetch(`/api/search-instrument?type=${type}&q=${encodeURIComponent(v.trim())}`)
        const data=await res.json(); setResults(data.results||[])
      }catch{ setResults([]) }
      setLoading(false)
    },350)
  }
  return (<div style={{position:'relative'}}>
    <input placeholder={placeholder} value={query} autoComplete="off"
      onChange={e=>onChange(e.target.value)}
      onFocus={()=>{ if(results.length) setOpen(true) }}
      onBlur={()=>setTimeout(()=>setOpen(false),200)} />
    {open&&(loading||results.length>0)&&(
      <div style={{position:'absolute',top:'calc(100% + 6px)',left:0,right:0,zIndex:50,background:'#101a33',border:'1px solid #26335c',borderRadius:12,overflow:'hidden',boxShadow:'0 18px 40px rgba(0,0,0,.45)',maxHeight:320,overflowY:'auto'}}>
        {loading&&<div style={{padding:'12px 14px'}} className="muted">Searching...</div>}
        {!loading&&results.map(r=>(
          <button key={r.code+r.sub} type="button"
            onMouseDown={e=>{e.preventDefault(); setQuery(type==='mf'?r.name:r.code); setOpen(false); onSelect(r)}}
            style={{display:'block',width:'100%',textAlign:'left',background:'transparent',border:'none',borderBottom:'1px solid #1e2a47',padding:'11px 14px',cursor:'pointer',color:'#e6ecff'}}>
            <div style={{fontWeight:700,fontSize:14}}>{type==='mf'?r.name:r.code}</div>
            <div style={{fontSize:12,color:'#93a4c3'}}>{type==='mf'?r.sub:r.name+' · '+r.sub}</div>
          </button>))}
      </div>)}
  </div>)
}
