import React from 'react';
import {
  Compass,
  Sparkles,
  Bot,
  Award,
  BellRing,
  ScanFace,
  QrCode,
  Smartphone,
  Fingerprint,
  FileSpreadsheet,
  Building,
  Languages,
  AlertCircle,
  ShieldAlert
} from 'lucide-react';

const plannedFeatures = [
  {
    title: 'AI-Assisted Workforce Analytics',
    description: 'Predictive analytics to forecast seasonal leave overlap, employee burnout signals, and department coverage bottlenecks.',
    icon: Bot,
    tag: 'Planned AI Module',
  },
  {
    title: 'Performance & 360° Appraisals',
    description: 'Quarterly OKR tracking, peer reviews, manager feedback cycles, and annual performance rating matrices.',
    icon: Award,
    tag: 'Future HR Module',
  },
  {
    title: 'SMS & Push Notifications',
    description: 'Automated email and SMS notification dispatch via SMTP/Twilio for leave approvals, policy updates, and broadcast alerts.',
    icon: BellRing,
    tag: 'Planned Integration',
  },
  {
    title: 'Face-Recognition Attendance',
    description: 'On-device camera check-in utilizing lightweight computer vision models to verify employee presence at physical office kiosks.',
    icon: ScanFace,
    tag: 'Future Hardware Support',
  },
  {
    title: 'Dynamic QR-Code Check-In',
    description: 'Ephemeral rotating QR codes displayed at reception desks for touchless, fraud-resistant mobile check-in.',
    icon: QrCode,
    tag: 'Planned Mobile Feature',
  },
  {
    title: 'Native Mobile App (iOS / Android)',
    description: 'Dedicated cross-platform mobile client with push notifications, offline draft capabilities, and optional GPS geofencing.',
    icon: Smartphone,
    tag: 'Mobile Roadmap',
  },
  {
    title: 'Biometric Hardware Integration',
    description: 'Native API listeners for ZKTeco and eSSL physical biometric fingerprint and palm-vein attendance machines.',
    icon: Fingerprint,
    tag: 'Hardware Roadmap',
  },
  {
    title: 'Accounting Software Sync',
    description: 'Direct payroll ledger integration and export connectors for QuickBooks, Tally Prime, and Zoho Books.',
    icon: FileSpreadsheet,
    tag: 'Planned Integration',
  },
  {
    title: 'Multi-Company & Multi-Branch Support',
    description: 'Multi-tenant database partitioning allowing parent conglomerates to oversee separate corporate subsidiaries independently.',
    icon: Building,
    tag: 'Enterprise Scope',
  },
  {
    title: 'Multi-Language Localization (i18n)',
    description: 'Full internationalization of UI labels, currency symbols, and localized business calendars for multi-national teams.',
    icon: Languages,
    tag: 'Internationalization',
  },
];

const limitations = [
  {
    title: 'No Direct Government Tax Portal Filing',
    detail: 'HEMS computes gross and net salary components, but does not auto-file statutory PF, ESI, or TDS tax declarations directly to tax portals.',
  },
  {
    title: 'No Direct Automated Bank Payout Gateway',
    detail: 'Batch payroll generates official ledger snapshots and payslip PDFs, but direct bank disbursements must be settled via corporate banking APIs.',
  },
  {
    title: 'Single-Organization Architecture',
    detail: 'The current release operates as a single-organization instance; multi-company multi-tenancy is structured for a future release.',
  },
  {
    title: 'Enterprise High-Scale Caching',
    detail: 'Optimal for small and mid-sized teams (up to several thousand employees); enterprise-scale deployment (>50,000 records) requires Redis caching and Mongo sharding.',
  },
];

const FutureScope = () => {
  return (
    <section id="future-scope" className="py-20 md:py-28 bg-white relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-bold uppercase tracking-wider mb-4">
            <Compass size={14} className="text-blue-600" />
            <span>Roadmap & Academic Scope</span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-gray-900 tracking-tight leading-tight mb-4">
            Future Scope &{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">
              Honest Project Limitations
            </span>
          </h2>

          <p className="text-base sm:text-lg text-gray-600 leading-relaxed">
            As part of sound software engineering and transparent academic presentation, here is an objective view of planned future enhancements alongside current architectural boundaries.
          </p>
        </div>

        {/* 10 Planned Enhancements Grid */}
        <div className="mb-20">
          <div className="flex items-center gap-2 mb-8">
            <Sparkles size={18} className="text-indigo-600" />
            <h3 className="text-xl font-bold text-gray-900">Planned Enhancements & Engineering Roadmap</h3>
            <span className="text-xs font-semibold text-gray-400 bg-gray-100 px-2.5 py-0.5 rounded-full">
              Phase 2 Scope
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            {plannedFeatures.map((item, i) => {
              const Icon = item.icon;
              return (
                <div
                  key={i}
                  className="bg-slate-50 border border-gray-200/80 rounded-2xl p-5 hover:bg-white hover:border-indigo-300 hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="w-9 h-9 rounded-xl bg-indigo-100/70 text-indigo-600 flex items-center justify-center mb-3">
                      <Icon size={18} />
                    </div>
                    <span className="text-[9px] font-extrabold uppercase text-indigo-600 tracking-wider block mb-1">
                      {item.tag}
                    </span>
                    <h4 className="text-sm font-bold text-gray-900 mb-2 leading-snug">{item.title}</h4>
                    <p className="text-xs text-gray-500 leading-relaxed">{item.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Honest Limitations Section */}
        <div className="bg-slate-900 rounded-3xl p-8 sm:p-10 text-white border border-slate-800">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
              <ShieldAlert size={22} />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white">Current Architectural Boundaries & Limitations</h3>
              <p className="text-xs text-slate-400">
                Transparent disclosure of features intentionally scoped out of the current release.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {limitations.map((lim, idx) => (
              <div
                key={idx}
                className="bg-slate-800/70 border border-slate-700/70 rounded-2xl p-5"
              >
                <div className="flex items-center gap-2 text-amber-400 text-xs font-bold mb-2">
                  <AlertCircle size={15} />
                  <span>Boundary #{idx + 1}</span>
                </div>
                <h4 className="text-sm font-bold text-white mb-2">{lim.title}</h4>
                <p className="text-xs text-slate-400 leading-relaxed">{lim.detail}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 pt-6 border-t border-slate-800 text-xs text-slate-400 text-center">
            HEMS HRMS provides verified core HRMS workflows. Production enterprise deployments handling sensitive statutory tax and banking operations should implement corresponding compliance and infrastructure reviews.
          </div>
        </div>
      </div>
    </section>
  );
};

export default FutureScope;
