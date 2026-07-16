import { useEffect } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Link } from '../utils/router';
import { useTranslation } from '../utils/i18n';

export default function LegalPageLayout({ title, sectionKeys, translationNamespace }) {
  const { t } = useTranslation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-800 antialiased">
      <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 p-4 py-10 md:p-6 md:py-14">
        <Link
          to="/"
          className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-slate-500 transition-colors hover:text-indigo-600"
        >
          <ArrowLeft className="h-4 w-4" />
          {t('legal.backLink')}
        </Link>

        <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm md:p-10">
          <h1 className="mb-6 text-xl font-semibold text-slate-800 md:text-2xl">{title}</h1>

          <div className="space-y-6">
            {sectionKeys.map((key) => (
              <div key={key}>
                <h2 className="mb-1.5 text-sm font-semibold text-slate-700">
                  {t(`${translationNamespace}.sections.${key}.title`)}
                </h2>
                <p className="text-sm leading-relaxed text-slate-500">
                  {t(`${translationNamespace}.sections.${key}.body`)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
