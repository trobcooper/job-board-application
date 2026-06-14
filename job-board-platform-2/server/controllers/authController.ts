import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { Users, Jobs, Applications, IUser } from '../models/db';
import { AuthenticatedRequest } from '../middleware/authMiddleware';

const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret_to_prevent_crash_for_development';

// Token generator helper
const generateToken = (id: string): string => {
  return jwt.sign({ id }, JWT_SECRET, { expiresIn: '30d' });
};

// Register Seeker or Recruiter
export const register = async (req: Request, res: Response): Promise<any> => {
  const { name, email, password, role } = req.body;

  if (!name || !email || !password || !role) {
    return res.status(400).json({ message: 'Please provide all required fields' });
  }

  if (role !== 'job_seeker' && role !== 'recruiter' && role !== 'admin') {
    return res.status(400).json({ message: 'Invalid role configuration' });
  }

  try {
    const existingUser = Users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (existingUser.length > 0) {
      return res.status(400).json({ message: 'User already exists with this email' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = Users.create({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      role,
      skills: [],
      resumeUrl: '',
      profileDetails: {
        title: '',
        bio: '',
        experience: '',
        education: '',
        github: '',
        linkedin: '',
        phone: ''
      }
    });

    const token = generateToken(newUser._id);

    return res.status(201).json({
      token,
      user: {
        _id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        skills: newUser.skills,
        resumeUrl: newUser.resumeUrl,
        profileDetails: newUser.profileDetails
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    return res.status(500).json({ message: 'Error registering user' });
  }
};

// Log in
export const login = async (req: Request, res: Response): Promise<any> => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Please provide email and password' });
  }

  try {
    const user = Users.findOne(u => u.email.toLowerCase() === email.toLowerCase());
    if (!user || !user.password) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = generateToken(user._id);

    return res.json({
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        skills: user.skills,
        resumeUrl: user.resumeUrl,
        profileDetails: user.profileDetails
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ message: 'Error logging in user' });
  }
};

// Get current profile
export const getProfile = async (req: AuthenticatedRequest, res: Response): Promise<any> => {
  if (!req.user) {
    return res.status(401).json({ message: 'Not authenticated' });
  }
  return res.json(req.user);
};

// Update profile details
export const updateProfile = async (req: AuthenticatedRequest, res: Response): Promise<any> => {
  if (!req.user) {
    return res.status(401).json({ message: 'Not authenticated' });
  }

  const { name, skills, resumeUrl, profileDetails } = req.body;

  try {
    const updatedUser = Users.findByIdAndUpdate(req.user._id, {
      ...(name && { name }),
      ...(skills !== undefined && { skills }),
      ...(resumeUrl !== undefined && { resumeUrl }),
      ...(profileDetails && {
        profileDetails: {
          ...req.user.profileDetails,
          ...profileDetails
        }
      })
    });

    if (!updatedUser) {
      return res.status(404).json({ message: 'User profile not found' });
    }

    const { password, ...userWithoutPassword } = updatedUser;
    return res.json(userWithoutPassword);
  } catch (error) {
    console.error('Profile update error:', error);
    return res.status(500).json({ message: 'Error database updating profile' });
  }
};

// Recruiter / Seeker Analytics & Stats
export const getAnalyticsStats = async (req: AuthenticatedRequest, res: Response): Promise<any> => {
  if (!req.user) {
    return res.status(401).json({ message: 'Not authenticated' });
  }

  try {
    if (req.user.role === 'recruiter') {
      const myJobs = Jobs.find(j => j.recruiterId === req.user!._id);
      const jobIds = myJobs.map(j => j._id);
      const allMyApps = Applications.find(a => jobIds.includes(a.jobId));

      // Stats counts
      const totalJobs = myJobs.length;
      const totalApplicants = allMyApps.length;
      const pendingApps = allMyApps.filter(a => a.status === 'Pending').length;
      const shortlistedApps = allMyApps.filter(a => a.status === 'Shortlisted').length;
      const selectedApps = allMyApps.filter(a => a.status === 'Selected').length;
      const rejectedApps = allMyApps.filter(a => a.status === 'Rejected').length;

      // Group application status counts for a simple chart
      const applicationsByStatus = [
        { name: 'Pending', value: pendingApps },
        { name: 'Shortlisted', value: shortlistedApps },
        { name: 'Selected', value: selectedApps },
        { name: 'Rejected', value: rejectedApps }
      ];

      // Jobs with application counts
      const jobsWithAppCounts = myJobs.map(job => {
        const count = allMyApps.filter(app => app.jobId === job._id).length;
        return {
          _id: job._id,
          title: job.title,
          company: job.company,
          location: job.location,
          applicationsCount: count
        };
      });

      return res.json({
        totalJobs,
        totalApplicants,
        pendingApps,
        shortlistedApps,
        selectedApps,
        rejectedApps,
        applicationsByStatus,
        jobsWithAppCounts
      });
    } else {
      // Job seeker analytics
      const myApplicantsObj = Applications.find(a => a.userId === req.user!._id);
      const totalApplied = myApplicantsObj.length;

      const pendingCount = myApplicantsObj.filter(a => a.status === 'Pending').length;
      const shortlistedCount = myApplicantsObj.filter(a => a.status === 'Shortlisted').length;
      const selectedCount = myApplicantsObj.filter(a => a.status === 'Selected').length;
      const rejectedCount = myApplicantsObj.filter(a => a.status === 'Rejected').length;

      // Map application statuses to standard structures
      const trackerStats = [
        { status: 'Applied', count: totalApplied, color: 'bg-indigo-600' },
        { status: 'Pending Review', count: pendingCount, color: 'bg-amber-500' },
        { status: 'Shortlisted', count: shortlistedCount, color: 'bg-emerald-500' },
        { status: 'Selected', count: selectedCount, color: 'bg-green-600' },
        { status: 'Rejected', count: rejectedCount, color: 'bg-rose-500' }
      ];

      return res.json({
        totalApplied,
        pendingCount,
        shortlistedCount,
        selectedCount,
        rejectedCount,
        trackerStats
      });
    }
  } catch (error) {
    console.error('Analytics stats fetch error:', error);
    return res.status(500).json({ message: 'Error retrieving analytics information' });
  }
};
