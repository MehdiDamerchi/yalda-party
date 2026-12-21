import { FormEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { MAX_NICKNAME_LENGTH, ROOM_CODE_LENGTH } from '../utils/constants';
import { shortId } from '../utils/format';

export function CreateGatheringPage() {
  const navigate = useNavigate();
  const [nickname, setNickname] = useState('');
  const [code, setCode] = useState(shortId(ROOM_CODE_LENGTH));

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!nickname.trim()) return;
    navigate(`/room/${code}?nick=${encodeURIComponent(nickname.trim())}`);
  }

  return (
    <div className="max-w-lg mx-auto">
      <PageHeader title="ساخت میهمانی" subtitle="یک اتاق بساز و کد را به اشتراک بگذار." emoji="🎉" />
      <form onSubmit={submit} className="card p-6 flex flex-col gap-4">
        <label className="flex flex-col gap-1">
          <span className="font-semibold text-sm">اسمت</span>
          <input className="input" placeholder="مثلاً سارا" value={nickname}
            onChange={(e) => setNickname(e.target.value)} maxLength={MAX_NICKNAME_LENGTH} autoFocus />
        </label>
        <label className="flex flex-col gap-1">
          <span className="font-semibold text-sm">کد اتاق</span>
          <div className="flex gap-2">
            <input className="input font-mono" value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase().slice(0, ROOM_CODE_LENGTH))}
              maxLength={ROOM_CODE_LENGTH} />
            <button type="button" className="btn-ghost px-4"
              onClick={() => setCode(shortId(ROOM_CODE_LENGTH))}>🎲</button>
          </div>
        </label>
        <button type="submit" className="btn-primary mt-2" disabled={!nickname.trim()}>ساخت اتاق</button>
      </form>
    </div>
  );
}
