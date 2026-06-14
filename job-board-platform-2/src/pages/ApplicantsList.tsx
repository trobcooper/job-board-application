import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { Job, Application } from '../types';
import { Mail, Phone, FileText, CheckCircle, AlertCircle, Loader2, RefreshCw, ChevronLeft, Github, Linkedin, ClipboardList } from 'lucide-react';
import { motion } from 'motion/react';

export const ApplicantsList: React.FC = () => {
  const { jobId } = useParams<{ jobId: string }>();

  const [job, setJob] = useState<Job | null>(null);
  const [applicants, setApplicants] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const fetchApplicants = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.get(`/api/applications/job/${jobId}`);
      setJob(response.data.job);
      setApplicants(response.data.applicants);
    } catch (err: any) {
      console.error(err);
      setError('Failed to fetch the applicants for this position.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (jobId) {
      fetchApplicants();
    }
  }, [jobId]);

  const handleStatusChange = async (appId: string, newStatus: string) => {
    setUpdatingId(appId);
    try {
      await axios.put(`/api/applications/${appId}/status`, { status: newStatus });
      
      // Update local state smoothly
      setApplicants(prev => {
        return prev.map(app => {
          if (app._id === appId) {
            return { ...app, status: newStatus as any };
          }
          return app;
        });
      });
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to update application status.');
    } finally {
      setUpdatingId(null);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Selected':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'Shortlisted':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'Rejected':
        return 'bg-rose-100 text-rose-800 border-rose-200';
      default:
        return 'bg-amber-100 text-amber-800 border-amber-200';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-2">
          <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
          <span className="text-sm text-neutral-400 font-semibold font-mono">Retrieving applicants logs...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-neutral-50 min-h-screen py-10 leading-relaxed" id="applicants-list-page">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        
        {/* Back Link */}
        <Link to="/manage-jobs" className="inline-flex items-center gap-1.5 text-xs font-bold text-neutral-500 hover:text-neutral-900 transition mb-6">
          <ChevronLeft className="w-4.5 h-4.5" />
          <span>Back to Management Board</span>
        </Link>

        {error && (
          <div className="bg-rose-50 border border-rose-150 p-4 rounded-xl text-xs text-rose-800 font-semibold flex gap-2 mb-6">
            <AlertCircle className="w-5 h-5" />
            <span>{error}</span>
          </div>
        )}

        {/* Job opening header summary */}
        {job && (
          <div className="bg-white rounded-2xl border border-neutral-100 p-6 md:p-8 shadow-sm mb-8">
            <div className="flex justify-between items-start">
              <div>
                <span className="text-xs font-bold font-mono text-indigo-600 uppercase tracking-widest">{job.category}</span>
                <h1 className="text-2xl md:text-3.5xl font-black text-neutral-900 mt-1 leading-tight">
                  Applicants for "{job.title}"
                </h1>
                <p className="text-sm text-neutral-500 font-semibold mt-1.5">{job.company} · {job.location}</p>
              </div>
              <span className="text-xs font-bold px-3 py-1.5 bg-neutral-100 border border-neutral-200 rounded-xl text-neutral-600">
                {applicants.length} Total Applicants
              </span>
            </div>
          </div>
        )}

        {/* Applicants logs stack */}
        {applicants.length === 0 ? (
          <div className="bg-white rounded-2xl border border-neutral-100 p-12 text-center shadow-sm text-neutral-500">
            <ClipboardList className="w-12 h-12 text-neutral-300 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-neutral-800">No Applications Yet</h3>
            <p className="text-sm text-neutral-400 mt-1">
              Active candidates will show up here right when they submit their qualification credentials on the board.
            </p>
          </div>
        ) : (
          <div className="space-y-6" id="candidates-stack">
            {applicants.map((app) => {
              const u = app.userDetails;
              if (!u) return null;
              
              const pd = u.profileDetails || {};

              return (
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  key={app._id}
                  className="bg-white rounded-2xl border border-neutral-100 p-6 shadow-sm flex flex-col md:flex-row gap-6 justify-between items-stretch"
                >
                  {/* Candidate Profile Info */}
                  <div className="flex-1 space-y-4">
                    <div>
                      <div className="flex items-center gap-3">
                        <h2 className="text-lg font-bold text-neutral-900 leading-none">{u.name}</h2>
                        {pd.title && (
                          <span className="text-xs text-neutral-500 font-semibold">· {pd.title}</span>
                        )}
                      </div>
                      
                      <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-neutral-500 mt-2">
                        <span className="flex items-center gap-1.5">
                          <Mail className="w-4 h-4 text-neutral-450" /> {u.email}
                        </span>
                        {pd.phone && (
                          <span className="flex items-center gap-1.5">
                            <Phone className="w-4 h-4 text-neutral-450" /> {pd.phone}
                          </span>
                        )}
                      </div>
                    </div>

                    {pd.bio && (
                      <p className="text-xs text-neutral-600 italic border-l-2 border-neutral-200 pl-3.5 leading-relaxed">
                        "{pd.bio}"
                      </p>
                    )}

                    {/* Resume / Portfolio Link */}
                    <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                      {u.resumeUrl ? (
                        <a
                          href={u.resumeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-neutral-900 text-white hover:bg-neutral-800 rounded-lg font-bold transition shadow-sm hover:shadow"
                        >
                          <FileText className="w-4 h-4" />
                          <span>View Resume (PDF)</span>
                        </a>
                      ) : (
                        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-neutral-100 rounded-lg text-neutral-5 ring-1 ring-neutral-200">
                          <FileText className="w-4 h-4 text-neutral-450" />
                          <span className="italic">No CV Uploaded</span>
                        </div>
                      )}

                      {pd.github && (
                        <a
                          href={pd.github}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 p-1.5 border border-neutral-250 hover:bg-neutral-50 rounded-lg text-neutral-600 hover:text-neutral-900 transition"
                          title="GitHub Project Hub"
                        >
                          <Github className="w-4 h-4" />
                        </a>
                      )}

                      {pd.linkedin && (
                        <a
                          href={pd.linkedin}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 p-1.5 border border-neutral-250 hover:bg-neutral-50 rounded-lg text-neutral-600 hover:text-neutral-900 transition"
                          title="LinkedIn Verification"
                        >
                          <Linkedin className="w-4 h-4" />
                        </a>
                      )}
                    </div>

                    {/* Candidate Verified Skills tags */}
                    <div>
                      <div className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest mb-1.5">Candidate Skills Profile</div>
                      <div className="flex flex-wrap gap-1">
                        {u.skills.length === 0 ? (
                          <span className="text-[10px] text-neutral-450 italic">No technology tags listed.</span>
                        ) : (
                          u.skills.map((skill, index) => (
                            <span
                              key={index}
                              className="px-2 py-0.5 bg-neutral-50 border border-neutral-100 text-neutral-700 text-[10px] font-semibold rounded"
                            >
                              {skill}
                            </span>
                          ))
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Actions & Status Pipeline */}
                  <div className="w-full md:w-52 border-t md:border-t-0 md:border-l border-neutral-100 pt-5 md:pt-0 md:pl-5 flex flex-row md:flex-col justify-between md:justify-center gap-4 shrink-0 self-center">
                    <div>
                      <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-widest mb-1.5">Current Status</label>
                      <span className={`px-2.5 py-1 rounded-md text-xs font-bold border ${getStatusBadge(app.status)}`}>
                        {app.status}
                      </span>
                    </div>

                    <div className="space-y-1">
                      <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-widest mb-1.5">Configure Action</label>
                      <select
                        value={app.status}
                        disabled={updatingId === app._id}
                        onChange={(e) => handleStatusChange(app._id, e.target.value)}
                        className="w-full text-xs font-semibold bg-neutral-50 border border-neutral-200 outline-none p-2 rounded-lg focus:border-indigo-500 transition disabled:opacity-50"
                      >
                        <option value="Pending">Pending Review</option>
                        <option value="Shortlisted">Shortlist Candidate</option>
                        <option value="Selected">Accept & Hire</option>
                        <option value="Rejected">Reject Application</option>
                      </select>
                      {updatingId === app._id && (
                        <span className="text-[9px] font-semibold text-neutral-450 flex items-center gap-1 mt-1 justify-end font-mono">
                          <RefreshCw className="w-3 h-3 animate-spin text-indigo-650" /> Saving pipeline...
                        </span>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}

      </div>
    </div>
  );
};
