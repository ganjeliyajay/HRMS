import React from 'react';
import Navbar from '../../components/landing/Navbar';
import Hero from '../../components/landing/Hero';
import ProblemSolution from '../../components/landing/ProblemSolution';
import Features from '../../components/landing/Features';
import RoleMatrix from '../../components/landing/RoleMatrix';
import ProductShowcase from '../../components/landing/ProductShowcase';
import Workflow from '../../components/landing/Workflow';
import ArchitectureSection from '../../components/landing/ArchitectureSection';
import CompetitorComparison from '../../components/landing/CompetitorComparison';
import AdvantagesSection from '../../components/landing/AdvantagesSection';
import FutureScope from '../../components/landing/FutureScope';
import FinalCTA from '../../components/landing/FinalCTA';
import Footer from '../../components/landing/Footer';

const LandingPage = () => {
  return (
    <div className="min-h-screen bg-white text-gray-900 selection:bg-blue-600 selection:text-white flex flex-col w-full overflow-x-hidden">
      <Navbar />
      <main className="flex-1">
        {/* 1. Hero & Sample Workspace Preview */}
        <Hero />

        {/* 2. Real-World HR Problems & Mapped Solutions */}
        <ProblemSolution />

        {/* 3. Complete Verified Feature Suite */}
        <Features />

        {/* 4. Role Matrix: Admin vs Employee Experience */}
        <RoleMatrix />

        {/* 5. Interactive Workspace Showcase */}
        <ProductShowcase />

        {/* 6. System Execution Workflow */}
        <Workflow />

        {/* 7. MERN Technical Architecture & Stack */}
        <ArchitectureSection />

        {/* 8. HRMS Competitor Comparison (BambooHR, Zoho People, Keka, OrangeHRM, Frappe, PeopleStrong) */}
        <CompetitorComparison />

        {/* 9. Why Choose HEMS HRMS (Verified Advantages) */}
        <AdvantagesSection />

        {/* 10. Honest Limitations & Future Scope Roadmap */}
        <FutureScope />

        {/* 11. Final Call to Action */}
        <FinalCTA />
      </main>
      <Footer />
    </div>
  );
};

export default LandingPage;
