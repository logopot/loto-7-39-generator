import LegalPageLayout from '../components/LegalPageLayout';
import { useTranslation } from '../utils/i18n';

const SECTION_KEYS = ['intro', 'independence', 'accuracy', 'responsiblePlay'];

export default function DisclaimerPage() {
  const { t } = useTranslation();

  return (
    <LegalPageLayout
      title={t('legal.disclaimer.title')}
      sectionKeys={SECTION_KEYS}
      translationNamespace="legal.disclaimer"
    />
  );
}
