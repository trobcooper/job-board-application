import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Job, Application } from '../types';
import { JobCard } from '../components/JobCard';
import { ListPlus, PlusCircle, AlertCircle, Loader2, Briefcase } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const ManageJobs: React.FC = () => {
  const { user } = useAuth();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [applicantCounts, setApplicantCounts] = useState<{ [jobId: string]: number }>({});
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchRecruiterJobs = async () => {
    setLoading(true);
    setError(null);
    try {
      // First, get recruiter stats to find job counts
      const statsRes = await axios.get('/api/auth/analytics');
      const jobsWithCount = statsRes.data.jobsWithAppCounts || [];
      
      // Separate job ids and counts
      const countsMap: { [key: string]: number } = {};
      jobsWithCount.forEach((item: any) => {
        countsMap[item._id] = item.applicationsCount || 0;
      });
      setApplicantCounts(countsMap);

      // Fetch all jobs, then filter by recruiterId
      const jobsRes = await axios.get('/api/jobs', { params: { limit: 100 } });
      const filtered = jobsRes.data.jobs.filter((j: Job) => j.recruiterId === user?._id);
      setJobs(filtered);
    } catch (err: any) {
      console.error(err);
      setError('Failed to fetch your posted job listings.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchRecruiterJobs();
    }
  }, [user]);

  const handleDeleteJob = async (jobId: string) => {
    if (!window.confirm('Are you absolutely sure you want to delete this job listing? This will permanently remove all applicant histories.')) {
      return;
    }

    try {
      await axios.delete(`/api/jobs/${jobId}`);
      // Filter out deleted
      setJobs(prev => prev.filter(j => j._id !== jobId));
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error deleting job.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-2">
          <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
          <span className="text-sm text-neutral-400 font-semibold font-mono">Fetching your listings...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-neutral-50 min-h-screen py-10 leading-relaxed" id="manage-jobs-page">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Page title */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-black text-neutral-900 leading-none">
              Your Posted Openings
            </h1>
            <p className="text-sm text-neutral-500 font-semibold mt-2">
              Browse, update, or remove active listings and verify incoming talent pools.
            </p>
          </div>

          <Link
            to="/post-job"
            className="px-5 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm rounded-xl shadow-sm transition flex items-center gap-1.5"
            id="btn-post-job-sh"
          >
            <PlusCircle className="w-4.5 h-4.5" />
            <span>Post a New Job</span>
          </Link>
        </div>

        {error && (
          <div className="mb-6 bg-rose-50 border border-rose-100 rounded-xl p-4 flex gap-2.5 text-sm text-rose-800 font-semibold">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {jobs.length === 0 ? (
          <div className="bg-white rounded-2xl border border-neutral-100 p-12 text-center shadow-sm max-w-2xl mx-auto mt-6">
            <Briefcase className="w-12 h-12 text-neutral-350 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-neutral-800">No Positions Posted</h3>
            <p className="text-sm text-neutral-500 mt-1 max-w-sm mx-auto">
              You haven't listed any employment openings yet. Publish your draft specifications to welcome incoming applications!
            </p>
            <Link
              to="/post-job"
              className="mt-5 inline-flex items-center gap-1.5 px-5 py-2.5 bg-neutral-900 text-white hover:bg-neutral-800 text-xs font-semibold rounded-lg shadow-sm transition"
            >
              <PlusCircle className="w-4 h-4" /> Get Started Now
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" id="recruiter-jobs-grid">
            <AnimatePresence>
              {jobs.map((job) => (
                <JobCard
                  key={job._id}
                  job={job}
                  isRecruiterView={true}
                  applicantCount={applicantCounts[job._id] || 0}
                  onDelete={handleDeleteJob}
                />
              ))}
            </AnimatePresence>
          </div>
        )}

      </div>
    </div>
  );
};
