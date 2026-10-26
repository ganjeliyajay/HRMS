import React from 'react';
import {
  ShieldCheck,
  Lock,
  Database,
  KeyRound,
  FileCheck2,
  CheckCircle2,
  UserCheck,
  Server,
  Sparkles
} from 'lucide-react';

const securityCapabilities = [
  {
    title: 'Authentication & Session Handling',
    subtitle: 'Verified Sessions',
    description: 'User authentication is handled with signed JSON Web Tokens (JWT) stored in HTTP-only cookies or authorization headers, preventing client-side script tampering.',
    icon: KeyRound,
    color: 'text-blue-400 bg-blue-500/10 border-blue-500/20',
    points: [
      'Encrypted password storage using bcrypt with salt rounds',
      'Session revocation and token verification on every request',
      'Passwords excluded from all user query responses'
    ]
  },
  {
    title: 'Role-Based Access Control (RBAC)',
    subtitle: 'Admin & Employee Separation',
    description: 'Strict role separation between administrators and employees enforced at both the React Router layer and Express route middleware.',
    icon: ShieldCheck,
    color: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20',
    points: [
      'Admin routes restricted exclusively to role "admin"',
      'Employees restricted exclusively to their assigned workspace',
      'Unauthorized access returns 403 Forbidden'
    ]
  },
  {
    title: 'Server-Side Authorization & IDOR Guards',
    subtitle: 'Request Isolation',
    description: 'All employee data access operations verify that the authenticated user matches the requested employee record ID, preventing horizontal privilege escalation.',
    icon: Lock,
    color: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20',
    points: [
      'Employees can only retrieve their own payslips and leaves',
      'No confidential organization payroll exposed to employees',
      'Backend validation for all route query parameters'
    ]
  },
  {
    title: 'Controlled Data Models & Privacy',
    subtitle: 'Schema Integrity',
    description: 'Database schemas are strictly modeled using Mongoose to enforce type validation, required fields, and relational consistency between employees and departments.',
    icon: Database,
    color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
    points: [
      'Normalized attendance and leave schemas',
      'Atomic EMP ID generation prevents record collision',
      'Structured error handling prevents internal stack trace leaks'
    ]
  }
];

const SecuritySection = () => {
  return (
    <section id="security" className="py-20 md:py-28 bg-slate-950 text-white relative overflow-hidden">
      {/* Background Ambience */}
      <div className="absolute top-1/2 right-1/3 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-950/70 border border-blue-700/50 text-blue-300 text-xs font-bold uppercase tracking-wider mb-4 shadow-sm">
            <ShieldCheck size={14} className="text-blue-400" />
            <span>Verified System Architecture</span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-tight mb-4">
            Security &{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-300 to-cyan-300">
              Data Privacy
            </span>
          </h2>

          <p className="text-base sm:text-lg text-slate-400 leading-relaxed">
            A review of verifiable security engineering practices implemented in the HEMS HRMS codebase to protect workforce credentials and confidential salary data.
          </p>
        </div>

        {/* 4 Security Pillars Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {securityCapabilities.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="bg-slate-900/90 rounded-2xl border border-slate-800 p-6 shadow-xl shadow-slate-950/40 hover:border-slate-700 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between group"
              >
                <div>
                  <div className={`w-12 h-12 rounded-xl border flex items-center justify-center mb-5 ${item.color} group-hover:scale-105 transition-transform duration-200`}>
                    <Icon size={22} />
                  </div>

                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                    {item.subtitle}
                  </span>

                  <h3 className="text-base font-bold text-white mb-2 leading-snug group-hover:text-blue-300 transition-colors">
                    {item.title}
                  </h3>

                  <p className="text-xs text-slate-400 leading-relaxed font-normal mb-5">
                    {item.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-800/80">
                  <div className="space-y-2">
                    {item.points.map((pt, i) => (
                      <div key={i} className="flex items-start gap-2 text-[11px] text-slate-300">
                        <CheckCircle2 size={13} className="text-blue-400 shrink-0 mt-0.5" />
                        <span>{pt}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Responsible Engineering Disclosure */}
        <div className="mt-12 p-5 rounded-2xl bg-slate-900 border border-slate-800 max-w-3xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 shadow-lg">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 shrink-0">
              <Server size={20} />
            </div>
            <div>
              <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                Deployment Security Responsibility
              </h4>
              <p className="text-xs text-slate-400">
                Application-level guards are built-in. Production deployments should enforce HTTPS/TLS certificates, firewalls, and scheduled MongoDB database backups.
              </p>
            </div>
          </div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs font-bold text-emerald-400 shrink-0">
            <FileCheck2 size={15} />
            <span>Code Verified</span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default SecuritySection;
