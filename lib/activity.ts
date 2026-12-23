import { createClient } from './supabase/client'
export async function logActivity(action:string, details:string){
  const supabase=createClient()
  const {data:{user}}=await supabase.auth.getUser()
  if(user) await supabase.from('activity_log').insert({user_id:user.id,action,details})
}
