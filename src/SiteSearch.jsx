// SiteSearch.jsx
import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useLang } from './i18n';
import { findPages } from './searchPages';

export default function SiteSearch() {
  const { t } = useLang();
  const [params] = useSearchParams();
  const q = params.get('q') || '';
  const results = findPages(q, t);

  return (
    <div className="max-w-3xl mx-auto px-8 py-10 max-[400px]:px-3">
      <h1 className="text-2xl font-bold mb-6">
        {t('Որոնում')}: «{q}»
      </h1>

      {results.length === 0 ? (
        <p className="text-gray-600">{t('Ոչինչ չի գտնվել')}</p>
      ) : (
        <ul className="divide-y divide-gray-200 border border-gray-200 rounded">
          {results.map((p) => (
            <li key={p.path + p.title}>
              <Link
                to={p.path}
                className="block px-4 py-3 hover:bg-purple-50 hover:text-purple-700 transition"
              >
                <div className="font-semibold">{t(p.title)}</div>
                <div className="text-xs text-gray-500">{p.path}</div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}