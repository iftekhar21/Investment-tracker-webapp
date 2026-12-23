import { NextResponse } from 'next/server'
import { createClient } from '../../../lib/supabase/server'
export async function POST(){
  const supabase=createClient()
  const {data:{user}}=await supabase.auth.getUser()
  if(!user) return NextResponse.json({error:'Login required'},{status:401})
  const {data:rows}=await supabase.from('investments').select('*').eq('status','active')
  const {data:settings}=await supabase.from('user_settings').select('*').eq('user_id',user.id).single()
  const list=rows??[]
  const invested=list.reduce((s,r)=>s+Number(r.amount||0),0)
  const value=list.reduce((s,r)=>s+Number(r.current_value||r.amount||0),0)
  const goal=Number(settings?.goal_amount||10000000), monthly=Number(settings?.monthly_target||200000)
  const cats=['mutual_fund','stocks','ipo','business'].map(c=>{
    const v=list.filter(r=>r.category===c).reduce((s,r)=>s+Number(r.current_value||r.amount||0),0)
    return {c,v,pct:value?(v/value)*100:0}
  })
  const summary={invested,value,profit:value-invested,returnPct:invested?((value-invested)/invested)*100:0,goal,monthly,goalPct:(value/goal)*100,categories:cats,holdings:list.map(r=>({name:r.name,category:r.category,amount:r.amount,current:r.current_value}))}

  const key=process.env.GEMINI_API_KEY
  if(key){
    try{
      const prompt=`You are a prudent Indian personal-finance analyst. Analyse this portfolio JSON. Give: 1) Health score /10 2) Allocation review 3) Risks/concentration 4) Goal pace for Rs ${goal} with monthly Rs ${monthly} 5) Next 3 concrete actions this month. No guaranteed returns, no specific buy/sell stock tip. Be concise. JSON: ${JSON.stringify(summary)}`
      const res=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${key}`,{
        method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({contents:[{parts:[{text:prompt}]}]})
      })
      const data=await res.json()
      const text=data?.candidates?.[0]?.content?.parts?.map((p:any)=>p.text).join('') 
      if(text) return NextResponse.json({analysis:text})
    }catch{}
  }
  // Built-in financial rules fallback
  const lines:string[]=[]
  lines.push(`Portfolio health: ${value===0?'No active investments yet. Add your first entry to get analysis.':''}`)
  lines.push(`Current value Rs ${Math.round(value).toLocaleString('en-IN')} | Invested Rs ${Math.round(invested).toLocaleString('en-IN')} | Return ${summary.returnPct.toFixed(2)}%`)
  lines.push(`Goal progress ${summary.goalPct.toFixed(2)}% of Rs ${goal.toLocaleString('en-IN')}. Monthly target Rs ${monthly.toLocaleString('en-IN')}.`)
  cats.forEach(c=>lines.push(`${c.c}: ${c.pct.toFixed(1)}% of portfolio`))
  const mf=cats[0].pct, stocks=cats[1].pct, ipo=cats[2].pct, biz=cats[3].pct
  if(mf<40) lines.push('Suggestion: Mutual fund core is below 40%. For a 4-year goal, keep core SIP as the largest part.')
  if(stocks>40) lines.push('Risk: Direct stocks above 40% increases volatility. Review position sizing and stop-loss discipline.')
  if(ipo>15) lines.push('Risk: IPO allocation above 15% is high. Keep IPO money as opportunity fund, not core.')
  if(biz>30) lines.push('Risk: Business allocation above 30% is illiquid. Keep emergency fund separate.')
  if(value>0 && mf>=40 && stocks<=40) lines.push('Allocation looks balanced for a growth goal. Continue monthly target and review quarterly, not daily.')
  lines.push('Next actions: 1) Complete this month target. 2) Update current values/NAV. 3) Sell or exit weak IPO/business entries and log them in history.')
  lines.push('Note: Educational analysis only, not SEBI-registered advice. Add GEMINI_API_KEY in Vercel for full AI model analysis.')
  return NextResponse.json({analysis:lines.join('\n')})
}
