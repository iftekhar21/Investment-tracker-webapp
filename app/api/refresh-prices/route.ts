import { NextResponse } from 'next/server'
import { createClient } from '../../../lib/supabase/server'

async function stockPrice(symbol:string, exchange?:string){
  const clean=symbol.trim().toUpperCase().replace(/\.(NS|BO)$/,'')
  const suffix=exchange==='BSE'?'.BO':'.NS'
  const url=`https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(clean+suffix)}?range=1d&interval=1d`
  const res=await fetch(url,{headers:{'User-Agent':'Mozilla/5.0'},cache:'no-store'})
  if(!res.ok) throw new Error(`Yahoo HTTP ${res.status}`)
  const data=await res.json()
  const price=data?.chart?.result?.[0]?.meta?.regularMarketPrice
  if(!price) throw new Error('Price not found for '+clean+suffix)
  return Number(price)
}
async function mfNav(code:string){
  const res=await fetch(`https://api.mfapi.in/mf/${encodeURIComponent(code.trim())}/latest`,{cache:'no-store'})
  if(!res.ok) throw new Error(`MFapi HTTP ${res.status}`)
  const data=await res.json()
  const nav=data?.data?.[0]?.nav
  if(!nav) throw new Error('NAV not found for scheme '+code)
  return Number(nav)
}

export async function POST(){
  const supabase=createClient()
  const {data:{user}}=await supabase.auth.getUser()
  if(!user) return NextResponse.json({error:'Login required'},{status:401})
  const {data:rows}=await supabase.from('investments').select('*').eq('status','active')
  const list=(rows??[]).filter(r=>['stocks','ipo','mutual_fund'].includes(r.category))
  let updated=0; const skipped:string[]=[]; const errors:string[]=[]
  for(const r of list){
    try{
      let price:number|null=null
      if(r.category==='mutual_fund'){
        if(!r.scheme_code){ skipped.push(`${r.name}: scheme code not linked`); continue }
        price=await mfNav(r.scheme_code)
      }else{
        if(!r.symbol){ skipped.push(`${r.name}: symbol not linked`); continue }
        price=await stockPrice(r.symbol, r.exchange || r.extra?.exchange)
      }
      const units=Number(r.units||0)
      const patch:any={last_price:price,last_updated_at:new Date().toISOString()}
      if(units>0) patch.current_value=Math.round(units*price*100)/100
      const {error}=await supabase.from('investments').update(patch).eq('id',r.id)
      if(error) throw new Error(error.message)
      updated++
    }catch(e:any){ errors.push(`${r.name}: ${e?.message||e}`) }
  }
  // Watchlist CMP also refresh
  const {data:watch}=await supabase.from('stock_watchlist').select('*')
  let watchUpdated=0
  for(const w of watch??[]){
    try{
      const price=await stockPrice(w.symbol, w.exchange || w.extra?.exchange)
      await supabase.from('stock_watchlist').update({cmp:price}).eq('id',w.id)
      watchUpdated++
    }catch(e:any){ errors.push(`Watchlist ${w.symbol}: ${e?.message||e}`) }
  }
  await supabase.from('activity_log').insert({user_id:user.id,action:'Live prices refreshed',details:`${updated} holdings, ${watchUpdated} watchlist updated`})
  return NextResponse.json({updated,watchUpdated,skipped,errors,at:new Date().toISOString()})
}
