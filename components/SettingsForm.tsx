"use client"
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '../lib/supabase/client'
import { logActivity } from '../lib/activity'
export default function SettingsForm({monthlyTarget,goalAmount}:{monthlyTarget:number,goalAmount:number}){
  const router=useRouter(); const [mt,setMt]=useState(String(monthlyTarget)); const [goal,setGoal]=useState(String(goalAmount)); const [saving,setSaving]=useState(false)
  async function save(){
    setSaving(true); const supabase=createClient(); const {data:{user}}=await supabase.auth.getUser()
    if(!user){setSaving(false);return alert('Login again')}
    const {error}=await supabase.from('user_settings').upsert({user_id:user.id,monthly_target:Number(mt),goal_amount:Number(goal),updated_at:new Date().toISOString()})
    setSaving(false); if(error) return alert(error.message)
    await logActivity('Updated settings',`Monthly target Rs ${mt}, goal Rs ${goal}`); router.refresh()
  }
  const L={fontSize:13,color:'#93a4c3',display:'grid',gap:7} as React.CSSProperties
  return (<div style={{display:'grid',gap:12}}>
    <label style={L}>Monthly target ₹<input type="number" value={mt} onChange={e=>setMt(e.target.value)}/></label>
    <label style={L}>Goal amount ₹<input type="number" value={goal} onChange={e=>setGoal(e.target.value)}/></label>
    <button className="btn" onClick={save} disabled={saving}>{saving?'Saving...':'Save Settings'}</button>
  </div>)
}
