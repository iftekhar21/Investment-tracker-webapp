"use client"
const fmt=(n:number)=>'Rs '+Math.round(n).toLocaleString('en-IN')
export default function Insights({currentValue,monthly,goal,cats,monthInvested,rows}:{currentValue:number,monthly:number,goal:number,cats:any[],monthInvested:number,rows:any[]}){
  const monthsLeft=48
  const project=(annual:number)=>{const r=annual/12;return currentValue*Math.pow(1+r,monthsLeft)+monthly*((Math.pow(1+r,monthsLeft)-1)/r)}
  const remaining=Math.max(0,monthly-monthInvested)
  const alerts:string[]=[]
  cats.forEach(c=>{if(c.share>50)alerts.push(`${c.cat} is ${c.share.toFixed(0)}% of portfolio — concentration risk.`)})
  if(remaining>0)alerts.push(`This month ${fmt(remaining)} still pending against monthly target.`)
  else alerts.push('Monthly target completed. Good discipline.')
  const target:Record<string,number>={mutual_fund:55,stocks:25,ipo:5,business:15}
  function exportCsv(){
    const head='name,category,invested,current_value,invested_on,status\n'
    const body=rows.map(r=>{const current=r.current_value===null||r.current_value===undefined?r.amount:r.current_value;return[JSON.stringify(r.name),r.category,r.amount,current,r.invested_on,r.status||'active'].join(',')}).join('\n')
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([head+body],{type:'text/csv'}));a.download='wealthtrack-export.csv';a.click()
  }
  return (<div style={{display:'grid',gap:16}}>
    <section className="card"><h2 style={{marginTop:0}}>Goal Projection — 4 Years</h2>
      <p className="muted">Current {fmt(currentValue)} + {fmt(monthly)}/month for {monthsLeft} months. Goal {fmt(goal)}.</p>
      <div className="grid" style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:16}}>
        {[0.08,0.10,0.12].map(r=>(<article className="card" key={r}><div className="muted">At {(r*100).toFixed(0)}% yearly return</div>
          <div style={{fontSize:26,fontWeight:900,margin:'8px 0'}}>{fmt(project(r))}</div>
          <div className={project(r)>=goal?'positive':'negative'}>{project(r)>=goal?'Goal reached':'Short by '+fmt(goal-project(r))}</div></article>))}
      </div></section>
    <div className="grid" style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16,alignItems:'start'}}>
      <section className="card"><h2 style={{marginTop:0}}>Smart Alerts</h2>
        {alerts.map((a,i)=><div key={i} style={{display:'flex',gap:10,padding:'10px 0',borderBottom:'1px solid #1e2a47'}}><span style={{color:'#ffb454'}}>●</span><span>{a}</span></div>)}
        <button className="btn" style={{marginTop:16}} onClick={exportCsv}>⬇ Export All Investments (CSV)</button>
        <p className="muted" style={{fontSize:13}}>Use for CA / tax filing / Excel backup.</p></section>
      <section className="card"><h2 style={{marginTop:0}}>Rebalancing Guide</h2>
        <p className="muted" style={{fontSize:13}}>Suggested target vs your current allocation. Adjust with new money first, avoid unnecessary selling.</p>
        {cats.map(c=>(<div key={c.cat} style={{padding:'10px 0',borderBottom:'1px solid #1e2a47'}}>
          <div style={{display:'flex',justifyContent:'space-between'}}><b style={{textTransform:'capitalize'}}>{c.cat.replace('_',' ')}</b>
          <span>{c.share.toFixed(1)}% → target {target[c.cat]}%</span></div>
          <div className="progress" style={{marginTop:8}}><div style={{width:Math.min(c.share,100)+'%'}}/></div>
          <div className="muted" style={{fontSize:13,marginTop:6}}>{c.share<target[c.cat]?`Add about ${fmt((target[c.cat]/100)*Math.max(currentValue,monthly)-c.value)} here from new money.`:'Above target — pause fresh money here.'}</div>
        </div>))}
      </section>
    </div>
  </div>)
}
