import App from './App.jsx';
import PrivacyPage from './pages/PrivacyPage.jsx';
import DisclaimerPage from './pages/DisclaimerPage.jsx';
import { useRouter } from './utils/router.js';

export default function AppRoutes() {
  const { path } = useRouter();

  if (path === '/privacy') return <PrivacyPage />;
  if (path === '/disclaimer') return <DisclaimerPage />;
  return <App />;
}
