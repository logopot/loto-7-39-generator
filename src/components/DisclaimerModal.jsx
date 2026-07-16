import { useEffect } from "react";
import { X } from "lucide-react";
import { useTranslation } from "../utils/i18n";

const SECTION_KEYS = ["intro", "independence", "accuracy", "responsiblePlay"];

export default function DisclaimerModal({ isOpen, onClose }) {
  const { t } = useTranslation();

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-white/80 p-4 backdrop-blur-md transition-opacity duration-300"
      role="dialog"
      aria-modal="true"
      aria-labelledby="disclaimer-title"
      onClick={onClose}
    >
      <div
        className="max-h-[85vh] w-full max-w-2xl space-y-6 overflow-y-auto rounded-2xl border border-slate-100 bg-white p-8 shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <h2
            id="disclaimer-title"
            className="text-lg font-semibold text-slate-800"
          >
            {t("disclaimer.title")}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t("disclaimer.close")}
            className="shrink-0 rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-5">
          {SECTION_KEYS.map((key) => (
            <div key={key}>
              <h3 className="mb-1.5 text-sm font-semibold text-slate-700">
                {t(`disclaimer.sections.${key}.title`)}
              </h3>
              <p className="text-sm leading-relaxed text-slate-500">
                {t(`disclaimer.sections.${key}.body`)}
              </p>
            </div>
          ))}
        </div>

        {/* <button
          type="button"
          onClick={onClose}
          className="w-full rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700"
        >
          {t('disclaimer.close')}
        </button> */}
      </div>
    </div>
  );
}
