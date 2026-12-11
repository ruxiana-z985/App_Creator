import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Layers, Palette } from 'lucide-react';
import { usePreferences } from '../context/PreferencesContext';
import { Button } from '../components/ui/Button';
import { ErrorMessage } from '../components/ui/ErrorMessage';

export const HomePage: React.FC = () => {
  const { language } = usePreferences();

  return (
    <main className="mx-auto max-w-6xl px-4 sm:px-6 py-10 space-y-10">
      <section className="rounded-[14px] border border-[#CBD5E1] bg-white p-6 sm:p-10">
        <p className="text-sm font-semibold text-[#1E40AF]">
          {language === 'am'
            ? 'ደረጃ 5 · የትምህርት መተግበሪያ መሠረት (ILLUSTRATIVE DEMO ROSTER AVAILABLE)'
            : 'Stage 5 · Application Foundation & Offline Lesson Flow'}
        </p>
        <h1 className="mt-3 max-w-3xl text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A] [text-wrap:balance]">
          {language === 'am'
            ? 'ጉርሻ የ7ኛ ክፍል የመተግበሪያ ፈጣሪ ውድድር'
            : 'Gursha Grade 7 App Creator Challenge'}
        </h1>
        <p className="mt-4 max-w-2xl text-base text-[#334155] leading-relaxed">
          {language === 'am'
            ? 'ይህ መተግበሪያ ያለ ኢንተርኔት የሚቀመጥ የክፍል ትምህርት ፍሰት (S01–S10)፣ የፒክሰል ምልክት ስቱዲዮ እና የአስተባባሪ ሁነታን ያካትታል። MIT App Inventor የኢንተርኔት ግንኙነት ይፈልጋል።'
            : 'This offline-first application hosts the continuous S01–S10 Grade 7 lesson flow (#/lesson), PIN-gated Facilitator Mode (#/facilitator), the design system gallery (#/design), and the illustrative prototype (#/prototype). MIT App Inventor still requires live internet on school PCs per the D005 feasibility checklist.'}
        </p>

        <div className="mt-8 flex flex-wrap gap-4">
          <Link to="/lesson">
            <Button variant="primary">
              <span>{language === 'am' ? 'የS01–S10 ትምህርት ክፈት' : 'Open Lesson App (S01–S10)'}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </Link>
          <Link to="/facilitator">
            <Button variant="secondary">
              <span>{language === 'am' ? 'የአስተባባሪ ሁነታ (PIN)' : 'Facilitator Mode (PIN)'}</span>
            </Button>
          </Link>
          <Link to="/design">
            <Button variant="ghost">
              <Palette className="h-4 w-4" aria-hidden="true" />
              <span>{language === 'am' ? 'የዲዛይን ማሳያ' : 'Design Gallery'}</span>
            </Button>
          </Link>
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-[14px] border border-[#CBD5E1] bg-white p-6">
          <div className="flex items-center gap-3">
            <Layers className="h-5 w-5 text-[#1E40AF]" aria-hidden="true" />
            <h2 className="text-xl font-bold text-[#0F172A]">
              {language === 'am' ? 'የተረጋገጠ አሰራር (D009 / D010)' : 'Offline-First Stack (D009 & D010)'}
            </h2>
          </div>
          <ul className="mt-4 space-y-2.5 text-sm text-[#334155]">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0 text-[#065F46]" aria-hidden="true" />
              <span>Vite + React + TypeScript offline-installable PWA; zero external CDNs.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0 text-[#065F46]" aria-hidden="true" />
              <span>9-table GurshaSessionDB isolated at the ESLint + DB boundary from GurshaIdentityVault.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0 text-[#065F46]" aria-hidden="true" />
              <span>Session state machine + strict pseudonymous event taxonomy + manual JSON/CSV export.</span>
            </li>
          </ul>
        </div>

        <ErrorMessage
          severity="warning"
          title="Honest Pre-Pilot Status"
          message="Stage 5 implements the S01–S10 foundation, isolated roster/vault, state machine, strict event logger, and PIN-gated Facilitator Mode. Physical school PC validation (D005 feasibility protocol & D002 monitor contrast check) remains pending."
        />
      </section>
    </main>
  );
};
