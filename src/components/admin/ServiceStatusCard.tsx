import React from 'react';
import type { ConciergeServiceStatus } from '@/lib/conciergeStatus';
import { Globe, MessageCircle, Sparkles } from 'lucide-react';

function formatFrDate(isoDate: string): string {
  const [year, month, day] = isoDate.split('-');
  if (!year || !month || !day) return isoDate;
  return `${day}/${month}/${year}`;
}

export function ServiceStatusCard({ status }: { status: ConciergeServiceStatus }) {
  const conciergeExpiringSoon =
    status.isEnabledBySchedule &&
    status.daysRemaining !== null &&
    status.daysRemaining >= 0 &&
    status.daysRemaining <= 7;

  return (
    <section
      aria-label="État des services"
      className="bg-white border border-[#E6E0D6] rounded-[2px] p-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#E6E0D6] pb-4 mb-5">
        <div>
          <span className="text-[10px] uppercase tracking-[0.22em] text-[#A65E44] font-semibold block">
            Infrastructure &amp; Services
          </span>
          <h2 className="font-serif text-xl font-medium text-[#1A1918]">
            État des services Nourlina
          </h2>
        </div>
        <span className="text-[11px] text-[#6E6A63]">
          Assistance technique &amp; maintenance digitale
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Domain & Hosting */}
        <div className="p-4 bg-[#FAF8F5] border border-[#E6E0D6] rounded-[2px] flex items-start gap-3">
          <Globe className="w-4 h-4 text-[#A65E44] shrink-0 mt-0.5" />
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-[#1A1918]">Site Vitrine</span>
              <span className="px-2 py-0.5 text-[10px] uppercase tracking-wider font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-[1px]">
                En ligne
              </span>
            </div>
            <p className="text-[11px] text-[#6E6A63] mt-1 truncate">
              nourlina-immobilier.ma • SSL actif
            </p>
          </div>
        </div>

        {/* AI Concierge Availability & Optional Renewal Window */}
        <div className="p-4 bg-[#FAF8F5] border border-[#E6E0D6] rounded-[2px] flex items-start gap-3">
          <Sparkles className="w-4 h-4 text-[#C5A880] shrink-0 mt-0.5" />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-[#1A1918]">Concierge IA</span>
              {status.isEnabledBySchedule ? (
                <span
                  className={`px-2 py-0.5 text-[10px] uppercase tracking-wider font-semibold border rounded-[1px] ${
                    conciergeExpiringSoon
                      ? 'bg-amber-50 text-amber-800 border-amber-200'
                      : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  }`}
                >
                  {conciergeExpiringSoon ? 'Échéance proche' : 'Actif'}
                </span>
              ) : (
                <span className="px-2 py-0.5 text-[10px] uppercase tracking-wider font-semibold bg-stone-100 text-[#6E6A63] border border-[#E6E0D6] rounded-[1px]">
                  En pause
                </span>
              )}
            </div>

            {status.isEnabledBySchedule ? (
              <p className="text-[11px] text-[#6E6A63] mt-1 leading-relaxed">
                {status.activeUntil ? (
                  <>
                    Service couvert jusqu’au{' '}
                    <strong className="text-[#1A1918] tabular-nums">
                      {formatFrDate(status.activeUntil)}
                    </strong>
                    {status.daysRemaining !== null && (
                      <span className="tabular-nums">
                        {' '}
                        ({status.daysRemaining} j restant{status.daysRemaining > 1 ? 's' : ''})
                      </span>
                    )}
                    {conciergeExpiringSoon && ' — Pensez au renouvellement mensuel.'}
                  </>
                ) : (
                  'Assistant multilingue actif sur toutes les annonces.'
                )}
              </p>
            ) : (
              <p className="text-[11px] text-[#6E6A63] mt-1 leading-relaxed">
                {status.reason === 'expired' && status.activeUntil
                  ? `Période expirée le ${formatFrDate(status.activeUntil)}. Les visiteurs sont orientés directement vers votre WhatsApp.`
                  : 'Assistant en pause. Les boutons de contact orientent directement vers votre WhatsApp.'}
              </p>
            )}
          </div>
        </div>

        {/* Privacy-by-design Lead Routing */}
        <div className="p-4 bg-[#FAF8F5] border border-[#E6E0D6] rounded-[2px] flex items-start gap-3">
          <MessageCircle className="w-4 h-4 text-[#25D366] shrink-0 mt-0.5" />
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-[#1A1918]">Mandats Vendeurs</span>
              <span className="px-2 py-0.5 text-[10px] uppercase tracking-wider font-semibold bg-white text-[#A65E44] border border-[#C5A880]/60 rounded-[1px]">
                Direct
              </span>
            </div>
            <p className="text-[11px] text-[#6E6A63] mt-1 leading-relaxed">
              {status.resendConfigured
                ? 'Envoi direct vers votre email & WhatsApp (zéro stockage base).'
                : 'Redirection directe vers votre WhatsApp (zéro stockage base).'}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
