import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <div className="text-center py-20">
      <div className="text-6xl mb-4">🍉</div>
      <h1 className="text-2xl font-bold mb-2">صفحه پیدا نشد</h1>
      <Link to="/" className="btn-primary mt-4 inline-flex">بازگشت به خانه</Link>
    </div>
  );
}
