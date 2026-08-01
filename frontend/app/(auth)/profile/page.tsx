'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/app/providers/AuthProvider';
import { useTranslations } from 'next-intl';
import Input from '@/components/input';

export default function ProfilePage() {
  const { user, accessToken, isLoading, isInitialized, refreshToken, clearAuth } = useAuth();
  const [fullUser, setFullUser] = useState<any>(null);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [is2FAEnabled, setIs2FAEnabled] = useState(false);
  const [toggling2FA, setToggling2FA] = useState(false);
  const [showPasswordConfirm, setShowPasswordConfirm] = useState(false);
  const [password, setPassword] = useState('');
  const [toggleError, setToggleError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isLocked, setIsLocked] = useState(false);
  const lockTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const router = useRouter();
  const t = useTranslations();

  useEffect(() => {
    if (!isInitialized) return;
    if (!user) {
      router.replace('/login');
      return;
    }

    if (user && !accessToken) {
      refreshToken().catch(() => router.replace('/login'));
    }
  }, [isInitialized, user, accessToken, refreshToken, router]);

  useEffect(() => {
    if (!isInitialized) return;
    if (!user) {
      setLoadingProfile(false);
      return;
    }

    const fetchProfile = async () => {
      const token = accessToken || localStorage.getItem('kharita_access_token');
      if (!token) {
        router.replace('/login');
        return;
      }

      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_AUTH_API_URL}/api/auth/profile`, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });

        if (res.status === 401 || res.status === 403) {
          await clearAuth();
          return;
        }

        if (!res.ok) {
          throw new Error('Failed to fetch profile');
        }

        const data = await res.json();
        setFullUser(data.user);
      } catch (error) {
        console.error('Profile fetch error:', error);
        await clearAuth();
      } finally {
        setLoadingProfile(false);
      }
    };

    fetchProfile();
  }, [isInitialized, user, accessToken, router, clearAuth]);

  useEffect(() => {
    if (fullUser) {
      setIs2FAEnabled(fullUser.is_2fa_enabled || false);
    }
  }, [fullUser]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleToggle2FA = async (enabled: boolean) => {
    if (!accessToken) return;

    setToggleError(null);
    setSuccessMessage(null);
    setToggling2FA(true);

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_AUTH_API_URL}/api/auth/profile/2fa`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${accessToken}`,
          },
          body: JSON.stringify({ password, enabled }),
        }
      );

      const data = await res.json();

      if (!res.ok) {
        if (res.status === 429) {
          const lockedUntil = data.locked_until;
          const lockTime = new Date(lockedUntil);
          const now = new Date();
          const seconds = Math.floor((lockTime.getTime() - now.getTime()) / 1000);

          setToggleError(`${data.error} (${formatTime(seconds)} remaining)`);
          setIsLocked(true);

          if (lockTimeoutRef.current) {
            clearTimeout(lockTimeoutRef.current);
          }

          lockTimeoutRef.current = setTimeout(() => {
            setIsLocked(false);
            setToggleError(null);
            lockTimeoutRef.current = null;
          }, seconds * 1000);

          return;
        }
        throw new Error(data.error || data.message || t('profile.2fa.toggleError'));
      }

      setIs2FAEnabled(enabled);
      setFullUser((prev: any) => ({ ...prev, is_2fa_enabled: enabled }));
      setShowPasswordConfirm(false);
      setPassword('');

      const msg = enabled ? t('profile.2fa.enabled') : t('profile.2fa.disabled');
      setSuccessMessage(msg);
      setTimeout(() => setSuccessMessage(null), 5000);
    } catch (error: any) {
      setToggleError(error.message);
    } finally {
      setToggling2FA(false);
    }
  };

  const closePasswordModal = () => {
    if (lockTimeoutRef.current) {
      clearTimeout(lockTimeoutRef.current);
      lockTimeoutRef.current = null;
    }
    setIsLocked(false);
    setShowPasswordConfirm(false);
    setPassword('');
    setToggleError(null);
  };

  if (!isInitialized || isLoading || loadingProfile) {
    return (
      <div className="flex items-center justify-center min-h-screen dotted-bg">
        <div className="text-xl font-bold">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen dotted-bg">
        <div className="text-xl font-bold">Loading...</div>
      </div>
    );
  } 
  if (!fullUser) return null;

  return (
    <main className="min-h-screen flex items-center justify-center p-6 dotted-bg">
      <div className="w-full max-w-xl bg-(--color-surface) border-2 border-(--color-text) shadow-[4px_4px_0_0_var(--color-text)] p-6">
        <h1 className="text-3xl font-black uppercase mb-6">Profile</h1>

        <div className="mb-4 inline-block border-2 border-(--color-text) px-3 py-1 text-xs font-bold uppercase">
          Role: {user.role}
        </div>

        <div className="space-y-4">
          {Object.entries(fullUser).map(([key, value]) => (
            <div key={key}>
              <p className="text-xs uppercase font-bold text-(--color-muted)">{key}</p>
              <p className="text-lg font-semibold">{String(value)}</p>
            </div>
          ))}

          {/* 2FA Toggle Section */}
          <div className="border-t-2 border-(--color-text) pt-4 mt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-bold uppercase tracking-wide">
                  {t('profile.2fa.title')}
                </p>
                <p className="text-xs text-(--color-muted)">
                  {is2FAEnabled
                    ? t('profile.2fa.enabledDescription')
                    : t('profile.2fa.disabledDescription')}
                </p>
              </div>
              <button
                onClick={() => {
                  if (isLocked) return;
                  setShowPasswordConfirm(true);
                }}
                disabled={toggling2FA || isLocked}
                className={`
                  relative w-14 h-8 rounded-full transition-colors duration-200
                  ${is2FAEnabled ? 'bg-green-600' : 'bg-(--color-muted)'}
                  ${toggling2FA || isLocked ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
                `}
              >
                <span
                  className={`
                    absolute top-1 left-1 w-6 h-6 bg-white rounded-full transition-transform duration-200
                    ${is2FAEnabled ? 'translate-x-6' : ''}
                  `}
                />
              </button>
            </div>

            {successMessage && (
              <div className="mt-3 border-2 border-green-600 bg-green-50 p-2 text-sm font-semibold text-green-700 shadow-[2px_2px_0_0_green]">
                {successMessage}
              </div>
            )}

            {showPasswordConfirm && (
              <div className="mt-4 p-4 border-2 border-(--color-text) bg-(--color-surface)">
                <p className="text-sm font-bold uppercase tracking-wide mb-2">
                  {t('profile.2fa.confirmPassword')}
                </p>

                <Input
                  type="password"
                  placeholder={t('profile.2fa.passwordPlaceholder')}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setToggleError(null);
                  }}
                  error={toggleError}
                  disabled={isLocked || toggling2FA}
                  className="w-full"
                  containerClassName="w-full"
                />

                <div className="flex gap-2 mt-3">
                  <button
                    onClick={() => {
                      if (password && !isLocked) {
                        handleToggle2FA(!is2FAEnabled);
                      }
                    }}
                    disabled={!password || toggling2FA || isLocked}
                    className="border-2 border-(--color-text) px-4 py-1 font-bold hover:bg-(--color-accent-soft) disabled:opacity-50"
                  >
                    {t('profile.2fa.confirm')}
                  </button>
                  <button
                    onClick={closePasswordModal}
                    className="border-2 border-(--color-text) px-4 py-1 font-bold hover:bg-(--color-grey)"
                  >
                    {t('profile.2fa.cancel')}
                  </button>
                </div>

                {isLocked && toggleError && (
                  <div className="mt-2 text-xs text-red-600 font-semibold">
                    {toggleError}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        <button
          onClick={clearAuth}
          className="mt-6 border-2 border-red-600 px-4 py-2 font-bold hover:bg-red-100 transition-colors"
        >
          {t('profile.logout')}
        </button>
      </div>
    </main>
  );
}