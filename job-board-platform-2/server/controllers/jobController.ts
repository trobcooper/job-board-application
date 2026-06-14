import { Request, Response } from 'express';
import { Jobs, IUser, IJob } from '../models/db';
import { AuthenticatedRequest } from '../middleware/authMiddleware';

// Get all jobs with optimization, searching, and filtering
export const getAllJobs = async (req: Request, res: Response): Promise<any> => {
  const { search, category, experience, sort, page, limit } = req.query;

  try {
    let results = Jobs.find();

    // 1. Filter by Search Query (Title, Company, Location, Description, or Skills)
    if (search) {
      const q = (search as string).toLowerCase();
      results = results.filter(job => 
        job.title.toLowerCase().includes(q) ||
        job.company.toLowerCase().includes(q) ||
        job.location.toLowerCase().includes(q) ||
        job.description.toLowerCase().includes(q) ||
        job.skillsRequired.some(skill => skill.toLowerCase().includes(q))
      );
    }

    // 2. Filter by Category
    if (category && category !== 'All') {
      const cat = (category as string).toLowerCase();
      results = results.filter(job => (job.category || '').toLowerCase() === cat);
    }

    // 3. Filter by Experience
    if (experience && experience !== 'All') {
      const exp = (experience as string).toLowerCase();
      // Simple exact match or subset query
      results = results.filter(job => job.experienceRequired.toLowerCase().includes(exp));
    }

    // 4. Sort Jobs
    if (sort) {
      const sortVal = sort as string;
      if (sortVal === 'newest') {
        results.sort((a, b) => new Date(b.createdDate).getTime() - new Date(a.createdDate).getTime());
      } else if (sortVal === 'oldest') {
        results.sort((a, b) => new Date(a.createdDate).getTime() - new Date(b.createdDate).getTime());
      }
    } else {
      // Default newest
      results.sort((a, b) => new Date(b.createdDate).getTime() - new Date(a.createdDate).getTime());
    }

    // 5. Paginate results
    const pageNum = parseInt(page as string) || 1;
    const limitNum = parseInt(limit as string) || 6;
    const startIndex = (pageNum - 1) * limitNum;
    const endIndex = pageNum * limitNum;

    const paginatedResults = results.slice(startIndex, endIndex);

    return res.json({
      jobs: paginatedResults,
      totalJobs: results.length,
      currentPage: pageNum,
      totalPages: Math.ceil(results.length / limitNum),
    });
  } catch (error) {
    console.error('Fetch jobs error:', error);
    return res.status(500).json({ message: 'Error retrieving job listings' });
  }
};

// Get single job details
export const getJobById = async (req: Request, res: Response): Promise<any> => {
  const { id } = req.params;

  try {
    const job = Jobs.findById(id);
    if (!job) {
      return res.status(404).json({ message: 'Job listing not found' });
    }
    return res.json(job);
  } catch (error) {
    console.error('Fetch job details error:', error);
    return res.status(500).json({ message: 'Error fetching job details' });
  }
};

// Create a new job posting (Recruiter/Admin only)
export const createJob = async (req: AuthenticatedRequest, res: Response): Promise<any> => {
  if (!req.user) {
    return res.status(401).json({ message: 'Not authenticated' });
  }

  const { title, company, description, location, salary, skillsRequired, experienceRequired, category } = req.body;

  if (!title || !company || !description || !location || !salary || !skillsRequired || !experienceRequired || !category) {
    return res.status(400).json({ message: 'Please provide all required fields' });
  }

  try {
    const skillsArray = Array.isArray(skillsRequired) 
      ? skillsRequired 
      : (skillsRequired as string).split(',').map(s => s.trim()).filter(Boolean);

    const newJob = Jobs.create({
      title,
      company,
      description,
      location,
      salary,
      skillsRequired: skillsArray,
      experienceRequired,
      category,
      recruiterId: req.user._id,
      createdDate: new Date().toISOString()
    });

    return res.status(201).json(newJob);
  } catch (error) {
    console.error('Create job error:', error);
    return res.status(500).json({ message: 'Error creating job listing' });
  }
};

// Update an existing job (Recruiter/Admin only)
export const updateJob = async (req: AuthenticatedRequest, res: Response): Promise<any> => {
  if (!req.user) {
    return res.status(401).json({ message: 'Not authenticated' });
  }

  const { id } = req.params;
  const { title, company, description, location, salary, skillsRequired, experienceRequired, category } = req.body;

  try {
    const existingJob = Jobs.findById(id);
    if (!existingJob) {
      return res.status(404).json({ message: 'Job listing not found' });
    }

    // Role verification: recruiters can ONLY edit their own jobs
    if (req.user.role === 'recruiter' && existingJob.recruiterId !== req.user._id) {
      return res.status(403).json({ message: 'You are not authorized to update this job' });
    }

    const skillsArray = skillsRequired 
      ? (Array.isArray(skillsRequired) ? skillsRequired : (skillsRequired as string).split(',').map(s => s.trim()).filter(Boolean))
      : existingJob.skillsRequired;

    const updatedJob = Jobs.findByIdAndUpdate(id, {
      ...(title && { title }),
      ...(company && { company }),
      ...(description && { description }),
      ...(location && { location }),
      ...(salary && { salary }),
      skillsRequired: skillsArray,
      ...(experienceRequired && { experienceRequired }),
      ...(category && { category })
    });

    return res.json(updatedJob);
  } catch (error) {
    console.error('Update job error:', error);
    return res.status(500).json({ message: 'Error updating job listing' });
  }
};

// Delete job listing (Recruiter/Admin only)
export const deleteJob = async (req: AuthenticatedRequest, res: Response): Promise<any> => {
  if (!req.user) {
    return res.status(401).json({ message: 'Not authenticated' });
  }

  const { id } = req.params;

  try {
    const existingJob = Jobs.findById(id);
    if (!existingJob) {
      return res.status(404).json({ message: 'Job listing not found' });
    }

    if (req.user.role === 'recruiter' && existingJob.recruiterId !== req.user._id) {
      return res.status(403).json({ message: 'You are not authorized to delete this job' });
    }

    Jobs.findByIdAndDelete(id);
    return res.json({ message: 'Job listing deleted successfully' });
  } catch (error) {
    console.error('Delete job error:', error);
    return res.status(500).json({ message: 'Error deleting job listing' });
  }
};
