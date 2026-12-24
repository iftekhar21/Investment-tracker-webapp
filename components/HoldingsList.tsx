"use client"
import { useMemo, useState } from 'react'
import InvestmentActions from './InvestmentActions'
const labels:Record<string,string>={mutual_fund:'Mutual Funds',stocks:'Stocks',ipo:'IPO',business:'Business'}
const icons:Record<string,string>={mutual_fund:'◈',stocks:'↗',ipo:'◎',business:'⬢'}
const colors:Record<string,string>={mutual_fund:'#7c6cff',stocks:'#00c2a8',ipo:'#ffb454',business:'#ff7a90'}
const valueFor=(r:any)=>r.current_value===null||r.current_value===undefined?Number(r.amount||0):Number(r.current_value)
const fmt=(n:number)=>'Rs '+Math.round(n).toLocaleString('en-IN')
export default function HoldingsList({rows,title,showHistoryNote}:{rows:any[],title:string,showHistoryNote?:boolean}){
  const [q,setQ]=useState(''); const [sort,setSort]=useState('value'); const [filter,setFilter]=useState('all'); const [cat,setCat]=useState('all'); const [compact,setCompact]=useState(false)
  const total=rows.filter(r=>r.status!=='sold').reduce((s,r)=>s+valueFor(r),0)
  const visible=useMemo(()=>{
    let list=rows.filter(r=>
      (cat==='all'||r.category===cat) && (filter==='all'||r.status===filter||(filter==='active'&&r.status!=='sold')||(filter==='winners'&&valueFor(r)>=Number(r.amount||0))||(filter==='losers'&&valueFor(r)<Number(r.amount||0))) &&
      (r.name.toLowerCase().includes(q.toLowerCase())||(r.symbol||'').toLowerCase().includes(q.toLowerCase()))
    )
    const val=(r:any)=>valueFor(r)
    const gain=(r:any)=>val(r)-Number(r.amount||0)
    if(sort==='value') list.sort((a,b)=>val(b)-val(a))
    if(sort==='gain') list.sort((a,b)=>gain(b)-gain(a))
    if(sort==='gainPct') list.sort((a,b)=>(gain(b)/Number(b.amount||1))-(gain(a)/Number(a.amount||1)))
    if(sort==='recent') list.sort((a,b)=>String(b.invested_on).localeCompare(String(a.invested_on)))
    if(sort==='name') list.sort((a,b)=>a.name.localeCompare(b.name))
    return list
  },[rows,q,sort,filter,cat])
  const shownValue=visible.reduce((s,r)=>s+valueFor(r),0)
  const shownInvested=visible.reduce((s,r)=>s+Number(r.amount||0),0)
  const shownGain=shownValue-shownInvested
  return (<article className="card">
    <div style={{display:'flex',justifyContent:'space-between',gap:12,flexWrap:'wrap',alignItems:'start'}}>
      <div><h2 style={{margin:'0 0 4px'}}>{title}</h2>
        <div className="muted" style={{fontSize:13}}>{visible.length} items · {fmt(shownValue)} value · <span className={shownGain>=0?'positive':'negative'}>{shownGain>=0?'+':''}{fmt(shownGain)}</span></div></div>
    </div>
    <div style={{display:'grid',gridTemplateColumns:'1fr auto auto',gap:10,margin:'16px 0 6px'}}>
      <input placeholder="Search name or symbol..." value={q} onChange={e=>setQ(e.target.value)} />
      <select value={filter} onChange={e=>setFilter(e.target.value)} style={{width:'auto'}}>
        <option value="all">All</option><option value="active">Active</option><option value="sold">Sold</option><option value="winners">In profit</option><option value="losers">In loss</option>
      </select>
      <select value={sort} onChange={e=>setSort(e.target.value)} style={{width:'auto'}}>
        <option value="value">Sort: Value</option><option value="gain">Sort: Profit Rs</option>
        <option value="gainPct">Sort: Profit %</option><option value="recent">Sort: Recent</option><option value="name">Sort: Name</option>
      </select>
    </div>
    <div style={{display:'flex',gap:8,flexWrap:'wrap',margin:'10px 0 4px',alignItems:'center'}}>
      {[['all','All'],['mutual_fund','Mutual Funds'],['stocks','Stocks'],['ipo','IPO'],['business','Business']].map(([k,label])=>(
        <button key={k} type="button" onClick={()=>setCat(k)}
          style={{padding:'6px 13px',borderRadius:999,border:'1px solid '+(cat===k?'#7c6cff':'#26335c'),background:cat===k?'#26335c':'transparent',color:'#e6ecff',fontSize:12,fontWeight:700,cursor:'pointer'}}>{label}</button>))}
      <button type="button" onClick={()=>setCompact(!compact)} style={{marginLeft:'auto',padding:'6px 13px',borderRadius:999,border:'1px solid #26335c',background:'transparent',color:'#93a4c3',fontSize:12,cursor:'pointer'}}>{compact?'Comfortable view':'Compact view'}</button>
    </div>
    {visible.length===0
      ? <div style={{textAlign:'center',padding:36}}><div style={{fontSize:40}}>◈</div><b>{rows.length?'No match found':'No entries here yet'}</b>
          <p className="muted">{rows.length?'Search ya filter change karke dekho.':'Add your first entry from the form.'}</p></div>
      : visible.map(r=>{
        const value=valueFor(r), invested=Number(r.amount||0)
        const gain=value-invested, gainPct=invested?(gain/invested)*100:0
        const share=total&&r.status!=='sold'?(value/total)*100:0
        return (<div key={r.id} style={{display:'flex',gap:14,padding:compact?'9px 4px':'16px 4px',borderBottom:'1px solid #1e2a47',alignItems:'flex-start'}}>
          <div style={{width:46,height:46,flex:'0 0 46px',borderRadius:14,display:'grid',placeItems:'center',fontSize:20,fontWeight:900,color:colors[r.category]||'#8ea2ff',background:'#141e38',border:'1px solid #223159'}}>{icons[r.category]||'◈'}</div>
          <div style={{flex:1,minWidth:0}}>
            <div style={{display:'flex',gap:8,alignItems:'center',flexWrap:'wrap'}}>
              <b style={{fontSize:16}}>{r.name}</b>
              {r.symbol&&<span style={{fontSize:11,fontWeight:800,background:'#12352a',color:'#3ddc97',padding:'3px 8px',borderRadius:999}}>{r.exchange||'NSE'}</span>}{r.symbol&&<span style={{fontSize:11,fontWeight:800,background:'#1b2a4d',color:'#8ea2ff',padding:'3px 8px',borderRadius:999}}>{r.symbol}</span>}
              {r.status==='sold'&&<span style={{fontSize:11,background:'#26335c',padding:'3px 8px',borderRadius:999}}>SOLD</span>}
              <span style={{fontSize:11,fontWeight:800,padding:'3px 9px',borderRadius:999,background:gain>=0?'#12352a':'#3a1620',color:gain>=0?'#3ddc97':'#ff7a90'}}>{gain>=0?'▲':'▼'} {Math.abs(gainPct).toFixed(2)}%</span>
            </div>
            <div className="muted" style={{fontSize:13,marginTop:4,lineHeight:1.6}}>
              {labels[r.category]||r.category} · {r.invested_on}
              {r.units?` · ${r.category==='mutual_fund'?'Units':r.category==='business'?'Ownership %':'Qty'} ${r.units}`:''}
              {r.price?` · ${r.category==='mutual_fund'?'Buy NAV':'Buy price'} Rs ${r.price}`:''}
              {r.sold_on?` · Sold ${r.sold_on} for ${fmt(Number(r.sold_value||0))}`:''}
            </div>
            {r.last_price
              ? <div style={{fontSize:13,marginTop:2}}><span className="positive">Live {r.category==='mutual_fund'?'NAV':'price'} Rs {r.last_price}</span>
                  <span className="muted"> · updated {r.last_updated_at?new Date(r.last_updated_at).toLocaleString('en-IN'):''}</span></div>
              : (!r.symbol&&!r.scheme_code&&['stocks','ipo','mutual_fund'].includes(r.category)&&r.status!=='sold'
                  &&<div className="muted" style={{fontSize:12,marginTop:2}}>Live price not linked — Link Live dabao</div>)}
            {r.notes&&<div className="muted" style={{fontSize:13}}>{r.notes}</div>}
            {!compact&&share>0&&<div style={{display:'flex',alignItems:'center',gap:10,marginTop:9}}>
              <div className="progress" style={{flex:1}}><div style={{width:Math.min(share,100)+'%'}}/></div>
              <span className="muted" style={{fontSize:12,minWidth:86}}>{share.toFixed(1)}% of portfolio</span>
            </div>}
            {!compact&&<InvestmentActions id={r.id} name={r.name} status={r.status||'active'} category={r.category}/>}
          </div>
          <div style={{textAlign:'right',flex:'0 0 auto'}}>
            <div style={{fontSize:18,fontWeight:900}}>{fmt(value)}</div>
            <div className={gain>=0?'positive':'negative'} style={{fontSize:13,fontWeight:700}}>{gain>=0?'+':''}{fmt(gain)}</div>
            <div className="muted" style={{fontSize:12}}>Invested {fmt(invested)}</div>
          </div>
        </div>)})}
    {showHistoryNote&&<p className="muted">Sold entries stay here for history. Delete removes permanently.</p>}
  </article>)
}
