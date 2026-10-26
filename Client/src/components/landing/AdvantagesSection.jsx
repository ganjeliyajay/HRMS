import React from 'react';
import {
  Sparkles,
  DollarSign,
  Code2,
  LayoutDashboard,
  Cpu,
  Clock,
  Database,
  Puzzle,
  Smartphone,
  CheckCircle2
} from 'lucide-react';

const advantages = [
  {
    title: 'Self-Hosted Affordability',
    description:
      'Avoids per-employee-per-month commercial subscription fees when hosted on private servers or modest cloud instances. Ideal for organizations seeking capital efficiency.',
    icon: DollarSign,
    color: 'bg-emerald-50 text-emerald-600 border-emerald-100',
  },
  {
    title: 'Complete Source Code Control',
    description:
      'No proprietary black box. Internal engineering teams can adapt business policies, approval workflows, and schemas directly without vendor permission.',
    icon: Code2,
    color: 'bg-blue-50 text-blue-600 border-blue-100',
  },
  {
    title: 'Tailored Role-Specific Dashboards',
    description:
      'Administrators receive high-level operational statistics and approval queues, while employees receive focused self-service workspaces with zero cognitive clutter.',
    icon: LayoutDashboard,
    color: 'bg-indigo-50 text-indigo-600 border-indigo-100',
  },
  {
    title: 'Single JavaScript/MERN Stack',
    description:
      'Uniform React 19, Node.js, Express, and MongoDB stack simplifies full-stack development, debugging, and academic code inspection without polyglot complexity.',
    icon: Cpu,
    color: 'bg-purple-50 text-purple-600 border-purple-100',
  },
  {
    title: 'Timezone-Safe Business Rules',
    description:
      'Business calendar calculations are anchored in Asia/Kolkata (IST), preventing UTC conversion shifts on corporate holidays, attendance timestamps, and leave boundaries.',
    icon: Clock,
    color: 'bg-amber-50 text-amber-600 border-amber-100',
  },
  {
    title: 'Unified Operational Ledger',
    description:
      'Seamlessly connects employee profiles, attendance logs, leave balances, and batch payroll snapshots into a relational document model with data integrity guards.',
    icon: Database,
    color: 'bg-cyan-50 text-cyan-600 border-cyan-100',
  },
  {
    title: 'Modular & Extensible Architecture',
    description:
      'Clean separation between Express route middleware, business controllers, and Mongoose schemas makes it straightforward to add new HR capabilities safely.',
    icon: Puzzle,
    color: 'bg-rose-50 text-rose-600 border-rose-100',
  },
  {
    title: 'Multi-Device Responsive Design',
    description:
      'Fully responsive layouts with collapsible sidebars, touch-friendly navigation, and contained table scrolling verified from 320px mobile viewports to 1440px+ displays.',
    icon: Smartphone,
    color: 'bg-teal-50 text-teal-600 border-teal-100',
  },
];

const AdvantagesSection = () => {
  return (
    <section id="advantages" className="py-20 md:py-28 bg-slate-50/60 border-t border-gray-200/80 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-bold uppercase tracking-wider mb-4">
            <Sparkles size={14} className="text-indigo-600" />
            <span>Value Proposition</span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-gray-900 tracking-tight leading-tight mb-4">
            Why Choose{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600">
              HEMS HRMS?
            </span>
          </h2>

          <p className="text-base sm:text-lg text-gray-600 leading-relaxed">
            Designed as an honest, extensible, and self-hosted alternative to proprietary HR platforms for organizations that value data privacy, code transparency, and targeted features.
          </p>
        </div>

        {/* 8-Card Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {advantages.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="bg-white rounded-2xl border border-gray-200/80 p-6 shadow-xs hover:shadow-xl hover:border-indigo-300 transition-all duration-300 flex flex-col justify-between group"
              >
                <div>
                  <div className={`w-12 h-12 rounded-xl border flex items-center justify-center mb-5 ${item.color} group-hover:scale-110 transition-transform duration-300`}>
                    <Icon size={22} />
                  </div>
                  <h3 className="text-base font-bold text-gray-900 mb-2 leading-snug group-hover:text-indigo-600 transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-xs text-gray-500 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom Context Banner */}
        <div className="mt-12 p-6 rounded-2xl bg-white border border-gray-200 shadow-sm max-w-3xl mx-auto text-center">
          <p className="text-xs text-gray-600 leading-relaxed">
            <strong>Realistic Implementation Note:</strong> Self-hosting eliminates recurring vendor software licensing, but infrastructure hosting, automated backups, network security, and ongoing updates remain the responsibility of the deploying organization.
          </p>
        </div>
      </div>
    </section>
  );
};

export default AdvantagesSection;
