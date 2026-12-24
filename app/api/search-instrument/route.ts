import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '../../../lib/supabase/server'
export async function GET(req:NextRequest){
  const supabase=createClient()
  const {data:{user}}=await supabase.auth.getUser()
  if(!user) return NextResponse.json({error:'Login required'},{status:401})
  const q=(req.nextUrl.searchParams.get('q')||'').trim()
  const type=req.nextUrl.searchParams.get('type')||'stock'
  if(q.length<2) return NextResponse.json({results:[]})
  try{
    if(type==='mf'){
      const res=await fetch(`https://api.mfapi.in/mf/search?q=${encodeURIComponent(q)}`,{cache:'no-store'})
      if(!res.ok) throw new Error('MFapi HTTP '+res.status)
      const data=await res.json()
      const results=(Array.isArray(data)?data:[]).slice(0,12).map((r:any)=>({
        code:String(r.schemeCode), name:r.schemeName, sub:'Scheme '+r.schemeCode
      }))
      return NextResponse.json({results})
    }
    const res=await fetch(`https://query1.finance.yahoo.com/v1/finance/search?q=${encodeURIComponent(q)}&quotesCount=15&newsCount=0`,{
      headers:{'User-Agent':'Mozilla/5.0'},cache:'no-store'})
    if(!res.ok) throw new Error('Yahoo HTTP '+res.status)
    const data=await res.json()
    const results=(data?.quotes??[])
      .filter((r:any)=>/\.(NS|BO)$/.test(r.symbol||'') && (r.quoteType==='EQUITY'||r.quoteType==='ETF'))
      .slice(0,12)
      .map((r:any)=>({
        code:String(r.symbol).replace(/\.(NS|BO)$/,''),
        name:r.longname||r.shortname||r.symbol,
        sub:`${r.symbol} · ${r.exchDisp||(String(r.symbol).endsWith('.BO')?'BSE':'NSE')}`,
        exchange:String(r.symbol).endsWith('.BO')?'BSE':'NSE'
      }))
    return NextResponse.json({results})
  }catch(e:any){
    return NextResponse.json({results:[],error:e?.message||'Search failed'})
  }
}
