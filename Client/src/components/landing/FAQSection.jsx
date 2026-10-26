import React, { useState } from 'react';
import {
  ChevronDown,
  Sparkles,
  HelpCircle
} from 'lucide-react';

const faqs = [
  {
    q: 'What is HEMS HRMS?',
    a: 'HEMS HRMS is an integrated Human Resource Management System built on the MERN stack (MongoDB, Express, React, Node.js). It provides organizations with a centralized platform for managing employee records, tracking attendance, processing leave approvals, and reviewing monthly salary ledgers with role-based access for administrators and employees.'
  },
  {
    q: 'Which HR tasks can I manage?',
    a: 'You can manage complete employee lifecycle records, departmental structuring, daily attendance check-ins and check-outs, leave quota applications and manager approvals, monthly batch payroll records, PDF payslip generation, corporate holiday calendars, and organization-wide announcements.'
  },
  {
    q: 'Does the system support employee attendance?',
    a: 'Yes. The system includes an attendance module where employees can record their daily shift check-in and check-out timestamps. Administrators can oversee real-time attendance percentages, identify late arrivals, and review working hours summaries.'
  },
  {
    q: 'Can employees apply for leave?',
    a: 'Yes. Employees can submit leave applications directly from their self-service portal for Paid, Sick, and Casual leave categories with start and end dates. Administrators receive these requests in their dashboard to review, approve, or reject with real-time balance calculations.'
  },
  {
    q: 'How can Admins review payroll?',
    a: 'Administrators have access to a dedicated Salary and Payroll Dashboard where they can view individual compensation structures, allowances, applicable deductions (such as late penalties and excess leaves), and generate monthly batch payroll snapshots with verified payment statuses.'
  },
  {
    q: 'Can employees access their payslips?',
    a: 'Yes. Employees can view their salary history from their portal and download individual monthly payslips formatted as downloadable PDF files containing gross pay, itemized deductions, and net salary.'
  },
  {
    q: 'Are late-attendance penalties configurable?',
    a: 'Yes. HEMS HRMS includes a late policy module where administrators can configure monthly grace-period allowances (for example, allowing up to 3 late check-ins per month) before a financial penalty or deduction is applied.'
  },
  {
    q: 'How are excess-leave deductions handled?',
    a: 'When an employee exhausts their allotted leave quota or takes unapproved leave, the excess leave module tracks the excess days so that appropriate salary deductions can be factored into the employee’s monthly payroll ledger.'
  },
  {
    q: 'Is the application mobile responsive?',
    a: 'Yes. The user interface has been designed with mobile-first responsive layouts, collapsible sidebars, touch-friendly buttons, and horizontal overflow protection across smartphones (320px+), tablets, laptops, and wide monitors.'
  },
  {
    q: 'How can I get started?',
    a: 'New employee accounts are registered directly by company HR administrators through the Admin portal. Once an administrator provisions an account with a corporate email, the user can log in at the Login page to access their personal workspace.'
  },
  {
    q: 'What pricing plans are available?',
    a: 'HEMS HRMS is designed for internal organizational deployment without recurring per-seat vendor license fees. For enterprises requiring custom business rules, migration support, or dedicated deployment assistance, custom consulting arrangements can be discussed.'
  },
  {
    q: 'How can I contact support?',
    a: 'You can submit inquiries or support requests directly using the Contact form on this page. In addition, internal organization staff can reach out to their designated HR administrator for password resets and profile updates.'
  }
];

const FAQSection = () => {
  const [openIndex, setOpenIndex] = useState(0); // first item open by default

  const toggleFAQ = (index) => {
    setOpenIndex(openIndex === index ? -1 : index);
  };

  return (
    <section id="faq" className="py-20 md:py-28 bg-slate-900 border-b border-slate-800 text-white relative overflow-hidden">
      {/* Background Ambience */}
      <div className="absolute top-1/2 left-1/3 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-950/70 border border-blue-700/50 text-blue-300 text-xs font-bold uppercase tracking-wider mb-4 shadow-sm">
            <HelpCircle size={14} className="text-blue-400" />
            <span>Got Questions?</span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-tight mb-4">
            Frequently Asked{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-300 to-cyan-300">
              Questions
            </span>
          </h2>

          <p className="text-base sm:text-lg text-slate-400 leading-relaxed">
            Everything you need to know about HEMS HRMS features, employee workflows, payroll calculations, and deployment.
          </p>
        </div>

        {/* Accessible Accordion (Single-item open) */}
        <div className="space-y-3.5">
          {faqs.map((faq, idx) => {
            const isOpen = openIndex === idx;
            const contentId = `faq-answer-${idx}`;
            const buttonId = `faq-button-${idx}`;

            return (
              <div
                key={idx}
                className="bg-slate-950 rounded-2xl border border-slate-800 overflow-hidden transition-all duration-200"
              >
                <button
                  id={buttonId}
                  type="button"
                  onClick={() => toggleFAQ(idx)}
                  aria-expanded={isOpen}
                  aria-controls={contentId}
                  className="w-full text-left py-4 sm:py-5 px-5 sm:px-6 flex items-center justify-between gap-4 focus:outline-none focus:bg-slate-900 transition-colors cursor-pointer"
                >
                  <span className="text-sm sm:text-base font-bold text-white leading-snug">
                    {faq.q}
                  </span>
                  <div
                    className={`w-8 h-8 rounded-full border border-slate-800 flex items-center justify-center shrink-0 transition-transform duration-200 ${
                      isOpen
                        ? 'bg-blue-600 text-white rotate-180 border-blue-500'
                        : 'bg-slate-900 text-slate-400'
                    }`}
                  >
                    <ChevronDown size={16} />
                  </div>
                </button>

                {isOpen && (
                  <div
                    id={contentId}
                    role="region"
                    aria-labelledby={buttonId}
                    className="px-5 sm:px-6 pb-5 pt-1 text-xs sm:text-sm text-slate-400 leading-relaxed border-t border-slate-900 animate-in fade-in duration-200"
                  >
                    <p>{faq.a}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default FAQSection;
