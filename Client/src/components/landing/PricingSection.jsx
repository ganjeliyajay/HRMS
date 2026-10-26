import React from 'react';
import {
  Sparkles,
  CheckCircle2,
  Server,
  Building,
  ArrowRight,
  ShieldCheck,
  Info,
  HelpCircle
} from 'lucide-react';
import { Link } from 'react-router-dom';

const pricingPlans = [
  {
    name: 'Organization Self-Hosted',
    badge: 'Open Deployment',
    badgeColor: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
    description: 'Deploy HEMS HRMS on your company’s private cloud, virtual server, or on-premise infrastructure with full code ownership.',
    priceHeadline: 'Zero Software License Fee',
    priceSub: 'Self-hosted internal deployment',
    features: [
      'Full MERN source code access',
      'No recurring per-employee monthly subscription',
      'Unlimited employee records (based on server storage)',
      'Complete Admin and Employee portals',
      'Daily attendance tracking & late grace engine',
      'Leave management with quota workflows',
      'Salary ledgers and PDF payslip generation',
      'Company announcements and holiday calendar'
    ],
    ctaText: 'Access Workspace',
    ctaLink: '/login',
    popular: true
  },
  {
    name: 'Custom Enterprise Deployment',
    badge: 'Tailored Assistance',
    badgeColor: 'text-blue-400 bg-blue-500/10 border-blue-500/20',
    description: 'For organizations seeking professional setup support, tailored policy customization, and guided data migration.',
    priceHeadline: 'Custom Inquiries',
    priceSub: 'Billed per consulting & implementation scope',
    features: [
      'Tailored business rules and attendance policies',
      'Custom employee schema fields and document attachments',
      'Migration assistance from historical spreadsheets',
      'Dedicated server deployment and configuration',
      'Customized executive reporting dashboards',
      'Role-based security audit and hardening',
      'Direct technical implementation consultation'
    ],
    ctaText: 'Contact for Consultation',
    ctaLink: '#contact',
    popular: false
  }
];

const PricingSection = () => {
  const handleScrollToContact = (e) => {
    e.preventDefault();
    const contactEl = document.getElementById('contact');
    if (contactEl) {
      contactEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section id="pricing" className="py-20 md:py-28 bg-slate-900 border-b border-slate-800 text-white relative overflow-hidden">
      {/* Background Ambience */}
      <div className="absolute top-1/3 left-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-950/70 border border-blue-700/50 text-blue-300 text-xs font-bold uppercase tracking-wider mb-4 shadow-sm">
            <Sparkles size={14} className="text-blue-400" />
            <span>Licensing & Deployment Models</span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-tight mb-4">
            Transparent,{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-300 to-cyan-300">
              Honest Licensing
            </span>
          </h2>

          <p className="text-base sm:text-lg text-slate-400 leading-relaxed">
            Unlike commercial SaaS vendors charging recurring monthly per-seat fees, HEMS HRMS is structured for internal deployment on your organization's own infrastructure.
          </p>
        </div>

        {/* Pricing Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto items-stretch">
          {pricingPlans.map((plan, idx) => (
            <div
              key={idx}
              className={`rounded-3xl p-6 sm:p-8 flex flex-col justify-between transition-all duration-300 relative ${
                plan.popular
                  ? 'bg-slate-950 border-2 border-blue-500/80 shadow-2xl shadow-blue-950/50 hover:border-blue-400'
                  : 'bg-slate-950 border border-slate-800 shadow-xl hover:border-slate-700'
              }`}
            >
              <div>
                {/* Header Badge */}
                <div className="flex items-center justify-between mb-4">
                  <span className={`text-[10px] font-bold px-3 py-1 rounded-full border uppercase tracking-wider ${plan.badgeColor}`}>
                    {plan.badge}
                  </span>
                  {plan.popular && (
                    <span className="text-[11px] font-bold text-blue-400 bg-blue-500/10 border border-blue-500/20 px-2.5 py-0.5 rounded-full">
                      Recommended
                    </span>
                  )}
                </div>

                <h3 className="text-2xl font-extrabold text-white mb-2 tracking-tight">
                  {plan.name}
                </h3>

                <p className="text-xs text-slate-400 leading-relaxed mb-6 font-normal">
                  {plan.description}
                </p>

                {/* Pricing Box */}
                <div className="mb-6 p-4 rounded-2xl bg-slate-900 border border-slate-800">
                  <div className="text-xl sm:text-2xl font-extrabold text-white">
                    {plan.priceHeadline}
                  </div>
                  <div className="text-xs text-slate-400 font-medium mt-1">
                    {plan.priceSub}
                  </div>
                </div>

                {/* Features List */}
                <div className="space-y-3 mb-8">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
                    What is Included:
                  </span>
                  {plan.features.map((feat, i) => (
                    <div key={i} className="flex items-start gap-2.5 text-xs text-slate-300">
                      <CheckCircle2 size={15} className="text-blue-400 shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Action Button */}
              <div>
                {plan.ctaLink.startsWith('#') ? (
                  <a
                    href={plan.ctaLink}
                    onClick={handleScrollToContact}
                    className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 text-sm font-bold rounded-xl bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 transition-all cursor-pointer"
                  >
                    <span>{plan.ctaText}</span>
                    <ArrowRight size={16} />
                  </a>
                ) : (
                  <Link
                    to={plan.ctaLink}
                    className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 text-sm font-bold rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white shadow-lg shadow-blue-600/30 transition-all cursor-pointer"
                  >
                    <span>{plan.ctaText}</span>
                    <ArrowRight size={16} />
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Pricing Notice Footnote */}
        <div className="mt-12 p-4 rounded-xl bg-slate-950 border border-slate-800 max-w-3xl mx-auto text-center text-xs text-slate-400">
          <p>
            <strong>Note on Operating Costs:</strong> While HEMS HRMS carries no recurring per-seat software license fees when self-hosted, cloud servers (e.g. AWS, DigitalOcean, or private servers), MongoDB database hosting, and system backups are managed by the implementing company.
          </p>
        </div>
      </div>
    </section>
  );
};

export default PricingSection;
