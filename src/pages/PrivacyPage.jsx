import LegalPageLayout from '../components/LegalPageLayout';
import { useTranslation } from '../utils/i18n';

const SECTION_KEYS = ['purpose', 'technicalFlow', 'localStorage', 'userRights'];

export default function PrivacyPage() {
  const { t } = useTranslation();

  return (
    <LegalPageLayout
      title={t('legal.privacy.title')}
      sectionKeys={SECTION_KEYS}
      translationNamespace="legal.privacy"
    />
  );
}
