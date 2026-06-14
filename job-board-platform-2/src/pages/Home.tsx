import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Job, JobCategory, ExperienceLevel } from '../types';
import { JobCard } from '../components/JobCard';
import { Search, MapPin, Briefcase, ChevronLeft, ChevronRight, SlidersHorizontal, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const Home: React.FC = () => {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Search and Filter states
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<JobCategory>('All');
  const [selectedExperience, setSelectedExperience] = useState<ExperienceLevel>('All');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest'>('newest');
  
  // Pagination states
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalJobs, setTotalJobs] = useState(0);

  const categories: JobCategory[] = [
    'All', 'Frontend', 'Backend', 'Full Stack', 'Mobile', 'DevOps', 'Data Science', 'AI/ML', 'Design', 'Product', 'Other'
  ];

  const experiences: ExperienceLevel[] = [
    'All', '0-2 Years', '3-5 Years', '5+ Years'
  ];

  const fetchJobs = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.get('/api/jobs', {
        params: {
          search,
          category: selectedCategory,
          experience: selectedExperience,
          sort: sortBy,
          page,
          limit: 6
        }
      });
      setJobs(response.data.jobs);
      setTotalPages(response.data.totalPages);
      setTotalJobs(response.data.totalJobs);
    } catch (err: any) {
      console.error(err);
      setError('An error occurred while retrieving job listings. Please refresh or update filters.');
    } finally {
      setLoading(false);
    }
  };

  // Fetch when filters or pages change
  useEffect(() => {
    fetchJobs();
  }, [selectedCategory, selectedExperience, sortBy, page]);

  // Debounced search trigger via Form submit
  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchJobs();
  };

  const handleResetFilters = () => {
    setSearch('');
    setSelectedCategory('All');
    setSelectedExperience('All');
    setSortBy('newest');
    setPage(1);
  };

  return (
    <div className="bg-neutral-50 min-h-screen py-10" id="explore-jobs-page">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Hero Section */}
        <div className="text-center max-w-3xl mx-auto mb-10 mt-2">
          <motion.h1
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl sm:text-5xl font-black text-neutral-900 tracking-tight leading-tight"
          >
            Find Your Next <span className="text-indigo-600">Breakthrough</span> Role
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="mt-3 text-neutral-500 font-medium leading-relaxed"
          >
            Connect with industry-disrupting startups and Fortune 500 enterprises. Tailored specifically for elite software execution.
          </motion.p>
        </div>

        {/* Search Bar Block */}
        <form onSubmit={handleSearchSubmit} className="bg-white rounded-2xl border border-neutral-100 shadow-sm p-4 mb-8 max-w-5xl mx-auto" id="jobs-search-form">
          <div className="flex flex-col md:flex-row gap-3">
            <div className="flex-1 relative flex items-center">
              <Search className="absolute left-3.5 w-5 h-5 text-neutral-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Job title, keywords, key skills (e.g., React, TypeScript)..."
                className="w-full pl-11 pr-4 py-3 bg-neutral-50 border border-neutral-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 rounded-xl text-sm font-medium transition"
              />
            </div>
            
            <div className="flex items-center gap-3">
              <button
                type="submit"
                className="w-full md:w-auto px-7 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm rounded-xl shadow-sm hover:shadow transition"
              >
                Search Listings
              </button>
            </div>
          </div>
        </form>

        {/* Filter Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          
          {/* Left Filters Sidebar */}
          <div className="lg:col-span-1 self-start bg-white border border-neutral-100 rounded-2xl p-5 shadow-sm" id="filters-panel">
            <div className="flex justify-between items-center border-b border-neutral-150 pb-3 mb-4">
              <span className="font-bold text-neutral-950 flex items-center gap-2 text-sm uppercase tracking-wider">
                <SlidersHorizontal className="w-4 h-4 text-neutral-500" /> Filters
              </span>
              <button
                onClick={handleResetFilters}
                className="text-xs font-semibold text-neutral-450 hover:text-indigo-600 transition"
              >
                Reset All
              </button>
            </div>

            {/* Category Filter */}
            <div className="mb-6">
              <label className="block text-xs font-bold text-neutral-400 uppercase tracking-widest mb-2.5">Category</label>
              <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => { setSelectedCategory(cat); setPage(1); }}
                    className={`w-full text-left px-3 py-2 rounded-lg text-xs font-semibold transition ${
                      selectedCategory === cat
                        ? 'bg-indigo-50 text-indigo-700 border border-indigo-100'
                        : 'text-neutral-600 hover:bg-neutral-50 border border-transparent'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Experience Level Filter */}
            <div className="mb-6 border-t border-neutral-100 pt-4">
              <label className="block text-xs font-bold text-neutral-400 uppercase tracking-widest mb-2.5">Experience</label>
              <div className="space-y-1.5">
                {experiences.map((exp) => (
                  <button
                    key={exp}
                    type="button"
                    onClick={() => { setSelectedExperience(exp); setPage(1); }}
                    className={`w-full text-left px-3 py-2 rounded-lg text-xs font-semibold transition ${
                      selectedExperience === exp
                        ? 'bg-indigo-50 text-indigo-700 border border-indigo-100'
                        : 'text-neutral-600 hover:bg-neutral-50 border border-transparent'
                    }`}
                  >
                    {exp}
                  </button>
                ))}
              </div>
            </div>

            {/* Sort Order */}
            <div className="border-t border-neutral-100 pt-4">
              <label className="block text-xs font-bold text-neutral-400 uppercase tracking-widest mb-2.5">Sort Date</label>
              <select
                value={sortBy}
                onChange={(e) => { setSortBy(e.target.value as any); setPage(1); }}
                className="w-full bg-neutral-50 border border-neutral-200 text-xs font-semibold rounded-lg p-2.5 outline-none focus:border-indigo-500 transition"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
              </select>
            </div>
          </div>

          {/* Right Results Grid */}
          <div className="lg:col-span-3">
            <div className="flex justify-between items-center mb-6">
              <p className="text-sm font-semibold text-neutral-500">
                Showing <span className="text-neutral-900 font-bold">{totalJobs}</span> matching job listings
              </p>
            </div>

            {loading ? (
              <div className="min-h-[400px] bg-white rounded-2xl border border-neutral-100 flex items-center justify-center shadow-sm">
                <div className="flex flex-col items-center gap-3">
                  <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
                  <span className="text-sm font-semibold text-neutral-400 font-mono">Filtering listings...</span>
                </div>
              </div>
            ) : error ? (
              <div className="bg-rose-50 border border-rose-100 rounded-2xl p-6 text-center text-rose-700 font-semibold text-sm">
                {error}
              </div>
            ) : jobs.length === 0 ? (
              <div className="min-h-[400px] bg-white rounded-2xl border border-neutral-100 flex flex-col items-center justify-center p-8 text-center shadow-sm">
                <Briefcase className="w-12 h-12 text-neutral-350 mb-3" />
                <h3 className="text-lg font-bold text-neutral-800">No Listings Found</h3>
                <p className="text-sm text-neutral-450 mt-1 max-w-sm">
                  We couldn't find any job posts matching your filter parameters. Try refining your keywords or resetting filters.
                </p>
                <button
                  onClick={handleResetFilters}
                  className="mt-4 px-5 py-2.5 bg-neutral-950 text-white hover:bg-neutral-800 text-xs font-semibold rounded-lg shadow-sm transition"
                >
                  Clear All Filters
                </button>
              </div>
            ) : (
              <>
                {/* Active Jobs Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="jobs-cards-grid">
                  <AnimatePresence mode="popLayout">
                    {jobs.map((job) => (
                      <JobCard key={job._id} job={job} />
                    ))}
                  </AnimatePresence>
                </div>

                {/* Pagination Slider controls */}
                {totalPages > 1 && (
                  <div className="flex justify-center items-center gap-2 mt-10" id="pagination-controls-row">
                    <button
                      onClick={() => setPage(p => Math.max(1, p - 1))}
                      disabled={page === 1}
                      className="p-2 border border-neutral-200 hover:bg-neutral-100 rounded-xl disabled:opacity-40 disabled:hover:bg-transparent transition text-neutral-600"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    
                    <span className="text-xs font-mono font-bold text-neutral-450 bg-white px-4 py-2 border border-neutral-100 rounded-xl shadow-sm">
                      Page <span className="text-neutral-900">{page}</span> of {totalPages}
                    </span>

                    <button
                      onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                      disabled={page === totalPages}
                      className="p-2 border border-neutral-200 hover:bg-neutral-100 rounded-xl disabled:opacity-40 disabled:hover:bg-transparent transition text-neutral-600"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};
