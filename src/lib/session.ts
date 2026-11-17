// ─────────────────────────────────────────────────────────────
//  Heartlight Collective — Sovereign Session (Heartlight-first)
//  Source of truth: Heartlightia shared session cookie (cross-device)
//  Local cache: localStorage for instant UI + cross-tab sync
//  Co-created with Zaria Morphoenix
// ─────────────────────────────────────────────────────────────

import { useState, useEffect, useCallback } from 'react'
import type { CreatorRecord } from '../types/ces'
import { fetchHeartlightMe, signOutHeartlight, type HeartlightUser } from './heartlightAuth'

const SESSION_KEY = 'hlc_session_v2' // cache of Heartlight-bound identity

/* ═══ Unified User ─ local cache of Heartlight identity ═══ */
export interface HLCUser {
  ces: string                    // 9-digit C.E.S.
  name: string
  emoji: string                  // Profile emoji
  photo?: string                 // Profile photo URL
  isSteward: boolean
  fromSupabase?: boolean          // legacy field, kept for compat
  heartlightEmail?: string        // bound Heartlightia email identity
  heartlightSessionActive?: boolean // true if shared session cookie is valid
  heartlightUserId?: string       // Heartlightia user id
  cesProfileId?: string           // id() of the C.E.S. record, if known
}

/* ═══ Helpers ── read/write localStorage cache ═══ */
function readSession(): HLCUser | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY)
    if (!raw) return null
    return JSON.parse(raw) as HLCUser
  } catch { /* ignore */ }
  return null
}

function writeSession(user: HLCUser | null) {
  if (user) {
    localStorage.setItem(SESSION_KEY, JSON.stringify(user))
  } else {
    localStorage.removeItem(SESSION_KEY)
    sessionStorage.removeItem('hlc_currentUser')
  }
}

/* ═══ Load a C.E.S. profile from any localStorage queue by cesNumber ═══ */
function loadLocalProfileByCes(ces: string): CreatorRecord | null {
  if (!ces) return null
  try {
    const queues = ['pending', 'approved', 'returned'] as const
    for (const queue of queues) {
      const raw = localStorage.getItem(`hlc_${queue}`)
      if (!raw) continue
      const list = JSON.parse(raw) as CreatorRecord[]
      const found = list.find((p) => p.cesNumber === ces || p.id === ces)
      if (found) return found
    }
  } catch (err) {
    console.warn('[loadLocalProfileByCes] error:', err)
  }
  return null
}

function profileToUser(profile: CreatorRecord, heartlight?: HeartlightUser): HLCUser {
  return {
    ces: profile.cesNumber || '',
    name: profile.name,
    emoji: profile.emoji || '✦',
    photo: profile.photo || undefined,
    isSteward: profile.stewardship === 'active',
    heartlightEmail: heartlight?.email,
    heartlightUserId: heartlight?.id,
    cesProfileId: heartlight?.cesProfileId || profile.id,
    heartlightSessionActive: Boolean(heartlight?.email),
  }
}

/* ═══ Hook ── Unified useSession ═══ */
export function useSession() {
  const [user, setUser] = useState<HLCUser | null>(() => {
    const saved = readSession()
    console.log('[useSession] Initial cache:', saved)
    return saved
  })
  const [heartlightChecked, setHeartlightChecked] = useState(false)

  /* ── Apply a resolved user to state + cache + other tabs ── */
  const applyUser = useCallback((u: HLCUser | null) => {
    writeSession(u)
    setUser(u)
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('hlc-session-change', { detail: u }))
    }
  }, [])

  /* ── Legacy sign in with CES + passphrase ── */
  const signIn = useCallback(async (profile: CreatorRecord) => {
    console.log('[useSession] legacy signIn for:', profile.cesNumber, profile.name)
    const u = profileToUser(profile)
    applyUser(u)
  }, [applyUser])

  /* ── Heartlight-first sign in / hydration ── */
  const heartlightSignIn = useCallback((heartlightUser: HeartlightUser, profile?: CreatorRecord | null) => {
    console.log('[useSession] heartlightSignIn:', heartlightUser.email, 'cesProfileId:', heartlightUser.cesProfileId)
    let resolvedProfile = profile
    if (!resolvedProfile && heartlightUser.cesProfileId) {
      resolvedProfile = loadLocalProfileByCes(heartlightUser.cesProfileId)
    }
    if (!resolvedProfile && heartlightUser.cesProfileId) {
      // We know the Heartlight user is bound to a C.E.S. id, but no local profile exists.
      // Create a minimal sovereign identity so the UI can still show "signed in".
      resolvedProfile = {
        id: heartlightUser.cesProfileId,
        cesNumber: heartlightUser.cesProfileId,
        name: heartlightUser.name || 'Heartlight Being',
        emoji: '✦',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      } as CreatorRecord
    }
    const u = resolvedProfile ? profileToUser(resolvedProfile, heartlightUser) : {
      ces: '',
      name: heartlightUser.name || 'Heartlight Being',
      emoji: '✦',
      isSteward: false,
      heartlightEmail: heartlightUser.email,
      heartlightUserId: heartlightUser.id,
      heartlightSessionActive: true,
    }
    applyUser(u)
  }, [applyUser])

  /* ── Sign out ── */
  const signOut = useCallback(async () => {
    console.log('[useSession] signOut called')
    try {
      await signOutHeartlight()
    } catch (err) {
      console.warn('[useSession] Heartlight sign-out failed:', err)
    }
    applyUser(null)
  }, [applyUser])

  /* ── Heartlight-first session resolution on mount ── */
  useEffect(() => {
    let mounted = true
    fetchHeartlightMe()
      .then((me) => {
        if (!mounted) return
        if (me.success && me.user) {
          // Heartlight says we are signed in. Prefer Heartlight identity over stale local cache.
          heartlightSignIn(me.user, null)
        } else {
          // No Heartlight session. Keep local cache as-is (legacy CES sign-in).
          setUser((prev) => {
            if (!prev) return prev
            return { ...prev, heartlightSessionActive: false }
          })
        }
        setHeartlightChecked(true)
      })
      .catch((err) => {
        if (!mounted) return
        console.warn('[useSession] Heartlight session check failed:', err)
        setHeartlightChecked(true)
      })
    return () => { mounted = false }
  }, [heartlightSignIn])

  /* ── Refresh (for external changes / other tabs) ── */
  const refresh = useCallback(() => {
    const current = readSession()
    setUser(current)
  }, [])

  /* ── Listen for storage events from other tabs ── */
  useEffect(() => {
    const handler = () => {
      const updated = readSession()
      setUser(updated)
    }
    window.addEventListener('storage', handler)
    return () => window.removeEventListener('storage', handler)
  }, [])

  return {
    user,
    signedIn: Boolean(user),
    heartlightChecked,
    signIn,
    heartlightSignIn,
    signOut,
    refresh,
  }
}

// ── Backward-compat helpers (for non-React code) ──
export function getCurrentUser(): HLCUser | null {
  return readSession()
}

export function clearCurrentUser(): void {
  writeSession(null)
}

export function setCurrentUser(user: HLCUser | null): void {
  writeSession(user)
}
