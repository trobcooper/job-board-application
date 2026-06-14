import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Job, Application } from '../types';
import { LayoutDashboard, Users2, Briefcase, FileText, Send, CheckCircle, Clock, AlertCircle, Loader2, ArrowRight, TrendingUp, Sparkles, PlusCircle } from 'lucide-react';
import { motion } from 'motion/react';

export const Dashboard: React.FC = () => {
  const { user, token } = useAuth();
  const navigate = useNavigate();

  const [seekerStats, setSeekerStats] = useState<any>(null);
  const [recruiterStats, setRecruiterStats] = useState<any>(null);
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboardData = async () => {
    setLoading(true);
    setError(null);
    try {
      // Fetch stats based on user role
      if (user?.role === 'recruiter') {
        const statsRes = await axios.get('/api/auth/analytics');
        setRecruiterStats(statsRes.data);
      } else {
        const statsRes = await axios.get('/api/auth/analytics');
        setSeekerStats(statsRes.data);

        const appsRes = await axios.get('/api/applications/my');
        setApplications(appsRes.data);
      }
    } catch (err: any) {
      console.error(err);
      setError('An error occurred while loading your operations metrics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user && token) {
      fetchDashboardData();
    }
  }, [user, token]);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Selected':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'Shortlisted':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200 border-b';
      case 'Rejected':
        return 'bg-rose-100 text-rose-800 border-rose-200';
      default:
        return 'bg-amber-100 text-amber-805 border-amber-200';
    }
  };

  const formattedDate = (dateStr: string) => {
    try {
      return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    } catch {
      return 'N/A';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center">
        <div className="text-center flex flex-col items-center gap-2">
          <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
          <span className="text-sm text-neutral-400 font-semibold font-mono">Synchronizing workspace metrics...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-neutral-50 min-h-screen py-10 leading-relaxed" id="dashboard-hub">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Welcome Headline */}
        <div className="mb-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-2.5xl md:text-3.5xl font-black text-neutral-900 tracking-tight leading-none">
              Welcome back, <span className="text-indigo-600">{user?.name}</span>
            </h1>
            <p className="text-sm font-semibold text-neutral-400 mt-2 font-mono uppercase tracking-widest">
              Account Namespace: {user?.role.replace('_', ' ')}
            </p>
          </div>

          {user?.role === 'recruiter' && (
            <Link
              to="/post-job"
              className="px-5 py-3 bg-neutral-900 hover:bg-neutral-800 text-white font-semibold rounded-xl text-sm transition flex items-center gap-1.5 shadow"
            >
              <PlusCircle className="w-4.5 h-4.5" />
              <span>List a New Job</span>
            </Link>
          )}
        </div>

        {error && (
          <div className="mb-6 bg-rose-50 border border-rose-100 rounded-xl p-4 flex gap-2 text-rose-800 font-semibold text-sm">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* 1. RECRUITER HUB LAYOUT */}
        {user?.role === 'recruiter' && recruiterStats && (
          <div className="space-y-8" id="recruiter-hub-section">
            
            {/* Stats Bento Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6" id="recruiter-bento-grid">
              <div className="bg-white rounded-2xl border border-neutral-100 p-6 shadow-sm flex flex-col justify-between">
                <div>
                  <span className="text-xs font-bold text-neutral-400 uppercase tracking-widest leading-none">Active Postings</span>
                  <p className="text-3xl md:text-4.5xl font-black text-neutral-950 mt-3">{recruiterStats.totalJobs}</p>
                </div>
                <div className="text-[10px] text-indigo-600 mt-4 font-bold flex items-center gap-1">
                  <TrendingUp className="w-3.5 h-3.5" /> Manage listings board
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-neutral-100 p-6 shadow-sm flex flex-col justify-between">
                <div>
                  <span className="text-xs font-bold text-neutral-400 uppercase tracking-widest leading-none">Total Candidates</span>
                  <p className="text-3xl md:text-4.5xl font-black text-neutral-950 mt-3">{recruiterStats.totalApplicants}</p>
                </div>
                <div className="text-[10px] text-emerald-600 mt-4 font-bold flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" /> Synchronized talent pipelines
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-neutral-100 p-6 shadow-sm flex flex-col justify-between">
                <div>
                  <span className="text-xs font-bold text-neutral-400 uppercase tracking-widest leading-none">Awaiting Reviews</span>
                  <p className="text-3xl md:text-4.5xl font-black text-neutral-950 mt-3">{recruiterStats.pendingApps}</p>
                </div>
                <div className="text-[10px] text-amber-600 mt-4 font-bold flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 animate-pulse" /> Pending applicant logs
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-neutral-100 p-6 shadow-sm flex flex-col justify-between">
                <div>
                  <span className="text-xs font-bold text-neutral-400 uppercase tracking-widest leading-none">Selected Teams</span>
                  <p className="text-3xl md:text-4.5xl font-black text-neutral-950 mt-3">{recruiterStats.selectedApps}</p>
                </div>
                <div className="text-[10px] text-green-600 mt-4 font-bold flex items-center gap-1">
                  <CheckCircle className="w-3.5 h-3.5" /> Hired candidate ratios
                </div>
              </div>
            </div>

            {/* Recruiter Advanced Charts Section */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6" id="analytics-section">
              
              {/* Custom SVG Interactive Chart log */}
              <div className="md:col-span-2 bg-white rounded-2xl border border-neutral-100 p-6 shadow-sm">
                <h3 className="text-sm font-bold text-neutral-900 uppercase tracking-wide border-b border-neutral-100 pb-3 mb-6">
                  Applicant Pipeline Analysis (Status Breakdown)
                </h3>
                
                {recruiterStats.totalApplicants === 0 ? (
                  <p className="text-xs text-neutral-400 italic py-10 pr-4">Pipeline currently empty. No applicant charts to process.</p>
                ) : (
                  <div className="space-y-4">
                    {recruiterStats.applicationsByStatus.map((item: any, i: number) => {
                      const totalCount = recruiterStats.totalApplicants || 1;
                      const pct = Math.round((item.value / totalCount) * 100);
                      
                      const barColors = [
                        'bg-amber-400',  // Pending
                        'bg-emerald-400',// Shortlisted
                        'bg-indigo-500', // Selected
                        'bg-red-400'     // Rejected
                      ];

                      return (
                        <div key={i} className="space-y-1.5">
                          <div className="flex justify-between items-center text-xs">
                            <span className="font-bold text-neutral-600">{item.name}</span>
                            <span className="font-mono text-neutral-400 font-bold">{item.value} candidates ({pct}%)</span>
                          </div>
                          
                          <div className="w-full bg-neutral-100 h-3.5 rounded-full overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${pct}%` }}
                              transition={{ duration: 0.6, delay: i * 0.1 }}
                              className={`h-full rounded-full ${barColors[i]}`}
                            />
                          </div>
                        </div>
                      );
                    })}

                    <div className="flex flex-wrap gap-4 pt-4 border-t border-neutral-100 text-xs font-semibold text-neutral-500">
                      <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 bg-amber-400 rounded-full"></span> Pending</div>
                      <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 bg-emerald-400 rounded-full"></span> Shortlisted</div>
                      <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 bg-indigo-550 rounded-full"></span> Selected</div>
                      <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 bg-red-450 rounded-full"></span> Rejected</div>
                    </div>
                  </div>
                )}
              </div>

              {/* Status Stats Summary details */}
              <div className="bg-white rounded-2xl border border-neutral-100 p-6 shadow-sm self-start">
                <h3 className="text-sm font-bold text-neutral-900 uppercase tracking-wide border-b border-neutral-100 pb-3 mb-4">
                  Recruiter Statistics
                </h3>
                
                <div className="space-y-4">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-neutral-500">Total Hired Pipeline Ratio:</span>
                    <span className="font-bold text-indigo-650">
                      {recruiterStats.totalApplicants > 0 
                        ? `${Math.round((recruiterStats.selectedApps / recruiterStats.totalApplicants) * 100)}%` 
                        : '0%'
                      }
                    </span>
                  </div>

                  <div className="flex justify-between items-center text-xs">
                    <span className="text-neutral-500">Shortlisted Ratio:</span>
                    <span className="font-bold text-indigo-650">
                      {recruiterStats.totalApplicants > 0 
                        ? `${Math.round((recruiterStats.shortlistedApps / recruiterStats.totalApplicants) * 100)}%` 
                        : '0%'
                      }
                    </span>
                  </div>

                  <div className="p-3 bg-neutral-50 rounded-xl border border-neutral-100 text-[11px] text-neutral-500 mt-2 leading-relaxed">
                    Verify candidate qualifications. Click on <span className="font-extrabold text-neutral-800">Job Management</span> inside the navbar to review incoming credentials.
                  </div>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* 2. JOB SEEKER HUB LAYOUT */}
        {user?.role === 'job_seeker' && seekerStats && (
          <div className="space-y-8" id="seeker-hub-section">
            
            {/* Seeker stats grid */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4" id="seeker-stats-grid">
              {seekerStats.trackerStats.map((item: any, i: number) => {
                const borderColors = [
                  'border-neutral-100', // Applied
                  'border-amber-100',   // Pending
                  'border-emerald-100', // Shortlisted
                  'border-green-150',   // Selected
                  'border-rose-100'     // Rejected
                ];

                return (
                  <div
                    key={i}
                    className={`bg-white rounded-xl border ${borderColors[i]} p-4 shadow-xs flex flex-col justify-between`}
                  >
                    <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest">{item.status}</span>
                    <div className="flex justify-between items-baseline mt-2">
                      <span className="text-2.5xl font-black text-neutral-950 leading-none">{item.count}</span>
                      <span className={`w-2.5 h-2.5 rounded-full ${item.color}`}></span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Applications timeline rows */}
            <div className="bg-white rounded-2xl border border-neutral-100 shadow-sm p-6 md:p-8">
              <h3 className="text-sm font-bold text-neutral-900 uppercase tracking-wide border-b border-neutral-100 pb-3 mb-6">
                Your Submitted Applications ({applications.length})
              </h3>

              {applications.length === 0 ? (
                <div className="text-center py-10">
                  <FileText className="w-12 h-12 text-neutral-300 mx-auto mb-3" />
                  <p className="text-sm text-neutral-500">You haven't submitted any applications yet.</p>
                  <Link to="/" className="inline-flex items-center gap-1.5 mt-4 px-4 py-2 bg-indigo-650 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold shadow transition">
                    Explore active openings <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm" id="seeker-applications-table">
                    <thead>
                      <tr className="border-b border-neutral-100 text-xs font-bold text-neutral-400 uppercase tracking-wider">
                        <th className="pb-3 min-w-[200px]">Job Position</th>
                        <th className="pb-3 min-w-[150px]">Company</th>
                        <th className="pb-3">Compensation</th>
                        <th className="pb-3">Sub Date</th>
                        <th className="pb-3">Pipeline Status</th>
                        <th className="pb-3 text-right">Details</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-100">
                      {applications.map((app) => {
                        const job = app.jobDetails || {} as Job;
                        return (
                          <tr key={app._id} className="hover:bg-neutral-50/50 transition">
                            <td className="py-4 font-bold text-neutral-900 group">
                              <Link to={`/job/${app.jobId}}`} className="hover:text-indigo-600 transition truncate max-w-[150px] inline-block">
                                {job.title || 'Unknown Position'}
                              </Link>
                            </td>
                            <td className="py-4 text-xs font-bold text-indigo-600 font-sans">{job.company || 'N/A'}</td>
                            <td className="py-4 text-xs font-mono font-semibold text-neutral-650">{job.salary || 'N/A'}</td>
                            <td className="py-4 text-xs text-neutral-400 font-medium">{formattedDate(app.appliedDate)}</td>
                            <td className="py-4">
                              <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadge(app.status)}`}>
                                {app.status}
                              </span>
                            </td>
                            <td className="py-4 text-right">
                              <Link
                                to={`/job/${app.jobId}`}
                                className="inline-flex items-center text-xs font-bold text-indigo-600 hover:text-indigo-700 transition"
                              >
                                View post <ArrowRight className="w-3.5 h-3.5 ml-0.5" />
                              </Link>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

          </div>
        )}

      </div>
    </div>
  );
};
