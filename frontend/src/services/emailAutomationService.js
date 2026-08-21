import { supabase } from './supabaseClient'

export async function getUserEmailAutomations(userId) {
  return supabase
    .from('email_automations')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', {
      ascending: false,
    })
}

export async function createEmailAutomation(
  automation
) {
  return supabase
    .from('email_automations')
    .insert(automation)
    .select()
    .single()
}

export async function updateEmailAutomation(
  automationId,
  userId,
  updates
) {
  return supabase
    .from('email_automations')
    .update(updates)
    .eq('id', automationId)
    .eq('user_id', userId)
    .select()
    .single()
}

export async function deleteEmailAutomation(
  automationId,
  userId
) {
  return supabase
    .from('email_automations')
    .delete()
    .eq('id', automationId)
    .eq('user_id', userId)
}