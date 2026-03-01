'use server'

import { createSupabaseServer } from '@/lib/supabaseServer'
import { revalidatePath } from 'next/cache'

export async function approveMedia(mediaId: string, challengeId: string) {
    const supabase = await createSupabaseServer()

    // 1. Update challenge_media status
    const { error: err1 } = await supabase
        .from('challenge_media')
        .update({ status: 'approved' })
        .eq('id', mediaId)

    if (err1) throw err1

    revalidatePath('/admin/moderation')
    revalidatePath(`/challenges/${challengeId}`)
    return { success: true }
}

export async function rejectMedia(mediaId: string, challengeId: string) {
    const supabase = await createSupabaseServer()

    // 1. Update challenge_media status
    const { error: err1 } = await supabase
        .from('challenge_media')
        .update({ status: 'rejected' })
        .eq('id', mediaId)

    if (err1) throw err1

    // 2. Remove media_url from challenges table to hide it from public
    // This is because we enable "immediate visibility" for the user, 
    // but if the moderator rejects it, we must pull it down.
    await supabase
        .from('challenges')
        .update({ media_url: null })
        .eq('id', challengeId)

    revalidatePath('/admin/moderation')
    revalidatePath(`/challenges/${challengeId}`)
    return { success: true }
}

export async function banUser(userId: string) {
    const supabase = await createSupabaseServer()

    const { error } = await supabase
        .from('profiles')
        .update({ is_banned: true })
        .eq('id', userId)

    if (error) throw error

    revalidatePath('/admin/moderation')
    return { success: true }
}

export async function getAdminStats() {
    const supabase = await createSupabaseServer()

    const { data: usersCount } = await supabase.from('profiles').select('*', { count: 'exact', head: true })
    const { data: challengesCount } = await supabase.from('challenges')
        .select('*', { count: 'exact', head: true })
        .gt('created_at', new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString())
    const { data: clansCount } = await supabase.from('clans').select('*', { count: 'exact', head: true })

    return {
        totalUsers: usersCount || 0,
        challengesThisWeek: challengesCount || 0,
        totalClans: clansCount || 0
    }
}

export async function getAllProfiles() {
    const supabase = await createSupabaseServer()
    const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false })

    if (error) throw error
    return data
}

export async function toggleVip(userId: string, currentStatus: boolean) {
    const supabase = await createSupabaseServer()
    const { error } = await supabase
        .from('profiles')
        .update({ is_premium: !currentStatus })
        .eq('id', userId)

    if (error) throw error
    revalidatePath('/admin/users')
    return { success: true }
}

// Función de utilidad para arreglar retos viejos que no tienen video visible
export async function reSyncChallengeMedia(challengeId: string) {
    const supabase = await createSupabaseServer()
    const { data: media } = await supabase
        .from('challenge_media')
        .select('media_url')
        .eq('challenge_id', challengeId)
        .eq('status', 'approved')
        .maybeSingle()

    if (media?.media_url) {
        await supabase.from('challenges').update({ media_url: media.media_url }).eq('id', challengeId)
    }
    return { success: true }
}

export async function deleteChallenge(challengeId: string) {
    const supabase = await createSupabaseServer()

    // 1. Delete media references
    await supabase.from('challenge_media').delete().eq('challenge_id', challengeId)

    // 2. Delete scores
    await supabase.from('challenge_scores').delete().eq('challenge_id', challengeId)

    // 3. Delete comments if any (checking schema later if needed, but safe to try)
    await supabase.from('challenge_comments').delete().eq('challenge_id', challengeId)

    // 4. Delete the challenge itself
    const { error } = await supabase.from('challenges').delete().eq('id', challengeId)

    if (error) throw error

    revalidatePath('/map')
    revalidatePath('/challenges')
    revalidatePath('/dashboard')
    return { success: true }
}

export async function updateChallenge(challengeId: string, updates: any) {
    const supabase = await createSupabaseServer()
    const { error } = await supabase
        .from('challenges')
        .update(updates)
        .eq('id', challengeId)

    if (error) throw error

    revalidatePath(`/challenges/${challengeId}`)
    revalidatePath('/map')
    return { success: true }
}
