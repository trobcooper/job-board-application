import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Briefcase, ListPlus, LayoutDashboard, Save, Loader2, AlertCircle, CheckCircle, ChevronLeft } from 'lucide-react';
import { motion } from 'motion/react';

export const PostJob: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const isEditMode = !!id;

  const [title, setTitle] = useState('');
  const [company, setCompany] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [salary, setSalary] = useState('');
  const [skillsRequired, setSkillsRequired] = useState('');
  const [experienceRequired, setExperienceRequired] = useState('0-2 Years');
  const [category, setCategory] = useState('Frontend');

  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const categories = ['Frontend', 'Backend', 'Full Stack', 'Mobile', 'DevOps', 'Data Science', 'AI/ML', 'Design', 'Product', 'Other'];
  const experienceOptions = ['0-2 Years', '3-5 Years', '5+ Years'];

  useEffect(() => {
    if (isEditMode) {
      const fetchJob = async () => {
        setLoading(true);
        try {
          const response = await axios.get(`/api/jobs/${id}`);
          const job = response.data;
          
          setTitle(job.title);
          setCompany(job.company);
          setDescription(job.description);
          setLocation(job.location);
          setSalary(job.salary);
          setSkillsRequired(job.skillsRequired.join(', '));
          setExperienceRequired(job.experienceRequired);
          setCategory(job.category || 'Frontend');
        } catch (error) {
          console.error(error);
          setFeedback({ type: 'error', text: 'Error retrieving job details for editing.' });
        } finally {
          setLoading(false);
        }
      };
      fetchJob();
    }
  }, [id, isEditMode]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !company || !description || !location || !salary || !skillsRequired) {
      setFeedback({ type: 'error', text: 'Please fill in all requested fields.' });
      return;
    }

    setSubmitting(true);
    setFeedback(null);

    // Parse comma-separated skills
    const skillsArray = skillsRequired
      .split(',')
      .map(s => s.trim())
      .filter(Boolean);

    try {
      if (isEditMode) {
        await axios.put(`/api/jobs/${id}`, {
          title,
          company,
          description,
          location,
          salary,
          skillsRequired: skillsArray,
          experienceRequired,
          category
        });
        setFeedback({ type: 'success', text: 'Job information updated successfully!' });
      } else {
        await axios.post('/api/jobs', {
          title,
          company,
          description,
          location,
          salary,
          skillsRequired: skillsArray,
          experienceRequired,
          category
        });
        setFeedback({ type: 'success', text: 'New job has been posted successfully!' });
        // Reset states
        setTitle('');
        setCompany('');
        setDescription('');
        setLocation('');
        setSalary('');
        setSkillsRequired('');
      }
      
      // Delay navigation slightly to let user see success
      setTimeout(() => {
        navigate('/manage-jobs');
      }, 1500);

    } catch (err: any) {
      console.error(err);
      const msg = err.response?.data?.message || 'Error occurred during job submission.';
      setFeedback({ type: 'error', text: msg });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center">
        <div className="text-center flex flex-col items-center gap-2">
          <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
          <span className="text-sm text-neutral-400 font-semibold font-mono">Loading job specifications...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-neutral-50 min-h-screen py-10 leading-relaxed" id="post-job-page">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        
        {/* Navigation Shortcut */}
        <Link to="/manage-jobs" className="inline-flex items-center gap-1.5 text-xs font-bold text-neutral-500 hover:text-neutral-900 transition mb-6">
          <ChevronLeft className="w-4.5 h-4.5" />
          <span>Back to Management Board</span>
        </Link>

        <div className="bg-white rounded-2xl border border-neutral-100 p-6 md:p-8 shadow-sm">
          <div className="flex items-center gap-3 border-b border-neutral-100 pb-4 mb-6">
            <span className="p-2.5 bg-indigo-50 text-indigo-700 rounded-xl">
              <Briefcase className="w-6 h-6" />
            </span>
            <div>
              <h1 className="text-xl font-bold text-neutral-900">
                {isEditMode ? 'Edit Listing Specifications' : 'Post an Open Employment Position'}
              </h1>
              <p className="text-xs text-neutral-500 font-medium">Configure detailed technical requirements and target compensations.</p>
            </div>
          </div>

          {feedback && (
            <div
              className={`mb-6 p-4 rounded-xl border text-sm font-semibold flex items-start gap-2.5 ${
                feedback.type === 'success'
                  ? 'bg-green-50 border-green-200 text-green-800'
                  : 'bg-rose-50 border-rose-200 text-rose-800'
              }`}
            >
              {feedback.type === 'success' ? (
                <CheckCircle className="w-5 h-5 shrink-0 mt-0.5 text-green-500" />
              ) : (
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-rose-500" />
              )}
              <span>{feedback.text}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5" id="job-post-form">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-bold text-neutral-450 uppercase tracking-wider mb-1.5">
                  Job Position Title
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Senior Frontend Architect"
                  className="w-full px-3 py-2.5 bg-neutral-50 border border-neutral-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 rounded-xl text-sm font-medium transition"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-neutral-450 uppercase tracking-wider mb-1.5">
                  Hiring Company / Agency Name
                </label>
                <input
                  type="text"
                  required
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="e.g. Vercel Inc."
                  className="w-full px-3 py-2.5 bg-neutral-50 border border-neutral-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 rounded-xl text-sm font-medium transition"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-neutral-450 uppercase tracking-wider mb-1.5">
                  Employment Location
                </label>
                <input
                  type="text"
                  required
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. San Francisco, CA / Hybrid"
                  className="w-full px-3 py-2.5 bg-neutral-50 border border-neutral-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 rounded-xl text-sm font-medium transition"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-neutral-450 uppercase tracking-wider mb-1.5">
                  Est. Salary Compensation Range
                </label>
                <input
                  type="text"
                  required
                  value={salary}
                  onChange={(e) => setSalary(e.target.value)}
                  placeholder="e.g. $120,000 - $145,000"
                  className="w-full px-3 py-2.5 bg-neutral-50 border border-neutral-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 rounded-xl text-sm font-medium transition"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-neutral-450 uppercase tracking-wider mb-1.5">
                  Experience Requirement Level
                </label>
                <select
                  value={experienceRequired}
                  onChange={(e) => setExperienceRequired(e.target.value)}
                  className="w-full px-3 py-2.5 bg-neutral-50 border border-neutral-200 focus:border-indigo-500 rounded-xl text-sm font-semibold transition"
                >
                  {experienceOptions.map(opt => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-neutral-450 uppercase tracking-wider mb-1.5">
                  Employment Discipline Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2.5 bg-neutral-50 border border-neutral-200 focus:border-indigo-500 rounded-xl text-sm font-semibold transition"
                >
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-neutral-450 uppercase tracking-wider mb-1.5">
                Technical Skills Required (Comma-separated list)
              </label>
              <input
                type="text"
                required
                value={skillsRequired}
                onChange={(e) => setSkillsRequired(e.target.value)}
                placeholder="React, TypeScript, Tailwind, REST APIs, Git"
                className="w-full px-3 py-2.5 bg-neutral-50 border border-neutral-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 rounded-xl text-sm font-medium transition"
              />
              <span className="text-[10px] text-neutral-400 mt-1 font-medium block">Provide skills separated by a comma (e.g. "React, Node.js").</span>
            </div>

            <div>
              <label className="block text-xs font-bold text-neutral-450 uppercase tracking-wider mb-1.5">
                Complete Job Description & Objectives
              </label>
              <textarea
                rows={8}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Outline daily operational cycles, architectural expectations, and necessary qualifications..."
                className="w-full px-3 py-2.5 bg-neutral-50 border border-neutral-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 rounded-xl text-sm font-medium transition"
              />
            </div>

            <div className="flex justify-end gap-3 border-t border-neutral-100 pt-5 mt-4">
              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-semibold text-sm rounded-xl shadow-sm hover:shadow transition flex items-center gap-1.5"
                id="btn-job-submit"
              >
                {submitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Save className="w-4.5 h-4.5" />
                )}
                <span>{isEditMode ? 'Save Specifications' : 'Publish Position'}</span>
              </button>
            </div>
          </form>
        </div>

      </div>
    </div>
  );
};
