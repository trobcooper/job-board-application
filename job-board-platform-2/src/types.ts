export interface User {
  _id: string;
  name: string;
  email: string;
  role: 'job_seeker' | 'recruiter' | 'admin';
  skills: string[];
  resumeUrl?: string;
  profileDetails?: {
    title?: string;
    bio?: string;
    experience?: string;
    education?: string;
    github?: string;
    linkedin?: string;
    phone?: string;
  };
}

export interface Job {
  _id: string;
  title: string;
  company: string;
  description: string;
  location: string;
  salary: string;
  skillsRequired: string[];
  experienceRequired: string;
  category: string;
  recruiterId: string;
  createdDate: string;
}

export interface Application {
  _id: string;
  userId: string;
  jobId: string;
  status: 'Pending' | 'Shortlisted' | 'Rejected' | 'Selected';
  appliedDate: string;
  jobDetails?: Job;
  userDetails?: Omit<User, 'password'>;
}

export type JobCategory = 'All' | 'Frontend' | 'Backend' | 'Full Stack' | 'Mobile' | 'DevOps' | 'Data Science' | 'AI/ML' | 'Design' | 'Product' | 'Other';
export type ExperienceLevel = 'All' | '0-2 Years' | '3-5 Years' | '5+ Years';
