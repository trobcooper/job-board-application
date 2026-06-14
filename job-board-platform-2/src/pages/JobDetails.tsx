import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Job, Application } from '../types';
import { MapPin, DollarSign, Calendar, Clock, Briefcase, ChevronLeft, Send, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { motion } from 'motion/react';

export const JobDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, token } = useAuth();

  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [appliedStatus, setAppliedStatus] = useState<string | null>(null);
  const [applying, setApplying] = useState(false);
  const [applyMessage, setApplyMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    const fetchJobDetails = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await axios.get(`/api/jobs/${id}`);
        setJob(response.data);

        // If user is seeker and logged in, check if they already applied
        if (user && user.role === 'job_seeker' && token) {
          const myAppsRes = await axios.get('/api/applications/my');
          const myApps: Application[] = myAppsRes.data;
          const matchingApp = myApps.find(app => app.jobId === id);
          if (matchingApp) {
            setAppliedStatus(matchingApp.status);
          }
        }
      } catch (err: any) {
        console.error(err);
        setError('Failed to load job listing details. The post may have been removed.');
      } finally {
        setLoading(false);
      }
    };

    fetchJobDetails();
  }, [id, user, token]);

  const handleApply = async () => {
    if (!user) {
      navigate('/login');
      return;
    }

    if (user.role !== 'job_seeker') {
      setApplyMessage({
        type: 'error',
        text: 'Only Job Seekers are authorized to submit applications for listed roles.'
      });
      return;
    }

    setApplying(true);
    setApplyMessage(null);
    try {
      const response = await axios.post('/api/applications', { jobId: id });
      setApplyMessage({
        type: 'success',
        text: response.data.message || 'your application has been recorded successfully!'
      });
      setAppliedStatus('Pending');
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Failed to submit application. Please try again.';
      setApplyMessage({ type: 'error', text: msg });
    } finally {
      setApplying(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Selected': return 'text-green-700 bg-green-50 border-green-200';
      case 'Shortlisted': return 'text-emerald-700 bg-emerald-50 border-emerald-200';
      case 'Rejected': return 'text-rose-700 bg-rose-50 border-rose-200';
      default: return 'text-amber-700 bg-amber-50 border-amber-200';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center">
        <div className="text-center flex flex-col items-center gap-2">
          <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
          <span className="text-sm text-neutral-400 font-semibold font-mono">Retrieving job file...</span>
        </div>
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center leading-relaxed">
        <div className="bg-white border rounded-2xl p-8 shadow-sm">
          <AlertCircle className="w-12 h-12 text-rose-500 mx-auto mb-3" />
          <h2 className="text-xl font-bold text-neutral-900 mb-2">Error loading job posting</h2>
          <p className="text-neutral-500 mb-5">{error || 'Job not found'}</p>
          <Link to="/" className="inline-flex items-center gap-1.5 px-4 py-2 bg-neutral-900 text-white rounded-lg text-sm font-semibold transition hover:bg-neutral-800">
            <ChevronLeft className="w-4 h-4" /> Back to listings
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-neutral-50 min-h-screen py-10 leading-relaxed" id="job-details-page">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        
        {/* Back navigation */}
        <Link to="/" className="inline-flex items-center gap-1.5 text-xs font-bold text-neutral-500 hover:text-neutral-900 transition mb-6" id="back-to-jobs">
          <ChevronLeft className="w-4.5 h-4.5" />
          <span>Back to Job Board</span>
        </Link>

        {/* Header Block */}
        <div className="bg-white rounded-2xl border border-neutral-100 p-6 md:p-8 shadow-sm mb-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold bg-indigo-50 text-indigo-700 uppercase tracking-wider mb-2.5">
                {job.category}
              </span>
              <h1 className="text-2xl md:text-3.5xl font-black text-neutral-900 leading-tight">
                {job.title}
              </h1>
              <p className="text-base font-semibold text-indigo-600 mt-1">{job.company}</p>
            </div>

            {/* Application CTAs */}
            <div>
              {appliedStatus ? (
                <div className={`px-4 py-2.5 rounded-xl border text-xs font-bold font-sans flex items-center gap-1.5 ${getStatusColor(appliedStatus)}`}>
                  <CheckCircle className="w-4 h-4" />
                  <span>Applied ({appliedStatus})</span>
                </div>
              ) : user?.role === 'recruiter' ? (
                <Link
                  to={`/applicants/job/${job._id}`}
                  className="px-5 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm rounded-xl shadow-sm transition"
                >
                  View Applicants
                </Link>
              ) : (
                <button
                  onClick={handleApply}
                  disabled={applying}
                  className="px-6 py-3 bg-neutral-900 hover:bg-neutral-800 disabled:bg-neutral-400 text-white font-semibold text-sm rounded-xl shadow-sm transition inline-flex items-center gap-1.5"
                >
                  {applying ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4.5 h-4.5" />
                  )}
                  <span>Apply Now</span>
                </button>
              )}
            </div>
          </div>

          {/* Quick stats grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8 border-t border-neutral-100 pt-6 text-sm">
            <div className="flex items-center gap-2">
              <MapPin className="w-5 h-5 text-neutral-400" />
              <div>
                <div className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider leading-none">Location</div>
                <div className="font-semibold text-neutral-700 mt-0.5">{job.location}</div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-neutral-400" />
              <div>
                <div className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider leading-none">Salary Range</div>
                <div className="font-semibold text-neutral-700 mt-0.5">{job.salary}</div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-neutral-400" />
              <div>
                <div className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider leading-none">Experience</div>
                <div className="font-semibold text-neutral-700 mt-0.5">{job.experienceRequired}</div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-neutral-400" />
              <div>
                <div className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider leading-none">Date Posted</div>
                <div className="font-semibold text-neutral-700 mt-0.5">
                  {new Date(job.createdDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                </div>
              </div>
            </div>
          </div>
        </div>

        {applyMessage && (
          <div
            className={`mb-6 p-4 rounded-xl border text-sm font-semibold flex items-start gap-2.5 ${
              applyMessage.type === 'success'
                ? 'bg-green-50 border-green-200 text-green-800'
                : 'bg-rose-50 border-rose-200 text-rose-800'
            }`}
          >
            {applyMessage.type === 'success' ? (
              <CheckCircle className="w-5 h-5 shrink-0 mt-0.5 text-green-500" />
            ) : (
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-rose-500" />
            )}
            <span>{applyMessage.text}</span>
          </div>
        )}

        {/* Detailed Description */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 bg-white rounded-2xl border border-neutral-100 p-6 md:p-8 shadow-sm">
            <h2 className="text-lg font-bold text-neutral-900 border-b border-neutral-100 pb-3 mb-4 uppercase tracking-wide">
              Job Description
            </h2>
            <div className="text-sm text-neutral-600 leading-relaxed space-y-4 whitespace-pre-wrap">
              {job.description}
            </div>
          </div>

          {/* Sidebar Skills Requirements */}
          <div className="md:col-span-1 bg-white rounded-2xl border border-neutral-100 p-6 shadow-sm self-start">
            <h3 className="text-sm font-bold text-neutral-900 uppercase tracking-wide mb-4 border-b border-neutral-100 pb-2">
              Required Skills
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {job.skillsRequired.map((skill, idx) => (
                <span
                  key={idx}
                  className="px-2.5 py-1 bg-neutral-50 border border-neutral-150 text-neutral-700 text-xs font-semibold rounded-md"
                >
                  {skill}
                </span>
              ))}
            </div>

            {/* Quick Warning Block */}
            <div className="bg-amber-50 border border-amber-100 rounded-xl p-3.5 mt-6 text-[11px] text-amber-800 leading-relaxed">
              <div className="flex gap-1.5 items-center font-bold mb-1">
                <AlertCircle className="w-4 h-4 text-amber-600" />
                <span>Verification Disclaimer</span>
              </div>
              Applying triggers a direct sync of your platform skills profile and verified curriculum vitae link directly into the recruiter's operational log. Keep details accurate.
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
