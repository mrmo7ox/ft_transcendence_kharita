'use client';

import { useState } from 'react';
import ReportModal from './ReportModal';

export default function ReportLink({ label, className }: { label: string; className?: string; }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={className}>
        {label}
      </button>
      {open && <ReportModal onClose={() => setOpen(false)} />}
    </>
  );
}