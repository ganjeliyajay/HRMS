import React from 'react';
import {
  Sparkles,
  Check,
  ExternalLink,
  Info,
  ShieldCheck,
  CheckCircle2
} from 'lucide-react';

const comparisonData = [
  {
    area: 'Product Access',
    hems: 'Internal organizational deployment (self-hosted / private cloud), complete source access',
    bamboo: 'Multi-tenant cloud SaaS hosted by BambooHR; access via web & mobile apps',
    zoho: 'Multi-tenant cloud SaaS within the Zoho cloud ecosystem with tiered plan access'
  },
  {
    area: 'Employee Management',
    hems: 'Centralized directory, atomic EMP IDs, personal details, departments, and job roles',
    bamboo: 'Native employee records, onboarding workflows, document storage, and directory',
    zoho: 'Native employee database, department hierarchies, onboarding, and self-service'
  },
  {
    area: 'Attendance Management',
    hems: 'Direct clock-in/out timestamping, shift hours, and configurable monthly late-grace rules',
    bamboo: 'Available as a paid add-on / integrated time-tracking module on supported tiers',
    zoho: 'Native attendance tracking with web/mobile punch, shift scheduling, and biometric integrations'
  },
  {
    area: 'Leave Management',
    hems: 'Paid, Sick, and Casual quotas with approval queues, excess-leave rules, and balance tracking',
    bamboo: 'Native PTO policies, multi-tier approvals, holiday calendars, and balance accruals',
    zoho: 'Native leave policy customization, multi-type accruals, approval workflows, and calendar sync'
  },
  {
    area: 'Payroll',
    hems: 'Salary ledgers, late penalties & excess-leave deduction calculations, batch registers, and PDF payslips',
    bamboo: 'Paid add-on (TRAXPayroll) available primarily for US-based organizations; third-party integrations elsewhere',
    zoho: 'Integrated with Zoho Payroll (available in specific supported countries such as India and the US)'
  },
  {
    area: 'Reports & Analytics',
    hems: 'Structured attendance sheets, department headcount distribution, and monthly payroll exports',
    bamboo: 'Pre-built and custom standard HR reports, turnover analytics, and executive dashboards',
    zoho: 'Extensive standard and formula-based HR reports with Zoho Analytics integration'
  },
  {
    area: 'Customization',
    hems: 'Direct source-code modification (React, Express, Mongoose schemas); full UI & API adaptability',
    bamboo: 'Configurable custom fields, automated workflows, and REST API integrations on higher tiers',
    zoho: 'High workflow customization, custom forms, Deluge scripting, and REST API webhooks'
  },
  {
    area: 'Pricing',
    hems: 'No vendor monthly per-employee license fees; hosting and server infrastructure managed internally',
    bamboo: 'Commercial SaaS subscription (Core plan starts around $10.25/employee/mo for >25 employees; flat fees for smaller teams)',
    zoho: 'Tiered cloud pricing (free tier for up to 5 users; paid tiers start at approx. $1.25/user/mo billed annually)'
  }
];

const ComparisonSection = () => {
  return (
    <section id="comparison" className="py-20 md:py-28 bg-slate-950 text-white relative overflow-hidden">
      {/* Background Ambience */}
      <div className="absolute top-1/2 right-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-950/70 border border-blue-700/50 text-blue-300 text-xs font-bold uppercase tracking-wider mb-4 shadow-sm">
            <Sparkles size={14} className="text-blue-400" />
            <span>Honest Capability Benchmark</span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-tight mb-4">
            How HEMS HRMS{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-300 to-cyan-300">
              Compares
            </span>
          </h2>

          <p className="text-base sm:text-lg text-slate-400 leading-relaxed">
            A fair and fact-checked overview of architectural trade-offs between internal deployment with HEMS HRMS and popular commercial multi-tenant HR platforms.
          </p>
        </div>

        {/* Responsive Table / Cards View */}
        <div className="bg-slate-900 rounded-3xl border border-slate-800 shadow-2xl overflow-hidden">
          {/* Table for Desktop & Tablet */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[700px]">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-950/90 text-xs uppercase tracking-wider font-bold">
                  <th className="py-5 px-6 text-slate-400 w-1/4">Comparison Area</th>
                  <th className="py-5 px-6 text-blue-400 bg-blue-950/40 border-x border-slate-800 w-1/4">
                    <div className="flex items-center justify-between">
                      <span>HEMS HRMS</span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/30">
                        Current System
                      </span>
                    </div>
                  </th>
                  <th className="py-5 px-6 text-slate-300 w-1/4">
                    <div className="flex items-center justify-between">
                      <span>BambooHR</span>
                      <a
                        href="https://www.bamboohr.com/pricing/"
                        target="_blank"
                        rel="noreferrer"
                        className="text-[10px] text-slate-400 hover:text-white flex items-center gap-1 font-normal"
                        aria-label="Official BambooHR Pricing"
                      >
                        Official Site <ExternalLink size={10} />
                      </a>
                    </div>
                  </th>
                  <th className="py-5 px-6 text-slate-300 w-1/4">
                    <div className="flex items-center justify-between">
                      <span>Zoho People</span>
                      <a
                        href="https://www.zoho.com/people/zohopeople-pricing.html"
                        target="_blank"
                        rel="noreferrer"
                        className="text-[10px] text-slate-400 hover:text-white flex items-center gap-1 font-normal"
                        aria-label="Official Zoho People Pricing"
                      >
                        Official Site <ExternalLink size={10} />
                      </a>
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 text-xs text-slate-300">
                {comparisonData.map((row, index) => (
                  <tr
                    key={index}
                    className="hover:bg-slate-800/30 transition-colors"
                  >
                    <td className="py-4 px-6 font-bold text-white bg-slate-900/50">
                      {row.area}
                    </td>
                    <td className="py-4 px-6 bg-blue-950/20 border-x border-slate-800/80 text-slate-200">
                      <div className="flex items-start gap-2">
                        <Check size={15} className="text-blue-400 shrink-0 mt-0.5" />
                        <span>{row.hems}</span>
                      </div>
                    </td>
                    <td className="py-4 px-6 text-slate-400">
                      <span>{row.bamboo}</span>
                    </td>
                    <td className="py-4 px-6 text-slate-400">
                      <span>{row.zoho}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Reference & Footnote Callout */}
        <div className="mt-8 p-4 rounded-xl bg-slate-900/60 border border-slate-800 text-[11px] text-slate-400 flex items-start gap-2.5 max-w-4xl mx-auto">
          <Info size={16} className="text-blue-400 shrink-0 mt-0.5" />
          <span>
            <strong>Disclaimer:</strong> Competitor features, pricing tiers, and regional availability are subject to change by their respective vendors. Verify official BambooHR and Zoho People pages for current commercial terms. HEMS HRMS figures reflect the implemented codebase capabilities.
          </span>
        </div>
      </div>
    </section>
  );
};

export default ComparisonSection;
