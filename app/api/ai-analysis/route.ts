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
  const valueFor=(r:any)=>r.current_value===null||r.current_value===undefined?Number(r.amount||0):Number(r.current_value)
  const value=list.reduce((s,r)=>s+valueFor(r),0)
  const goal=Number(settings?.goal_amount||10000000), monthly=Number(settings?.monthly_target||200000)
  const cats=['mutual_fund','stocks','ipo','business'].map(c=>{
    const v=list.filter(r=>r.category===c).reduce((s,r)=>s+valueFor(r),0)
    return {c,v,pct:value?(v/value)*100:0}
  })
  const summary={invested,value,profit:value-invested,returnPct:invested?((value-invested)/invested)*100:0,goal,monthly,goalPct:(value/goal)*100,categories:cats,holdings:list.map(r=>({name:r.name,category:r.category,amount:r.amount,current:r.current_value}))}
  const key=(process.env.GEMINI_API_KEY||'').trim()
  let debug='GEMINI_API_KEY not found in server environment. Add it in Vercel and redeploy.'
  if(key){
    const prompt=`You are a prudent Indian personal-finance analyst. Analyse this portfolio JSON and reply in EXACTLY this markdown format, no intro, no extra sections, no table:
## Portfolio Health
- **Score:** X/10
- **Verdict:** one short line
## Key Numbers
- **Current value:** Rs amount
- **Invested:** Rs amount
- **Profit/Loss:** Rs amount (X%)
- **Goal progress:** X% of Rs goal
## Allocation Review
- **Mutual Funds:** X% - one short comment
- **Stocks:** X% - one short comment
- **IPO:** X% - one short comment
- **Business:** X% - one short comment
## Risks to Watch
- risk one, short
- risk two, short
## Goal Pace
- one or two short bullets on whether monthly target keeps goal on track
## Next 3 Actions This Month
1. action one
2. action two
3. action three
Rules: Indian number format with commas, Rs not rupee symbol, each bullet max 20 words, no guaranteed returns, no specific buy/sell stock tip. JSON: ${JSON.stringify(summary)}`
    for(const model of ['gemini-3.8-flash','gemini-3.5-flash-lite','gemini-3.6-flash']){
      try{
        const res=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,{
          method:'POST',
          headers:{'Content-Type':'application/json','x-goog-api-key':key},
          body:JSON.stringify({contents:[{parts:[{text:prompt}]}]})
        })
        const data=await res.json()
        const text=data?.candidates?.[0]?.content?.parts?.map((p:any)=>p.text).join('')
        if(res.ok && text) return NextResponse.json({analysis:text,source:model})
        debug=`Gemini ${model} failed: HTTP ${res.status} ${data?.error?.status||''} ${data?.error?.message||JSON.stringify(data).slice(0,300)}`
        if(res.status===401||res.status===403) break
      }catch(e:any){ debug=`Gemini network error: ${e?.message||e}` }
    }
  }
  const inr=(n:number)=>'Rs '+Math.round(n).toLocaleString('en-IN')
  const label:Record<string,string>={mutual_fund:'Mutual Funds',stocks:'Stocks',ipo:'IPO',business:'Business'}
  const lines:string[]=[]
  lines.push('## Key Numbers')
  lines.push(`- **Current value:** ${inr(value)}`)
  lines.push(`- **Invested:** ${inr(invested)}`)
  lines.push(`- **Profit/Loss:** ${inr(value-invested)} (${summary.returnPct.toFixed(2)}%)`)
  lines.push(`- **Goal progress:** ${summary.goalPct.toFixed(2)}% of ${inr(goal)}`)
  lines.push('## Allocation Review')
  cats.forEach(c=>lines.push(`- **${label[c.c]}:** ${c.pct.toFixed(1)}% (${inr(c.v)})`))
  lines.push('## Risks to Watch')
  if(cats[0].pct<40) lines.push('- Mutual fund core is below 40%. Keep core SIP as largest part.')
  if(cats[1].pct>40) lines.push('- Direct stocks above 40% increases volatility.')
  if(cats[2].pct>15) lines.push('- IPO allocation above 15% is high.')
  if(cats[3].pct>30) lines.push('- Business allocation above 30% is illiquid.')
  if(lines[lines.length-1]==='## Risks to Watch') lines.push('- No major concentration risk detected.')
  lines.push('## Goal Pace')
  lines.push(`- Monthly target is ${inr(monthly)}. Continue it without pause.`)
  lines.push('## Next 3 Actions This Month')
  lines.push('1. Complete this month target.')
  lines.push('2. Update NAV and current values.')
  lines.push('3. Review weak IPO/business entries.')
  lines.push(`DEBUG: ${debug}`)
  lines.push('Note: Educational analysis only, not SEBI-registered advice.')
  return NextResponse.json({analysis:lines.join('\n'),source:'fallback'})
}
