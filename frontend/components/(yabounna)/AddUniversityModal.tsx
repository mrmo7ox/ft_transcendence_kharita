'use client';

import { useEffect, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { LuCheck, LuPlus, LuTrash, LuX } from 'react-icons/lu';
import Input from '@/components/input';
import Dropdown from '@/components/dropdown';

const API_URL = process.env.NEXT_PUBLIC_YABOUNNA_API_URL ?? 'http://localhost:5003';

const LANGUAGES = [{ code: 'EN' }, { code: 'FR' }, { code: 'AR' }] as const;
type LangCode = (typeof LANGUAGES)[number]['code'];

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_IMAGE_SIZE = 10 * 1024 * 1024;

const ACCENT = 'bg-[#ccee00]';

type City = { id: string; name: string };
type Translation = { name: string; description: string };
type Campus = {
  key: string;
  cityId: string;
  mapsLink: string;
  website: string;
  image: File | null;
};

type Props = { onClose: () => void };

function newCampus(): Campus {
  return { key: crypto.randomUUID(), cityId: '', mapsLink: '', website: '', image: null };
}

function CheckBox({ checked, onToggle, label }: { checked: boolean; onToggle: () => void; label: string }) {
  return (
    <div
      role="checkbox"
      aria-checked={checked}
      tabIndex={0}
      onClick={onToggle}
      onKeyDown={(e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); onToggle(); } }}
      className="flex items-center gap-3 cursor-pointer select-none"
    >
      <div className={`w-5 h-5 border-2 border-(--color-text) flex items-center justify-center transition-colors ${checked ? ACCENT : 'bg-white'}`}>
        {checked && <LuCheck size={14} className="stroke-[3px] text-black" />}
      </div>
      <p className="text-sm font-semibold uppercase">{label}</p>
    </div>
  );
}

export default function AddUniversityModal({ onClose }: Props) {
  const locale = useLocale();
  const t = useTranslations('addUniversity');

  const [activeLang, setActiveLang] = useState<LangCode>('EN');
  const [translations, setTranslations] = useState<Record<LangCode, Translation>>({
    EN: { name: '', description: '' },
    FR: { name: '', description: '' },
    AR: { name: '', description: '' },
  });
  const [abbreviation, setAbbreviation] = useState('');
  const [type, setType] = useState('');
  const [internatAvailable, setInternatAvailable] = useState(false);
  const [bourseAvailable, setBourseAvailable] = useState(false);
  const [campuses, setCampuses] = useState<Campus[]>([newCampus()]);

  const [cities, setCities] = useState<City[]>([]);
  const [citiesError, setCitiesError] = useState(false);

  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    async function fetchCities() {
      try {
        const response = await fetch(`${API_URL}/cities?lang=${locale}`);
        if (!response.ok) throw new Error();
        setCities(await response.json());
        setCitiesError(false);
      } catch {
        setCitiesError(true);
      }
    }
    fetchCities();
  }, [locale]);

  function updateTranslation(field: keyof Translation, value: string) {
    setTranslations((prev) => ({ ...prev, [activeLang]: { ...prev[activeLang], [field]: value } }));
  }

  function updateCampus<K extends keyof Campus>(key: string, field: K, value: Campus[K]) {
    setCampuses((prev) => prev.map((c) => (c.key === key ? { ...c, [field]: value } : c)));
  }

  function validate(): string | null {
    const missing = LANGUAGES.find((l) => !translations[l.code].name.trim());
    if (missing) {
      setActiveLang(missing.code);
      return t('errors.nameRequired', { language: t(`tabs.${missing.code}`) });
    }
    if (!/^[A-Za-z0-9-]{2,20}$/.test(abbreviation.trim())) {
      return t('errors.abbreviationInvalid');
    }
    if (!type) return t('errors.typeRequired');
    if (campuses.some((c) => !c.cityId)) return t('errors.cityRequired');
    const ids = campuses.map((c) => c.cityId);
    if (new Set(ids).size !== ids.length) return t('errors.duplicateCity');
    for (const c of campuses) {
      if (c.image && !ALLOWED_IMAGE_TYPES.includes(c.image.type)) return t('errors.imageType');
      if (c.image && c.image.size > MAX_IMAGE_SIZE) return t('errors.imageSize');
    }
    return null;
  }

  function readError(body: unknown): string {
    const detail = (body as { detail?: unknown })?.detail;
    if (typeof detail === 'string') return detail;
    if (Array.isArray(detail) && detail[0]?.msg) return detail[0].msg;
    return t('errors.generic');
  }

  async function handleSubmit() {
    const validationError = validate();
    if (validationError) {
      setStatus('error');
      setMessage(validationError);
      return;
    }

    setStatus('sending');
    setMessage(null);

    const data = {
      abbreviation: abbreviation.trim(),
      type,
      internatAvailable,
      bourseAvailable,
      translations,
      campuses: campuses.map(({ cityId, mapsLink, website }) => ({ cityId, mapsLink, website })),
    };

    const payload = new FormData();
    payload.append('data', JSON.stringify(data));
    campuses.forEach((campus, i) => {
      if (campus.image) payload.append(`campus_image_${i}`, campus.image);
    });

    try {
      const response = await fetch(`${API_URL}/universities/propose?lang=${locale}`, {
        method: 'POST',
        body: payload,
      });
      const body = await response.json().catch(() => null);

      if (response.ok) {
        setStatus('success');
        setMessage(body?.message ?? t('success'));
        setTimeout(onClose, 2000);
      } else {
        setStatus('error');
        setMessage(readError(body));
      }
    } catch {
      setStatus('error');
      setMessage(t('errors.network'));
    }
  }

  const isSending = status === 'sending';
  const textDir = activeLang === 'AR' ? 'rtl' : 'ltr';

  return (
    <div
      onClick={() => { if (!isSending) onClose(); }}
      className="fixed inset-0 bg-black/40 flex items-center justify-center z-1000 p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white border-2 border-(--color-text) w-full max-w-xl md:max-w-3xl relative max-h-[90vh] flex flex-col shadow-[8px_8px_0_0_rgba(0,0,0,0.15)]"
      >
        <div className="flex items-center justify-between p-4 md:p-6 border-b-2 border-(--color-text) bg-white z-10">
          <h1 className="text-base md:text-xl font-bold uppercase tracking-wide text-(--color-text)">
            {t('title')}
          </h1>
          <button
            onClick={onClose}
            disabled={isSending}
            className="text-(--color-text) hover:bg-gray-100 p-1 border-2 border-transparent hover:border-(--color-text) transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <LuX size={24} className="stroke-[3px]" />
          </button>
        </div>

        <div className="flex items-center justify-around gap-3 p-4 border-b-2 border-(--color-text) bg-white">
          {LANGUAGES.map((lang) => (
            <div
              key={lang.code}
              onClick={() => setActiveLang(lang.code)}
              className={`px-4 py-2 border-2 border-(--color-text) font-semibold cursor-pointer transition-colors hover:shadow-[3px_3px_0_0_rgba(0,0,0,0.15)] ${activeLang === lang.code ? ACCENT : 'bg-white'}`}
            >
              {t(`tabs.${lang.code}`)}
            </div>
          ))}
        </div>

        <form onSubmit={(e) => e.preventDefault()} className="overflow-y-auto p-4 md:p-6 flex flex-col gap-8 custom-scrollbar">
          <div className="flex flex-col gap-5 p-5 border-2 border-(--color-text) bg-gray-50/50">
            <h2 className="font-bold uppercase text-lg border-b-2 border-(--color-text) pb-2 mb-2">{t('generalInfo')}</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <Input
                label={t('name')}
                placeholder={t('namePlaceholder')}
                value={translations[activeLang].name}
                onChange={(e) => updateTranslation('name', e.target.value)}
                inputDir={textDir}
                maxLength={255}
              />
              <Input
                label={t('abbreviation')}
                placeholder={t('abbreviationPlaceholder')}
                value={abbreviation}
                onChange={(e) => setAbbreviation(e.target.value.toUpperCase())}
                maxLength={20}
              />
              <Dropdown
                label={t('type')}
                placeholder={t('typePlaceholder')}
                options={[
                  { label: t('typePublic'), value: 'PUBLIC' },
                  { label: t('typeSemiPublic'), value: 'SEMI_PUBLIC' },
                  { label: t('typePrivate'), value: 'PRIVATE' },
                ]}
                value={type}
                onChange={setType}
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-sm font-bold uppercase tracking-wide text-(--color-text)">
                {t('description')}
              </label>
              <textarea
                dir={textDir}
                rows={3}
                maxLength={2000}
                value={translations[activeLang].description}
                onChange={(e) => updateTranslation('description', e.target.value)}
                placeholder={t('descriptionPlaceholder')}
                className="w-full border-2 border-(--color-text) p-3 text-sm font-semibold bg-(--color-surface) text-(--color-text) focus:outline-none focus:shadow-[2px_2px_0_0_var(--color-text)] transition-all"
              />
            </div>

            <div className="flex flex-col sm:flex-row gap-6 mt-2 pt-4 border-t-2 border-(--color-text)/20">
              <CheckBox checked={internatAvailable} onToggle={() => setInternatAvailable(!internatAvailable)} label={t('dormAvailable')} />
              <CheckBox checked={bourseAvailable} onToggle={() => setBourseAvailable(!bourseAvailable)} label={t('scholarshipAvailable')} />
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <h2 className="font-bold uppercase text-lg">{t('campuses')}</h2>

            {citiesError && <p className="text-sm text-red-700 font-semibold">{t('errors.citiesLoad')}</p>}

            {campuses.map((campus, index) => (
              <div key={campus.key} className="border-2 border-(--color-text) p-5 relative bg-white group mt-3">
                <span className={`absolute -top-3.5 -left-3.5 ${ACCENT} border-2 border-(--color-text) px-3 py-1 text-xs font-bold uppercase shadow-[2px_2px_0_0_rgba(0,0,0,1)]`}>
                  {t('campus', { number: index + 1 })}
                </span>

                {campuses.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setCampuses((prev) => prev.filter((c) => c.key !== campus.key))}
                    className="absolute -top-3.5 -right-3.5 bg-red-900 text-white border-2 border-(--color-text) p-1 transition-colors hover:shadow-[2px_2px_0_0_rgba(0,0,0,1)] z-10 cursor-pointer"
                  >
                    <LuTrash size={16} />
                  </button>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-4">
                  <Dropdown
                    label={t('city')}
                    placeholder={t('selectCity')}
                    options={cities.map((c) => ({ label: c.name, value: c.id }))}
                    value={campus.cityId}
                    onChange={(id) => updateCampus(campus.key, 'cityId', id)}
                    maxVisible={5}
                  />
                  <Input
                    label={t('googleMaps')}
                    placeholder="https://maps.app.goo.gl/..."
                    value={campus.mapsLink}
                    onChange={(e) => updateCampus(campus.key, 'mapsLink', e.target.value)}
                    inputDir="ltr"
                  />
                  <Input
                    label={t('website')}
                    type="url"
                    placeholder="https://"
                    value={campus.website}
                    onChange={(e) => updateCampus(campus.key, 'website', e.target.value)}
                    inputDir="ltr"
                  />

                  <div className="flex flex-col gap-1">
                    <span className="text-sm font-bold uppercase tracking-wide text-(--color-text)">{t('campusImage')}</span>
                    <div className="flex items-center w-full border-2 border-(--color-text) p-1 bg-white text-sm font-semibold">
                      <label
                        htmlFor={`campus-image-${campus.key}`}
                        className="me-4 py-1.5 px-3 border-2 border-(--color-text) bg-gray-100 text-(--color-text) font-bold uppercase text-xs cursor-pointer hover:bg-(--color-text) hover:text-white transition-all"
                      >
                        {t('chooseFile')}
                      </label>
                      <span className="text-gray-500 truncate cursor-default">
                        {campus.image ? campus.image.name : t('noFileChosen')}
                      </span>
                    </div>
                    <input
                      id={`campus-image-${campus.key}`}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={(e) => updateCampus(campus.key, 'image', e.target.files?.[0] ?? null)}
                    />
                  </div>
                </div>
              </div>
            ))}

            {campuses.length < 10 && (
              <button
                type="button"
                onClick={() => setCampuses((prev) => [...prev, newCampus()])}
                className="flex items-center justify-center gap-2 w-full py-3 mt-2 border-2 border-dashed border-(--color-text) font-bold text-sm uppercase tracking-wide hover:bg-gray-50 hover:border-solid transition-all text-(--color-text) cursor-pointer"
              >
                <LuPlus size={18} className="stroke-[3px]" />
                {t('addCampus')}
              </button>
            )}
          </div>
        </form>

        <div className="p-4 md:p-6 border-t-2 border-(--color-text) bg-white flex flex-col gap-3 z-10">
          {message && (
            <p className={`text-sm font-bold ${status === 'success' ? 'text-green-700' : 'text-red-700'}`}>
              {status === 'success' ? '✓ ' : '✗ '}{message}
            </p>
          )}
          <div className="flex justify-end gap-4">
            <button
              onClick={onClose}
              disabled={isSending}
              className="px-6 py-2.5 border-2 border-(--color-text) bg-white font-bold text-sm uppercase tracking-wide hover:bg-gray-100 transition-colors focus:outline-none focus:shadow-[2px_2px_0_0_var(--color-text)] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {t('cancel')}
            </button>
            <button
              onClick={handleSubmit}
              disabled={isSending || status === 'success'}
              className="px-6 py-2.5 border-2 border-(--color-text) bg-(--color-text) text-white font-bold text-sm uppercase tracking-wide hover:opacity-90 transition-opacity focus:outline-none focus:shadow-[2px_2px_0_0_var(--color-text)] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSending ? t('saving') : t('save')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}