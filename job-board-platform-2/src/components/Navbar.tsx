import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Briefcase, User, LogOut, PlusCircle, LayoutDashboard, ListPlus, Menu, X } from 'lucide-react';

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setIsOpen(false);
    navigate('/login');
  };

  const isActive = (path: string) => location.pathname === path;

  const linkClass = (path: string) =>
    `px-4 py-2 rounded-lg text-sm font-medium transition-all duration-150 ${
      isActive(path)
        ? 'bg-neutral-900 text-white shadow-sm font-semibold'
        : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900'
    }`;

  const mobileLinkClass = (path: string) =>
    `block px-4 py-3 rounded-lg text-base font-semibold transition-all duration-150 ${
      isActive(path)
        ? 'bg-neutral-900 text-white'
        : 'text-neutral-600 hover:bg-neutral-100'
    }`;

  return (
    <nav className="bg-white/85 backdrop-blur-md border-b border-neutral-100 sticky top-0 z-50 transition-all duration-250 leading-relaxed" id="app-navbar">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 text-neutral-900 font-bold text-xl tracking-tight" id="nav-brand-logo">
            <span className="p-2 bg-neutral-900 text-white rounded-lg flex items-center justify-center">
              <Briefcase className="w-5 h-5" />
            </span>
            <span>Talent<span className="text-indigo-600">Sync</span></span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-2">
            <Link to="/" className={linkClass('/')} id="nav-link-home">Explore</Link>
            
            {user ? (
              <>
                {user.role === 'job_seeker' ? (
                  <>
                    <Link to="/dashboard" className={linkClass('/dashboard')} id="nav-link-seeker-dash">
                      <span className="flex items-center gap-1.5">
                        <LayoutDashboard className="w-4 h-4" /> My Applications
                      </span>
                    </Link>
                    <Link to="/profile" className={linkClass('/profile')} id="nav-link-seeker-profile">
                      <span className="flex items-center gap-1.5">
                        <User className="w-4 h-4" /> Profile
                      </span>
                    </Link>
                  </>
                ) : (
                  <>
                    <Link to="/dashboard" className={linkClass('/dashboard')} id="nav-link-recruiter-dash">
                      <span className="flex items-center gap-1.5">
                        <LayoutDashboard className="w-4 h-4" /> Recruiter Hub
                      </span>
                    </Link>
                    <Link to="/post-job" className={linkClass('/post-job')} id="nav-link-post-job">
                      <span className="flex items-center gap-1.5">
                        <PlusCircle className="w-4 h-4" /> Post a Job
                      </span>
                    </Link>
                    <Link to="/manage-jobs" className={linkClass('/manage-jobs')} id="nav-link-manage-jobs">
                      <span className="flex items-center gap-1.5">
                        <ListPlus className="w-4 h-4" /> Manage Jobs
                      </span>
                    </Link>
                    <Link to="/profile" className={linkClass('/profile')} id="nav-link-recruiter-profile">
                      <span className="flex items-center gap-1.5">
                        <User className="w-4 h-4" /> Account
                      </span>
                    </Link>
                  </>
                )}

                <div className="h-6 w-px bg-neutral-200 mx-2"></div>

                <div className="flex items-center gap-3">
                  <div className="hidden xl:flex flex-col text-right">
                    <span className="text-xs font-semibold text-neutral-800">{user.name}</span>
                    <span className="text-[10px] text-neutral-400 font-mono capitalize">{user.role.replace('_', ' ')}</span>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="p-2 text-neutral-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all"
                    title="Sign Out"
                    id="btn-logout"
                  >
                    <LogOut className="w-5 h-5" />
                  </button>
                </div>
              </>
            ) : (
              <div className="flex items-center gap-3 ml-4">
                <Link
                  to="/login"
                  className="px-4 py-2 text-sm font-semibold text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100 rounded-lg transition"
                  id="nav-link-login"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm transition"
                  id="nav-link-register"
                >
                  Create Account
                </Link>
              </div>
            )}
          </div>

          {/* Mobile hamburger icon */}
          <div className="flex md:hidden items-center">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 rounded-lg text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100 focus:outline-none transition"
              aria-label="Toggle navigation menu"
              id="btn-mobile-menu"
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer menu */}
      {isOpen && (
        <div className="md:hidden bg-white border-t border-neutral-100 px-4 pt-2 pb-4 space-y-1 shadow-inner animate-in fade-in duration-200" id="mobile-drawer">
          <Link to="/" onClick={() => setIsOpen(false)} className={mobileLinkClass('/')}>Explore Jobs</Link>
          
          {user ? (
            <>
              {user.role === 'job_seeker' ? (
                <>
                  <Link to="/dashboard" onClick={() => setIsOpen(false)} className={mobileLinkClass('/dashboard')}>My Applications</Link>
                  <Link to="/profile" onClick={() => setIsOpen(false)} className={mobileLinkClass('/profile')}>Profile Details</Link>
                </>
              ) : (
                <>
                  <Link to="/dashboard" onClick={() => setIsOpen(false)} className={mobileLinkClass('/dashboard')}>Recruiter Hub</Link>
                  <Link to="/post-job" onClick={() => setIsOpen(false)} className={mobileLinkClass('/post-job')}>Post a Job</Link>
                  <Link to="/manage-jobs" onClick={() => setIsOpen(false)} className={mobileLinkClass('/manage-jobs')}>Manage Jobs</Link>
                  <Link to="/profile" onClick={() => setIsOpen(false)} className={mobileLinkClass('/profile')}>Account Details</Link>
                </>
              )}
              
              <div className="border-t border-neutral-100 my-2 pt-2">
                <div className="px-4 py-2 flex items-center justify-between bg-neutral-55 rounded-lg mb-2">
                  <div>
                    <div className="text-sm font-semibold text-neutral-900">{user.name}</div>
                    <div className="text-xs text-neutral-500 font-mono capitalize">{user.role.replace('_', ' ')}</div>
                  </div>
                </div>
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2 px-4 py-3 rounded-lg text-base font-semibold text-rose-600 hover:bg-rose-50 transition"
                  id="btn-mobile-logout"
                >
                  <LogOut className="w-5 h-5" /> Sign Out
                </button>
              </div>
            </>
          ) : (
            <div className="grid grid-cols-2 gap-2 pt-4 border-t border-neutral-100">
              <Link
                to="/login"
                onClick={() => setIsOpen(false)}
                className="w-full text-center py-2.5 rounded-lg text-sm font-semibold text-neutral-800 bg-neutral-100 hover:bg-neutral-200 transition"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                onClick={() => setIsOpen(false)}
                className="w-full text-center py-2.5 rounded-lg text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 transition"
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
};
