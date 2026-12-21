import { FormEvent, useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { MAX_NICKNAME_LENGTH, ROOM_CODE_LENGTH } from '../utils/constants';

export function JoinGatheringPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [code, setCode] = useState(params.get('room') || '');
  const [nickname, setNickname] = useState('');

  useEffect(() => { const r = params.get('room'); if (r) setCode(r.toUpperCase()); }, [params]);

  function submit(e: FormEvent) {
    e.preventDefault();
    const c = code.trim().toUpperCase();
    const n = nickname.trim();
    if (!c || !n) return;
    navigate(`/room/${c}?nick=${encodeURIComponent(n)}`);
  }

  return (
    <div className="max-w-lg mx-auto">
      <PageHeader title="عضویت در میهمانی" subtitle="کد اتاق را وارد کن." emoji="🔗" />
      <form onSubmit={submit} className="card p-6 flex flex-col gap-4">
        <label className="flex flex-col gap-1">
          <span className="font-semibold text-sm">کد اتاق</span>
          <input className="input font-mono" placeholder="مثلاً A7K2Q9" value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            maxLength={ROOM_CODE_LENGTH} autoFocus />
        </label>
        <label className="flex flex-col gap-1">
          <span className="font-semibold text-sm">اسمت</span>
          <input className="input" placeholder="مثلاً علی" value={nickname}
            onChange={(e) => setNickname(e.target.value)} maxLength={MAX_NICKNAME_LENGTH} />
        </label>
        <button className="btn-primary mt-2" disabled={!code.trim() || !nickname.trim()}>ورود</button>
      </form>
    </div>
  );
}
