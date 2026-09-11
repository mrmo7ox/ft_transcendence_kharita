'use client';

import ToggleSwitch from '@/components/toggle-switch';
import Input from '@/components/input';

export default function SecuritySettingsSection({
  fullUser,
  is2FAEnabled,
  isAdmin,
  isGoogleUser,
  isLocked,
  toggling2FA,
  showPasswordConfirm,
  password,
  setPassword,
  toggleError,
  successMessage,
  lockRemainingSeconds,
  onToggle2FA,
  onClosePasswordModal,
  isMdOrLarger,
  truncateName,
  labelStyle,
  inputStyle,
  sharedStyles,
  t,
onShowPasswordConfirm,
  onClearToggleError,
}: any) {
  if (isGoogleUser) return null;

  return (
    <section className={`${sharedStyles} flex-1 m-0!`}>
      <h2 className="text-xl font-bold uppercase tracking-wide border-b-2 border-(--color-text) pb-2 mb-4">
        {t('profile.securitySettings')}
      </h2>

      <div className={`flex flex-col gap-4 ${inputStyle}`}>
        <ToggleSwitch
          label={isMdOrLarger ? truncateName(t('profile.2fa.title'), 30) : truncateName(t('profile.2fa.title'))}
          checked={is2FAEnabled}
          onChange={() => {
            if (isLocked || isAdmin) return;
            onShowPasswordConfirm();
          }}
          disabled={toggling2FA || isLocked || isAdmin}
          statusLabel={t('profile.2fa.status')}
          statusEnabled={t('profile.2fa.enabledStatus')}
          statusDisabled={t('profile.2fa.disabledStatus')}
          title={t('profile.2fa.title')}
        />

        {isAdmin && (
          <p className="text-xs text-amber-600 font-semibold mt-1">
            {t('profile.2fa.adminRequired')}
          </p>
        )}

        {successMessage && (
          <div className="border-2 border-green-600 bg-green-50 p-2 text-sm font-semibold text-green-700 shadow-[2px_2px_0_0_green]">
            {successMessage}
          </div>
        )}
      </div>

      {showPasswordConfirm && (
        <div className={`${inputStyle} border-t-0`}>
          <p className="text-sm font-bold uppercase tracking-wide mb-2">
            {t('profile.2fa.confirmPassword')}
          </p>
          <Input
            type="password"
            placeholder={t('profile.2fa.passwordPlaceholder')}
            value={password}
            dir="ltr"
            onChange={(e) => {
              setPassword(e.target.value);
                onClearToggleError();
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
                  onToggle2FA(!is2FAEnabled);
                }
              }}
              disabled={!password || toggling2FA || isLocked}
              className="cursor-pointer border-2 border-(--color-text) px-4 py-1 font-bold hover:bg-(--color-accent-soft) disabled:opacity-50 disabled:hover:bg-transparent disabled:cursor-not-allowed"
            >
              {t('profile.2fa.confirm')}
            </button>
            <button
              onClick={onClosePasswordModal}
              className="cursor-pointer border-2 border-(--color-text) px-4 py-1 font-bold hover:bg-(--color-grey)"
            >
              {t('profile.2fa.cancel')}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}