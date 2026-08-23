import supabase from '../services/supabaseClient'

export async function getUserPrompts(userId) {
  if (!userId) return { data: null, error: new Error('Missing user id') }

  return supabase
    .from('prompts')
    .select('system_prompt, notify_prompt, about_me')
    .eq('user_id', userId)
    .maybeSingle()
}

export async function upsertUserPrompts(userId, values) {
  if (!userId) return { data: null, error: new Error('Missing user id') }

  return supabase
    .from('prompts')
    .upsert(
      {
        user_id: userId,
        system_prompt: values.system_prompt ?? null,
        notify_prompt: values.notify_prompt ?? null,
        about_me: values.about_me ?? null,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id' }
    )
    .select()
    .maybeSingle()
}
