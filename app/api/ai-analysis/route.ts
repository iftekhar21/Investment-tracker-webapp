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
  const key=(process.env.GEMINI_API_KEY||'').trim()
  let debug='GEMINI_API_KEY not found in server environment. Add it in Vercel and redeploy.'
  if(key){
    const prompt=`You are a prudent Indian personal-finance analyst. Analyse this portfolio JSON. Give: 1) Health score /10 2) Allocation review 3) Risks/concentration 4) Goal pace 5) Next 3 concrete actions this month. No guaranteed returns, no specific buy/sell stock tip. Be concise. JSON: ${JSON.stringify(summary)}`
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
  const lines:string[]=[]
  lines.push(`Current value Rs ${Math.round(value).toLocaleString('en-IN')} | Invested Rs ${Math.round(invested).toLocaleString('en-IN')} | Return ${summary.returnPct.toFixed(2)}%`)
  lines.push(`Goal progress ${summary.goalPct.toFixed(2)}% of Rs ${goal.toLocaleString('en-IN')}. Monthly target Rs ${monthly.toLocaleString('en-IN')}.`)
  cats.forEach(c=>lines.push(`${c.c}: ${c.pct.toFixed(1)}% of portfolio`))
  if(cats[0].pct<40) lines.push('Suggestion: Mutual fund core is below 40%. Keep core SIP as largest part.')
  if(cats[1].pct>40) lines.push('Risk: Direct stocks above 40% increases volatility.')
  if(cats[2].pct>15) lines.push('Risk: IPO allocation above 15% is high.')
  lines.push('Next actions: 1) Complete monthly target. 2) Update NAV/current values. 3) Review weak entries.')
  lines.push(`DEBUG: ${debug}`)
  lines.push('Note: Educational analysis only, not SEBI-registered advice.')
  return NextResponse.json({analysis:lines.join('\n'),source:'fallback'})
}
