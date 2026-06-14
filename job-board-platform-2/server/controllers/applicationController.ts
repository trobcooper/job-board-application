import { Response } from 'express';
import { Applications, Jobs, Users, IJob, IUser } from '../models/db';
import { AuthenticatedRequest } from '../middleware/authMiddleware';

// Apply for a job (Job Seeker only)
export const applyJob = async (req: AuthenticatedRequest, res: Response): Promise<any> => {
  if (!req.user) {
    return res.status(401).json({ message: 'Not authenticated' });
  }

  const { jobId } = req.body;

  if (!jobId) {
    return res.status(400).json({ message: 'Job ID is required to apply' });
  }

  try {
    const job = Jobs.findById(jobId);
    if (!job) {
      return res.status(404).json({ message: 'Job listing no longer exists' });
    }

    // Check if already applied
    const existingApplication = Applications.findOne(
      app => app.userId === req.user!._id && app.jobId === jobId
    );

    if (existingApplication) {
      return res.status(400).json({ message: 'You have already applied for this job' });
    }

    const newApplication = Applications.create({
      userId: req.user._id,
      jobId,
      status: 'Pending',
      appliedDate: new Date().toISOString()
    });

    return res.status(201).json({
      message: 'Applied successfully',
      application: newApplication
    });
  } catch (error) {
    console.error('Apply job error:', error);
    return res.status(500).json({ message: 'Error submitting your application' });
  }
};

// Get job seeker's applications (dashboard logs)
export const getMyApplications = async (req: AuthenticatedRequest, res: Response): Promise<any> => {
  if (!req.user) {
    return res.status(401).json({ message: 'Not authenticated' });
  }

  try {
    const apps = Applications.find(app => app.userId === req.user!._id);
    
    // Simulate populate by resolving Job details for each application
    const populatedApps = apps.map(app => {
      const job = Jobs.findById(app.jobId);
      return {
        ...app,
        jobDetails: job || {
          title: 'Unknown Title',
          company: 'Unknown Company',
          location: 'Unknown Location',
          salary: 'N/A'
        }
      };
    });

    // Sort newest applied first
    populatedApps.sort((a, b) => new Date(b.appliedDate).getTime() - new Date(a.appliedDate).getTime());

    return res.json(populatedApps);
  } catch (error) {
    console.error('Get my applications error:', error);
    return res.status(500).json({ message: 'Error fetching application history' });
  }
};

// Get applicants for a specific job (Recruiter/Admin only)
export const getApplicantsByJob = async (req: AuthenticatedRequest, res: Response): Promise<any> => {
  if (!req.user) {
    return res.status(401).json({ message: 'Not authenticated' });
  }

  const { jobId } = req.params;

  try {
    const job = Jobs.findById(jobId);
    if (!job) {
      return res.status(404).json({ message: 'Job listing not found' });
    }

    // Enforce recruiter authorization check
    if (req.user.role === 'recruiter' && job.recruiterId !== req.user._id) {
      return res.status(403).json({ message: 'You are not authorized to view applicants for this job' });
    }

    const apps = Applications.find(app => app.jobId === jobId);

    // Populate user details for each application
    const populatedApps = apps.map(app => {
      const user = Users.findById(app.userId);
      let userDetails = null;
      if (user) {
        const { password, ...safeUser } = user;
        userDetails = safeUser;
      }

      return {
        ...app,
        userDetails
      };
    });

    // Newest applied first
    populatedApps.sort((a, b) => new Date(b.appliedDate).getTime() - new Date(a.appliedDate).getTime());

    return res.json({
      job,
      applicants: populatedApps
    });
  } catch (error) {
    console.error('Get applicants error:', error);
    return res.status(500).json({ message: 'Error retrieving applicants list' });
  }
};

// Update status of an application (Recruiter/Admin only)
export const updateApplicationStatus = async (req: AuthenticatedRequest, res: Response): Promise<any> => {
  if (!req.user) {
    return res.status(401).json({ message: 'Not authenticated' });
  }

  const { id } = req.params;
  const { status } = req.body;

  if (!status || !['Pending', 'Shortlisted', 'Rejected', 'Selected'].includes(status)) {
    return res.status(400).json({ message: 'Please provide a valid application status' });
  }

  try {
    const application = Applications.findById(id);
    if (!application) {
      return res.status(404).json({ message: 'Job application not found' });
    }

    const job = Jobs.findById(application.jobId);
    if (!job) {
      return res.status(404).json({ message: 'Associated job posting does not exist' });
    }

    // Enforce recruiter owner check
    if (req.user.role === 'recruiter' && job.recruiterId !== req.user._id) {
      return res.status(403).json({ message: 'You are not authorized to update applicants status for this job' });
    }

    const updatedApp = Applications.findByIdAndUpdate(id, { status });
    
    // Simulate populating details for returned response
    const user = Users.findById(application.userId);
    let userDetails = null;
    if (user) {
      const { password, ...safeUser } = user;
      userDetails = safeUser;
    }

    return res.json({
      message: 'Status updated successfully',
      application: {
        ...updatedApp,
        userDetails
      }
    });
  } catch (error) {
    console.error('Update status error:', error);
    return res.status(500).json({ message: 'Error updating application status' });
  }
};
