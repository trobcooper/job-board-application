import React from 'react';
import { Briefcase } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-white border-t border-neutral-100 py-10 text-neutral-800 tracking-wide mt-auto" id="app-footer">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-1 flex flex-col gap-3">
            <div className="flex items-center gap-2 font-bold text-lg text-neutral-900" id="footer-brand">
              <span className="p-1.5 bg-neutral-900 text-white rounded flex items-center justify-center">
                <Briefcase className="w-4 h-4" />
              </span>
              <span>Talent<span className="text-indigo-600">Sync</span></span>
            </div>
            <p className="text-xs text-neutral-500 leading-relaxed max-w-xs">
              Aligning top-tier engineers with modern enterprises. A highly structured platform for recruitment operations and career trajectory tracking.
            </p>
          </div>
          
          <div>
            <h4 className="text-xs font-bold text-neutral-900 uppercase tracking-wider mb-3">For Candidates</h4>
            <ul className="space-y-2 text-xs text-neutral-500">
              <li><span className="hover:text-indigo-600 cursor-pointer transition">Browse Positions</span></li>
              <li><span className="hover:text-indigo-600 cursor-pointer transition">Application Tracker</span></li>
              <li><span className="hover:text-indigo-600 cursor-pointer transition">Curriculum Vitae Setup</span></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold text-neutral-900 uppercase tracking-wider mb-3">For Recruiters</h4>
            <ul className="space-y-2 text-xs text-neutral-500">
              <li><span className="hover:text-indigo-600 cursor-pointer transition">Talent Search</span></li>
              <li><span className="hover:text-indigo-600 cursor-pointer transition">List a Job Offer</span></li>
              <li><span className="hover:text-indigo-600 cursor-pointer transition">Recruitment Dashboard</span></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold text-neutral-900 uppercase tracking-wider mb-3">Legal & Standard</h4>
            <ul className="space-y-2 text-xs text-neutral-500">
              <li><span className="hover:text-indigo-600 cursor-pointer transition">Privacy Standards</span></li>
              <li><span className="hover:text-indigo-600 cursor-pointer transition">Terms & Agreements</span></li>
              <li><span className="text-neutral-400 font-mono">v1.2.0-LTS</span></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-neutral-100 mt-8 pt-6 flex flex-col sm:flex-row justify-between items-center text-xs text-neutral-400">
          <p>© 2026 TalentSync Inc. All rights reserved.</p>
          <div className="flex gap-4 mt-2 sm:mt-0 font-semibold text-neutral-500">
            <span className="hover:text-neutral-900 cursor-pointer">Support</span>
            <span>·</span>
            <span className="hover:text-neutral-900 cursor-pointer">API Specs</span>
            <span>·</span>
            <span className="hover:text-neutral-900 cursor-pointer">System Status</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
