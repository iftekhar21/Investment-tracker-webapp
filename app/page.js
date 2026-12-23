
'use client';
import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

const MONTHS=[]; { let d=new Date(2026,11,1); for(let i=0;i<48;i++){ MONTHS.push(d.toLocaleString('en-IN',{month:'short',year:'numeric'})); d.setMonth(d.getMonth()+1);} }
const inr=n=>'₹'+Number(n||0).toLocaleString('en-IN');

export default function Page(){
  const [user,setUser]=useState(null); const [loading,setLoading]=useState(true);
  const [months,setMonths]=useState([]); const [funds,setFunds]=useState([]);
  const [stocks,setStocks]=useState([]); const [business,setBusiness]=useState([]);
  const [ipos,setIpos]=useState([]); const [text,setText]=useState(''); const [preview,setPreview]=useState([]);
  const [suggestions,setSuggestions]=useState([]);

  useEffect(()=>{ supabase.auth.getSession().then(({data})=>{setUser(data.session?.user||null); setLoading(false);});
    const {data:listener}=supabase.auth.onAuthStateChange((_e,s)=>setUser(s?.user||null));
    return ()=>listener.subscription.unsubscribe(); },[]);
  useEffect(()=>{ if(user) loadAll(); },[user]);

  async function loadAll(){
    const [m,f,s,b,i]=await Promise.all([
      supabase.from('tracker_months').select('*').order('created_at'),
      supabase.from('tracker_funds').select('*'),
      supabase.from('tracker_stocks').select('*'),
      supabase.from('tracker_business').select('*'),
      supabase.from('tracker_ipo').select('*'),
    ]);
    if(m.data?.length) setMonths(m.data); else {
      const rows=MONTHS.map(label=>({user_id:user.id,month_label:label,planned:200000}));
      const {data}=await supabase.from('tracker_months').insert(rows).select(); if(data) setMonths(data);
    }
    setFunds(f.data||[]); setStocks(s.data||[]); setBusiness(b.data||[]); setIpos(i.data||[]);
  }
  async function login(){ await supabase.auth.signInWithOAuth({provider:'google',options:{redirectTo:window.location.origin}}); }
  async function logout(){ await supabase.auth.signOut(); setUser(null); }

  const mfInvested=funds.reduce((a,x)=>a+ +x.invested,0), mfValue=funds.reduce((a,x)=>a+ +x.current_value,0);
  const stInvested=stocks.reduce((a,x)=>a+ x.qty*x.avg_price,0), stValue=stocks.reduce((a,x)=>a+ x.qty*x.current_price,0);
  const bizInvested=business.reduce((a,x)=>a+ +x.amount,0), bizValue=business.reduce((a,x)=>a+ +x.current_value,0);
  const ipoBlocked=ipos.filter(x=>['Applied','Allotted','Holding'].includes(x.status)).reduce((a,x)=>a+ +x.amount_blocked,0);
  const totalInvested=months.reduce((a,x)=>a+(+x.actual||0),0);
  const totalValue=mfValue+stValue+bizValue;

  function analyse(){
    const s=[];
    if(totalInvested===0) s.push({p:'High',t:'No monthly investment recorded yet',a:'Enter Dec 2026 actual amount (₹2,00,000 planned).'});
    if(ipoBlocked>100000) s.push({p:'Medium',t:'IPO blocked is high: '+inr(ipoBlocked)+' of ₹2,00,000',a:'Avoid new IPO lots until allotment/refund.'});
    if(bizInvested>0 && totalValue>0 && bizInvested/(totalInvested+bizInvested)>0.3) s.push({p:'High',t:'Business investments >30% of total',a:'Check milestones; illiquid risk is high.'});
    if(funds.length===0) s.push({p:'Medium',t:'No mutual funds added',a:'Add Index/Flexi funds — core compounder.'});
    if(stocks.length>8) s.push({p:'Low',t:'More than 8 stocks',a:'Stick to fixed list to avoid over-diversification.'});
    if(!s.length) s.push({p:'Low',t:'On track',a:'Continue ₹2L/month SIP, review on Monday only.'});
    setSuggestions(s);
  }
  function parseText(){
    const out=[];
    text.split(/[,;\n]/).map(x=>x.trim()).filter(Boolean).forEach(line=>{
      const amt=(line.match(/(?:₹|rs\.?)?\s*([\d,.]+)\s*(l|lakh|k)?/i)||[]);
      let amount=amt[1]?parseFloat(amt[1].replace(/,/g,''))*(amt[2]?.toLowerCase().startsWith('l')?100000:amt[2]?.toLowerCase()==='k'?1000:1):null;
      if(/sip|fund|index|flexi/i.test(line)) out.push({type:'fund',name:line,amount});
      else if(/business|stake|chai|shop/i.test(line)) out.push({type:'business',name:line,amount});
      else if(/ipo/i.test(line)) out.push({type:'ipo',name:line,amount});
      else if(/bought|shares|stock/i.test(line)) out.push({type:'stock',name:line,amount});
      else out.push({type:'unknown',name:line,amount});
    }); setPreview(out);
  }
  async function confirmPreview(){
    for(const p of preview){ if(p.type==='unknown'||!p.amount) continue;
      if(p.type==='fund') await supabase.from('tracker_funds').insert({user_id:user.id,name:p.name,category:'Index',sip_amount:p.amount,invested:p.amount,current_value:p.amount});
      if(p.type==='business') await supabase.from('tracker_business').insert({user_id:user.id,business_name:p.name,amount:p.amount,current_value:p.amount,status:'Active'});
      if(p.type==='ipo') await supabase.from('tracker_ipo').insert({user_id:user.id,name:p.name,amount_blocked:p.amount,status:'Applied',lots:1});
      if(p.type==='stock') await supabase.from('tracker_stocks').insert({user_id:user.id,name:p.name,qty:1,avg_price:p.amount,current_price:p.amount});
    } setPreview([]); setText(''); loadAll();
  }
  async function addRow(table,row){ await supabase.from(table).insert({user_id:user.id,...row}); loadAll(); }

  if(loading) return <main style={{padding:24}}>Loading…</main>;
  if(!user) return <main style={{maxWidth:420,margin:'60px auto',padding:24,background:'#fff',borderRadius:20,textAlign:'center'}}>
    <h1>₹2L / Month Investment Tracker</h1><p>4-Year Plan Dec 2026 – Nov 2030<br/>Target ₹1 Cr</p>
    <button onClick={login} style={{padding:'14px 20px',borderRadius:12,background:'#0B6B4A',color:'#fff',border:0,fontSize:16,width:'100%'}}>Continue with Google</button>
    <p style={{fontSize:12,color:'#666'}}>Free secure login. Only you see your data.</p></main>;

  const Card=({title,one,children})=><section style={{background:'#fff',borderRadius:18,padding:18,marginBottom:14}}>
    <h2 style={{margin:'0 0 4px'}}>{title}</h2><p style={{margin:'0 0 12px',color:'#555',fontSize:13}}>{one}</p>{children}</section>;

  return <main style={{maxWidth:1100,margin:'0 auto',padding:16}}>
    <header style={{display:'flex',justifyContent:'space-between',alignItems:'center',flexWrap:'wrap',gap:8}}>
      <div><h1 style={{margin:0}}>Investment Tracker</h1><small>{user.email} • ₹2,00,000/month • 48 months</small></div>
      <button onClick={logout}>Logout</button></header>
    <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(150px,1fr))',gap:10,margin:'14px 0'}}>
      {[['Invested (months)',inr(totalInvested)],['Current Value',inr(totalValue)],['Gain',inr(totalValue-mfInvested-stInvested-bizInvested)],['% to ₹1 Cr',((totalValue/10000000)*100).toFixed(1)+'%']].map(([k,v])=>
        <div key={k} style={{background:'#0B2E24',color:'#fff',borderRadius:16,padding:14}}><small>{k}</small><div style={{fontSize:22,fontWeight:700}}>{v}</div></div>)}
    </div>

    <Card title="AI Suggestions" one="Rule-based suggestions from your tracker data — not SEBI advice, not live market data.">
      <button onClick={analyse}>Analyse my portfolio</button>
      {suggestions.map((s,i)=><p key={i}><b>[{s.p}] {s.t}</b> — {s.a}</p>)}
    </Card>

    <Card title="Paste investments in text" one="Example: SIP 20000 in Nifty index fund, invested 2L in Sharma chai business, Bought HDFC Bank 16500">
      <textarea value={text} onChange={e=>setText(e.target.value)} rows={3} style={{width:'100%'}} placeholder="Type investments here…"/>
      <button onClick={parseText}>Understand &amp; Preview</button>
      {preview.map((p,i)=><p key={i}>{p.type}: {p.name} — {p.amount?inr(p.amount):'amount not found'}</p>)}
      {preview.length>0 && <button onClick={confirmPreview}>Confirm &amp; Save Preview</button>}
    </Card>

    <Card title="Mutual Funds" one="Steady long-term growth via diversified funds — core compounder, don't stop SIP in falls.">
      <p>Invested {inr(mfInvested)} • Value {inr(mfValue)}</p>
      {funds.map(f=><p key={f.id}>{f.name} ({f.category}) — SIP {inr(f.sip_amount)} • {inr(f.current_value)}</p>)}
      <button onClick={()=>{const n=prompt('Fund name'); if(n) addRow('tracker_funds',{name:n,category:'Index',sip_amount:20000,invested:0,current_value:0});}}>Add Fund</button>
    </Card>

    <Card title="Direct Stocks" one="Higher upside, higher swings — only from fixed list, max 25% of monthly money.">
      <p>Invested {inr(stInvested)} • Value {inr(stValue)}</p>
      {stocks.map(s=><p key={s.id}>{s.name} — {s.qty} @ {inr(s.avg_price)} → {inr(s.current_price)}</p>)}
      <button onClick={()=>{const n=prompt('Stock name'); if(n) addRow('tracker_stocks',{name:n,qty:1,avg_price:0,current_price:0});}}>Add Stock</button>
    </Card>

    <Card title="Business Investments (as Investor)" one="Money you put into other people's businesses for a share of profit — higher risk, illiquid, check milestones not daily price.">
      <p>Invested {inr(bizInvested)} • Value {inr(bizValue)}</p>
      {business.map(b=><p key={b.id}>{b.business_name} — {inr(b.amount)} • {b.status}</p>)}
      <button onClick={()=>{const n=prompt('Business name'); if(n) addRow('tracker_business',{business_name:n,amount:0,current_value:0,status:'Active'});}}>Add Business</button>
    </Card>

    <Card title="IPO Opportunity Fund ₹2,00,000" one="Short-term blocked money for IPO applications — stays in bank via ASBA until allotment.">
      <p>Blocked {inr(ipoBlocked)} • Available {inr(200000-ipoBlocked)}</p>
      {ipos.map(i=><p key={i.id}>{i.name} — {i.lots} lots • {inr(i.amount_blocked)} • {i.status}</p>)}
      <button onClick={()=>addRow('tracker_ipo',{name:'Svatantra Microfin',lots:3,shares:408,amount_blocked:44880,status:'Applied'})}>Add Svatantra 3 lots ₹44,880</button>
    </Card>

    <Card title="Monthly Dip Fund ₹20,000/mo" one="Cash parked to buy dips only on 5%+ Nifty / 8%+ portfolio / 12%+ stock falls.">
      <p>Editable in tracker_settings (dip_fund_monthly). Deploy only on triggers.</p>
    </Card>

    <Card title="48-Month Plan" one="₹2L/month × 48 = ₹96L principal. ₹1 Cr realistic within plan at modest growth.">
      <div style={{overflowX:'auto'}}><table border="1" cellPadding="6" style={{borderCollapse:'collapse',minWidth:600}}>
        <thead><tr><th>Month</th><th>Planned</th><th>Actual</th><th>Value</th></tr></thead>
        <tbody>{months.map(m=><tr key={m.id}><td>{m.month_label}</td><td>{inr(m.planned)}</td><td>{m.actual?inr(m.actual):'-'}</td><td>{m.value?inr(m.value):'-'}</td></tr>)}</tbody>
      </table></div>
    </Card>
    <p style={{fontSize:12,color:'#666'}}>Educational tracker, not financial advice. Consult a SEBI-registered advisor.</p>
  </main>;
}
