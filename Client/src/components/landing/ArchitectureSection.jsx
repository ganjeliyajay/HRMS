import React from 'react';
import {
  Layers,
  Cpu,
  Database,
  Shield,
  Server,
  Monitor,
  Code2,
  FileCode,
  ArrowRight,
  Lock,
  GitBranch,
  Sparkles
} from 'lucide-react';

const techStack = [
  {
    category: 'Frontend Client',
    tech: 'React 19 & Vite',
    role: 'Modern declarative single-page application with lightning-fast HMR and optimized asset bundling.',
    icon: Monitor,
    badge: 'UI Layer',
  },
  {
    category: 'State & Navigation',
    tech: 'Redux Toolkit & React Router',
    role: 'Predictable global store for auth, attendance, and leave states with protected route guards.',
    icon: Layers,
    badge: 'Client State',
  },
  {
    category: 'Styling & Icons',
    tech: 'Tailwind CSS & Lucide React',
    role: 'Responsive typography, design tokens, and consistent icon system across all viewports.',
    icon: Code2,
    badge: 'Design System',
  },
  {
    category: 'Backend Server',
    tech: 'Node.js & Express.js',
    role: 'RESTful API with modular route controllers, input sanitization, and centralized error handling.',
    icon: Server,
    badge: 'API Runtime',
  },
  {
    category: 'Auth & Security',
    tech: 'JWT & Cookie Parser',
    role: 'Role-based access control (Admin & Employee guards) and IDOR-safe route interception.',
    icon: Shield,
    badge: 'Security',
  },
  {
    category: 'Persistence Layer',
    tech: 'MongoDB & Mongoose ODM',
    role: 'Schema validation, compound unique indexing, atomic sequence counters, and lean queries.',
    icon: Database,
    badge: 'Database',
  },
];

const workflowSteps = [
  {
    step: '01',
    title: 'User Authentication',
    description: 'User enters credentials; backend validates bcrypt hash and issues a signed JSON Web Token with role payload.',
  },
  {
    step: '02',
    title: 'Client Route Resolution',
    description: 'React Router evaluates role claims and dispatches user to `/admin-dashboard` or `/employee-dashboard`.',
  },
  {
    step: '03',
    title: 'API Request & Middleware',
    description: 'Axios attaches Bearer token. Express middleware (`isAuth`, `isAdmin`, `isEmployee`) authorizes the request.',
  },
  {
    step: '04',
    title: 'Business Logic Execution',
    description: 'Controller executes business rules (IST timezone normalization, leave balance audits, late arrival calculations).',
  },
  {
    step: '05',
    title: 'Mongoose Persistence',
    description: 'Data is validated against Mongoose schemas and persisted in MongoDB with unique indexes.',
  },
  {
    step: '06',
    title: 'Reactive UI Refresh',
    description: 'Redux extraReducers update state, automatically re-rendering dashboards with zero page reloads.',
  },
];

const ArchitectureSection = () => {
  return (
    <section id="architecture" className="py-20 md:py-28 bg-white relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-bold uppercase tracking-wider mb-4">
            <Cpu size={14} className="text-blue-600" />
            <span>Technical Architecture & Tech Stack</span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-gray-900 tracking-tight leading-tight mb-4">
            Built on a Clean, Modular{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600">
              MERN Stack
            </span>
          </h2>

          <p className="text-base sm:text-lg text-gray-600 leading-relaxed">
            HEMS HRMS implements a decoupled architecture where an optimized React frontend communicates via authenticated REST endpoints with an Express/Node.js backend and MongoDB persistence layer.
          </p>
        </div>

        {/* Visual Architecture Flow Diagram */}
        <div className="mb-16 bg-slate-900 rounded-3xl p-6 sm:p-10 text-white shadow-xl border border-slate-800 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-xs uppercase font-extrabold text-indigo-400 tracking-wider">End-to-End Execution Flow</span>
            <h3 className="text-xl sm:text-2xl font-bold mt-1">From User Interaction to Secure Persistence</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 relative z-10">
            {/* Block 1: Client */}
            <div className="bg-slate-800/90 border border-slate-700 rounded-2xl p-5 flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-extrabold text-cyan-400 uppercase tracking-wider">Layer 1 • UI & State</span>
                <h4 className="text-base font-bold text-white mt-1 mb-2">React SPA + Redux</h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Role-protected components, responsive layout, Axios interceptors, and local state management.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-700 text-[11px] text-slate-400 font-mono">
                Port 5173 • Vite Bundle
              </div>
            </div>

            <div className="bg-slate-800/90 border border-slate-700 rounded-2xl p-5 flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-extrabold text-blue-400 uppercase tracking-wider">Layer 2 • Security</span>
                <h4 className="text-base font-bold text-white mt-1 mb-2">Auth & Middleware</h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  CORS validation, JWT verification, RBAC guards (`isAuth`, `isAdmin`, `isEmployee`), and error boundaries.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-700 text-[11px] text-slate-400 font-mono">
                /hrms/* • REST Endpoints
              </div>
            </div>

            {/* Block 3: Controllers & Business Logic */}
            <div className="bg-slate-800/90 border border-slate-700 rounded-2xl p-5 flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-extrabold text-indigo-400 uppercase tracking-wider">Layer 3 • Logic</span>
                <h4 className="text-base font-bold text-white mt-1 mb-2">Express Controllers</h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  IST timezone calculation, atomic EMP-IDs, leave balance math, payroll batching, and audit logging.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-700 text-[11px] text-slate-400 font-mono">
                Port 4040 • Node.js ESM
              </div>
            </div>

            {/* Block 4: Database */}
            <div className="bg-slate-800/90 border border-slate-700 rounded-2xl p-5 flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-extrabold text-emerald-400 uppercase tracking-wider">Layer 4 • Data</span>
                <h4 className="text-base font-bold text-white mt-1 mb-2">MongoDB & Mongoose</h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Persistent collections: Users, Employees, Attendance, Leaves, Salary, Payroll, and Holidays.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-700 text-[11px] text-slate-400 font-mono">
                Port 27017 • Compound Indexes
              </div>
            </div>
          </div>

          {/* Detailed Request-Response Lifecycle Sequence */}
          <div className="mt-10 pt-8 border-t border-slate-800 relative z-10">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-400 mb-6 text-center">
              Detailed Request-Response Lifecycle
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {workflowSteps.map((step) => (
                <div
                  key={step.step}
                  className="bg-slate-800/50 border border-slate-700/60 rounded-xl p-4 flex gap-3.5 items-start"
                >
                  <span className="font-mono text-xs font-bold text-indigo-400 bg-indigo-500/10 border border-indigo-500/30 px-2 py-0.5 rounded">
                    {step.step}
                  </span>
                  <div>
                    <h5 className="text-xs font-bold text-white mb-1">{step.title}</h5>
                    <p className="text-[11px] text-slate-400 leading-relaxed">{step.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Verified Tech Stack Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {techStack.map((item, i) => {
            const Icon = item.icon;
            return (
              <div
                key={i}
                className="bg-slate-50 rounded-2xl border border-gray-200/80 p-6 hover:bg-white hover:border-indigo-300 hover:shadow-md transition-all duration-200"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center">
                    <Icon size={20} />
                  </div>
                  <span className="text-[10px] font-extrabold text-indigo-600 uppercase bg-indigo-50 border border-indigo-200 px-2.5 py-0.5 rounded-full">
                    {item.badge}
                  </span>
                </div>
                <h4 className="text-base font-bold text-gray-900 mb-1">{item.tech}</h4>
                <span className="text-xs font-semibold text-gray-400 block mb-2">{item.category}</span>
                <p className="text-xs text-gray-600 leading-relaxed">{item.role}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default ArchitectureSection;
