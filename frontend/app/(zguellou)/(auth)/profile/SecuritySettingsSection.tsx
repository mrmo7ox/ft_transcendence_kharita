'use client';

import { useState } from 'react';
import ToggleSwitch from '@/components/toggle-switch';
import Input from '@/components/input';

const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]).{8,}$/;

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
  // ── new props for change password ──
  onChangePassword,
}: any) {
  if (isGoogleUser) return null;

  const [showChangePassword, setShowChangePassword] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [changePasswordError, setChangePasswordError] = useState<string | null>(null);
  const [changingPassword, setChangingPassword] = useState(false);

  const resetChangePasswordForm = () => {
    setShowChangePassword(false);
    setCurrentPassword('');
    setNewPassword('');
    setConfirmNewPassword('');
    setChangePasswordError(null);
  };

  const submitChangePassword = async () => {
    setChangePasswordError(null);

    const trimmedNew = newPassword.trim();
    const trimmedConfirm = confirmNewPassword.trim();

    if (!currentPassword) {
      setChangePasswordError(t('profile.changePassword.currentRequired'));
      return;
    }
    if (!PASSWORD_REGEX.test(trimmedNew)) {
      setChangePasswordError(t('validation.passwordInvalid'));
      return;
    }
    if (trimmedNew !== trimmedConfirm) {
      setChangePasswordError(t('validation.passwordsDoNotMatch'));
      return;
    }

    setChangingPassword(true);
    try {
      await onChangePassword(currentPassword, trimmedNew);
      // parent handles success (logout) — nothing else to do here
    } catch (err: any) {
      setChangePasswordError(err.message || t('profile.changePassword.error'));
    } finally {
      setChangingPassword(false);
    }
  };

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

      {/* ── Change Password ── */}
      <div className={`${inputStyle} border-t-0 mt-4`}>
        {!showChangePassword ? (
          <button
            onClick={() => setShowChangePassword(true)}
            className="cursor-pointer border-2 border-(--color-text) px-4 py-2 font-bold hover:bg-(--color-accent-soft)"
          >
            {t('profile.changePassword.title')}
          </button>
        ) : (
          <div className="flex flex-col gap-3">
            <p className="text-sm font-bold uppercase tracking-wide">
              {t('profile.changePassword.title')}
            </p>

            <Input
              type="password"
              placeholder={t('profile.changePassword.currentPlaceholder')}
              value={currentPassword}
              dir="ltr"
              onChange={(e) => {
                setCurrentPassword(e.target.value);
                setChangePasswordError(null);
              }}
              disabled={changingPassword}
              className="w-full"
              containerClassName="w-full"
            />
            <Input
              type="password"
              placeholder={t('profile.changePassword.newPlaceholder')}
              value={newPassword}
              dir="ltr"
              onChange={(e) => {
                setNewPassword(e.target.value);
                setChangePasswordError(null);
              }}
              disabled={changingPassword}
              className="w-full"
              containerClassName="w-full"
            />
            <Input
              type="password"
              placeholder={t('profile.changePassword.confirmPlaceholder')}
              value={confirmNewPassword}
              dir="ltr"
              onChange={(e) => {
                setConfirmNewPassword(e.target.value);
                setChangePasswordError(null);
              }}
              error={changePasswordError}
              disabled={changingPassword}
              className="w-full"
              containerClassName="w-full"
            />

            <div className="flex gap-2 mt-1">
              <button
                onClick={submitChangePassword}
                disabled={changingPassword || !currentPassword || !newPassword || !confirmNewPassword}
                className="cursor-pointer border-2 border-(--color-text) px-4 py-1 font-bold hover:bg-(--color-accent-soft) disabled:opacity-50 disabled:hover:bg-transparent disabled:cursor-not-allowed"
              >
                {changingPassword ? t('profile.changePassword.saving') : t('profile.changePassword.confirm')}
              </button>
              <button
                onClick={resetChangePasswordForm}
                disabled={changingPassword}
                className="cursor-pointer border-2 border-(--color-text) px-4 py-1 font-bold hover:bg-(--color-grey)"
              >
                {t('profile.2fa.cancel')}
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}