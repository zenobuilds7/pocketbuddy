import { createClient, type RealtimeChannel, type Session, type SupabaseClient } from '@supabase/supabase-js';
import type { AppState } from '../types';
import type { EncryptedEnvelope } from './crypto';

export interface CloudUser {
  id: string;
  email: string;
  name?: string;
}

export interface CloudVaultRow {
  user_id: string;
  budget_state: Partial<AppState> | null;
  encrypted_vault: EncryptedEnvelope | null;
  client_updated_at: number;
  updated_at?: string;
}

export type SyncStatus = 'local' | 'connecting' | 'synced' | 'syncing' | 'offline' | 'error';

const rawUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() || '';
const rawKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() || '';

export const isCloudConfigured =
  Boolean(rawUrl && rawKey) &&
  !rawUrl.includes('YOUR-PROJECT-ID') &&
  !rawKey.includes('YOUR-SUPABASE-ANON');

export const supabase: SupabaseClient | null = isCloudConfigured
  ? createClient(rawUrl, rawKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;

export function extractCloudUser(session: Session | null): CloudUser | null {
  if (!session?.user) return null;
  const meta = session.user.user_metadata as Record<string, unknown> | undefined;
  return {
    id: session.user.id,
    email: session.user.email || '',
    name: typeof meta?.full_name === 'string' ? meta.full_name : undefined,
  };
}

export async function getCloudSession(): Promise<CloudUser | null> {
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  return extractCloudUser(data.session);
}

export function onCloudAuthChange(cb: (user: CloudUser | null) => void): () => void {
  if (!supabase) return () => {};
  const { data } = supabase.auth.onAuthStateChange((_event, session) => {
    cb(extractCloudUser(session));
  });
  return () => data.subscription.unsubscribe();
}

export async function cloudSignUp(
  email: string,
  password: string,
  name: string,
): Promise<{ user: CloudUser | null; needsEmailConfirm: boolean; error?: string }> {
  if (!supabase) return { user: null, needsEmailConfirm: false, error: 'Cloud sync is not configured yet.' };
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: name },
    },
  });
  if (error) return { user: null, needsEmailConfirm: false, error: error.message };
  const user = extractCloudUser(data.session);
  const needsEmailConfirm = !data.session && Boolean(data.user);
  return { user, needsEmailConfirm };
}

export async function cloudSignIn(
  email: string,
  password: string,
): Promise<{ user: CloudUser | null; error?: string }> {
  if (!supabase) return { user: null, error: 'Cloud sync is not configured yet.' };
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { user: null, error: error.message };
  return { user: extractCloudUser(data.session) };
}

export async function cloudSendPasswordReset(email: string): Promise<{ ok: boolean; error?: string }> {
  if (!supabase) return { ok: false, error: 'Cloud sync is not configured yet.' };
  const redirectTo = typeof window !== 'undefined' ? window.location.origin : undefined;
  const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo });
  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

export async function cloudSignOut(): Promise<void> {
  if (!supabase) return;
  await supabase.auth.signOut();
}

export async function fetchCloudSnapshot(userId: string): Promise<CloudVaultRow | null> {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('pocketbuddy_vaults')
    .select('user_id, budget_state, encrypted_vault, client_updated_at, updated_at')
    .eq('user_id', userId)
    .maybeSingle();
  if (error || !data) return null;
  return data as CloudVaultRow;
}

export async function pushCloudSnapshot(
  userId: string,
  sanitizedState: AppState,
  encryptedVault: EncryptedEnvelope | null,
  clientUpdatedAt: number,
): Promise<{ ok: boolean; error?: string }> {
  if (!supabase) return { ok: false, error: 'Not configured' };
  const { error } = await supabase.from('pocketbuddy_vaults').upsert(
    {
      user_id: userId,
      budget_state: sanitizedState,
      encrypted_vault: encryptedVault,
      client_updated_at: clientUpdatedAt,
    },
    { onConflict: 'user_id' },
  );
  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

export function subscribeCloudSnapshot(
  userId: string,
  onRemoteUpdate: (row: CloudVaultRow) => void,
): () => void {
  if (!supabase) return () => {};
  const channel: RealtimeChannel = supabase
    .channel(`pb-vault-${userId}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'pocketbuddy_vaults',
        filter: `user_id=eq.${userId}`,
      },
      (payload) => {
        const next = payload.new as CloudVaultRow | undefined;
        if (next && next.user_id === userId) {
          onRemoteUpdate(next);
        }
      },
    )
    .subscribe();

  return () => {
    void supabase.removeChannel(channel);
  };
}
