import React from 'react';
import { Link } from 'react-router-dom';
import { Job } from '../types';
import { MapPin, DollarSign, Calendar, Clock, Edit3, Trash2, Users2, ChevronRight } from 'lucide-react';
import { motion } from 'motion/react';

interface JobCardProps {
  job: Job;
  isRecruiterView?: boolean;
  onDelete?: (id: string) => void;
  applicantCount?: number;
}

export const JobCard: React.FC<JobCardProps> = ({ job, isRecruiterView = false, onDelete, applicantCount }) => {
  const formattedDate = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    } catch {
      return 'Recently';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      whileHover={{ y: -4, boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.05), 0 8px 10px -6px rgba(0, 0, 0, 0.05)' }}
      transition={{ duration: 0.2 }}
      className="bg-white rounded-2xl border border-neutral-100 p-6 flex flex-col justify-between transition-all"
      id={`job-card-${job._id}`}
    >
      <div>
        {/* Top Badges */}
        <div className="flex justify-between items-start gap-4 mb-4">
          <div>
            <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold bg-indigo-50 text-indigo-700 uppercase tracking-wider mb-2">
              {job.category || 'Tech'}
            </span>
            <h3 className="text-lg font-bold text-neutral-900 leading-snug hover:text-indigo-600 transition truncate max-w-[200px]" title={job.title}>
              {job.title}
            </h3>
            <p className="text-sm font-semibold text-neutral-500">{job.company}</p>
          </div>
          
          <span className="inline-flex items-center text-xs font-mono font-medium text-neutral-450 bg-neutral-100 px-2 py-1 rounded">
            <Clock className="w-3.5 h-3.5 mr-1" />
            {job.experienceRequired}
          </span>
        </div>

        {/* Short details */}
        <div className="grid grid-cols-2 gap-3 mb-4 text-xs font-medium text-neutral-600">
          <div className="flex items-center gap-1.5 min-w-0">
            <MapPin className="w-4 h-4 text-neutral-400 shrink-0" />
            <span className="truncate">{job.location}</span>
          </div>
          <div className="flex items-center gap-1.5 min-w-0">
            <DollarSign className="w-4 h-4 text-neutral-400 shrink-0" />
            <span className="truncate">{job.salary}</span>
          </div>
        </div>

        {/* Skills needed */}
        <div className="flex flex-wrap gap-1.5 mb-5">
          {job.skillsRequired.slice(0, 4).map((skill, index) => (
            <span
              key={index}
              className="px-2 py-0.5 bg-neutral-50 border border-neutral-100 text-neutral-650 text-[10px] font-semibold rounded"
            >
              {skill}
            </span>
          ))}
          {job.skillsRequired.length > 4 && (
            <span className="text-[10px] font-semibold text-neutral-450 self-center">
              +{job.skillsRequired.length - 4} more
            </span>
          )}
        </div>
      </div>

      <div className="border-t border-neutral-100 pt-4 mt-auto">
        {isRecruiterView ? (
          <div className="flex items-center justify-between gap-2" id="job-card-recruiter-controls">
            <Link
              to={`/applicants/job/${job._id}`}
              className="flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 px-3 py-2 rounded-lg transition"
            >
              <Users2 className="w-4 h-4" />
              <span>Applicants ({applicantCount !== undefined ? applicantCount : 'View'})</span>
            </Link>

            <div className="flex items-center gap-1">
              <Link
                to={`/edit-job/${job._id}`}
                className="p-1.5 text-neutral-500 hover:text-indigo-650 hover:bg-neutral-50 rounded-lg transition"
                title="Edit Job Post"
                id={`btn-edit-job-${job._id}`}
              >
                <Edit3 className="w-4.5 h-4.5" />
              </Link>
              {onDelete && (
                <button
                  onClick={() => onDelete(job._id)}
                  className="p-1.5 text-neutral-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                  title="Remove Listing"
                  id={`btn-delete-job-${job._id}`}
                >
                  <Trash2 className="w-4.5 h-4.5" />
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between" id="job-card-candidate-controls">
            <span className="text-[10px] text-neutral-400 flex items-center gap-1 font-medium">
              <Calendar className="w-3.5 h-3.5" />
              {formattedDate(job.createdDate)}
            </span>
            
            <Link
              to={`/job/${job._id}`}
              className="inline-flex items-center gap-1 text-xs font-bold text-neutral-900 hover:text-indigo-600 group transition"
            >
              <span>View details</span>
              <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>
        )}
      </div>
    </motion.div>
  );
};
