import fs from 'fs';
import path from 'path';

// Define DB Paths
const DATA_DIR = path.join(process.cwd(), 'data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');
const JOBS_FILE = path.join(DATA_DIR, 'jobs.json');
const APPLICATIONS_FILE = path.join(DATA_DIR, 'applications.json');

// Ensure Directory and Files Exist with Initial Data Seeds
function initDb() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  // Seed Users if empty
  if (!fs.existsSync(USERS_FILE)) {
    fs.writeFileSync(USERS_FILE, JSON.stringify([
      {
        _id: 'user_seeker_1',
        name: 'Sarah Connor',
        email: 'sarah@example.com',
        password: '$2a$10$w8.D14cO96n7rV7kHicVSuoN5jE7mK3C8WnSNoz/Z8NOfQ2eKqJmG', // bcrypt for 'password123'
        role: 'job_seeker',
        skills: ['React', 'TypeScript', 'Node.js', 'Tailwind CSS'],
        resumeUrl: 'https://example.com/resume-sarah.pdf',
        profileDetails: {
          title: 'Full Stack Engineer',
          bio: 'Passionate software engineer with 3+ years of experience building responsive web apps with React and Node.',
          experience: 'Software Engineer at Cyberdyne Systems (2 years)',
          education: 'B.S. in Computer Science',
          github: 'https://github.com/sarah-connor',
          linkedin: 'https://linkedin.com/in/sarah-connor',
          phone: '+1 (555) 019-2834'
        }
      },
      {
        _id: 'user_recruiter_1',
        name: 'John Doe',
        email: 'recruiter@example.com',
        password: '$2a$10$w8.D14cO96n7rV7kHicVSuoN5jE7mK3C8WnSNoz/Z8NOfQ2eKqJmG', // 'password123'
        role: 'recruiter',
        skills: [],
        profileDetails: {
          title: 'Technical Recruiter',
          bio: 'Recruiter at TechVanguard agency sourcing elite talent for cloud, backend, and frontend roles.',
          experience: 'Senior Talent Acquisition at Google, Meta (5 years)',
          phone: '+1 (555) 018-9999'
        }
      }
    ], null, 2));
  }

  // Seed Jobs
  if (!fs.existsSync(JOBS_FILE)) {
    fs.writeFileSync(JOBS_FILE, JSON.stringify([
      {
        _id: 'job_1',
        title: 'Senior React Developer',
        company: 'Vercel Inc.',
        description: 'Join the Next.js team to build high-performance web applications. You will be responsible for creating accessible React components, improving runtime metrics, and collaborating with design systems experts.',
        location: 'Remote, US',
        salary: '$130,000 - $160,000',
        skillsRequired: ['React', 'Next.js', 'TypeScript', 'Tailwind CSS', 'Performance'],
        experienceRequired: '3+ Years',
        category: 'Frontend',
        recruiterId: 'user_recruiter_1',
        createdDate: new Date('2026-06-10T10:00:00.000Z').toISOString()
      },
      {
        _id: 'job_2',
        title: 'Backend Node.js Architect',
        company: 'Supabase Corp',
        description: 'Architect scalable PostgreSQL and Express API endpoints. Write clean code, maintain high coverage testing suite, design real-time synchronization pipelines with WebSocket backends.',
        location: 'Singapore / Hybrid',
        salary: '$110,000 - $140,000',
        skillsRequired: ['Node.js', 'Express.js', 'PostgreSQL', 'Redis', 'Docker'],
        experienceRequired: '5+ Years',
        category: 'Backend',
        recruiterId: 'user_recruiter_1',
        createdDate: new Date('2026-06-11T14:30:00.000Z').toISOString()
      },
      {
        _id: 'job_3',
        title: 'Junior Frontend Developer',
        company: 'Innovate Labs',
        description: 'Excellent entry point for a budding developer! Help translate Figma design files to clean semantic and responsive Tailwind code. Pair-program with senior engineer leads.',
        location: 'Austin, TX',
        salary: '$60,000 - $80,000',
        skillsRequired: ['React', 'JavaScript', 'Tailwind CSS', 'CSS', 'Git'],
        experienceRequired: '0-2 Years',
        category: 'Frontend',
        recruiterId: 'user_recruiter_1',
        createdDate: new Date('2026-06-12T08:00:00.000Z').toISOString()
      },
      {
        _id: 'job_4',
        title: 'Lead AI Engineer (LLMs & Vision)',
        company: 'NeuralFlow AI',
        description: 'Deploy generative AI models to production. Fine-tune open source LLMs (Llama, Gemma) and vision transformers, build reliable pipeline guards, configure retrieval-augmented-generation (RAG) vector databases, and scale heavy training or serving clusters.',
        location: 'Remote, US / Hybrid',
        salary: '$160,000 - $210,000',
        skillsRequired: ['Python', 'PyTorch', 'Gemma', 'Transformers', 'RAG', 'Vector DBs'],
        experienceRequired: '5+ Years',
        category: 'AI/ML',
        recruiterId: 'user_recruiter_1',
        createdDate: new Date('2026-06-12T09:00:00.000Z').toISOString()
      }
    ], null, 2));
  }

  // Seed Applications
  if (!fs.existsSync(APPLICATIONS_FILE)) {
    fs.writeFileSync(APPLICATIONS_FILE, JSON.stringify([
      {
        _id: 'app_1',
        userId: 'user_seeker_1',
        jobId: 'job_1',
        status: 'Shortlisted',
        appliedDate: new Date('2026-06-11T12:00:00.000Z').toISOString()
      }
    ], null, 2));
  }
}

// Interfaces
export interface IUser {
  _id: string;
  name: string;
  email: string;
  password?: string;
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

export interface IJob {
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

export interface IApplication {
  _id: string;
  userId: string;
  jobId: string;
  status: 'Pending' | 'Shortlisted' | 'Rejected' | 'Selected';
  appliedDate: string;
}

// Memory Database Client for synchronous operations and persistence
class DatabaseCollection<T extends { _id: string }> {
  private filePath: string;

  constructor(filePath: string) {
    this.filePath = filePath;
  }

  private load(): T[] {
    try {
      if (!fs.existsSync(this.filePath)) {
        return [];
      }
      return JSON.parse(fs.readFileSync(this.filePath, 'utf-8'));
    } catch (e) {
      console.error(`Error loading database file at ${this.filePath}:`, e);
      return [];
    }
  }

  private save(data: T[]) {
    try {
      fs.writeFileSync(this.filePath, JSON.stringify(data, null, 2));
    } catch (e) {
      console.error(`Error saving database file at ${this.filePath}:`, e);
    }
  }

  find(filter: (item: T) => boolean = () => true): T[] {
    return this.load().filter(filter);
  }

  findOne(filter: (item: T) => boolean): T | null {
    return this.load().find(filter) || null;
  }

  findById(id: string): T | null {
    return this.findOne(item => item._id === id);
  }

  create(data: Omit<T, '_id'>): T {
    const records = this.load();
    const newRecord = {
      ...data,
      _id: Math.random().toString(36).substring(2, 9) + '-' + Date.now().toString(36)
    } as unknown as T;

    records.push(newRecord);
    this.save(records);
    return newRecord;
  }

  findByIdAndUpdate(id: string, update: Partial<T>): T | null {
    const records = this.load();
    const index = records.findIndex(item => item._id === id);
    if (index === -1) return null;

    records[index] = {
      ...records[index],
      ...update,
      _id: id // enforce ID integrity
    };

    this.save(records);
    return records[index];
  }

  findByIdAndDelete(id: string): boolean {
    const records = this.load();
    const filtered = records.filter(item => item._id !== id);
    if (filtered.length === records.length) return false;
    this.save(filtered);
    return true;
  }
}

// Initialize on load
initDb();

// Export Active Repositories
export const Users = new DatabaseCollection<IUser>(USERS_FILE);
export const Jobs = new DatabaseCollection<IJob>(JOBS_FILE);
export const Applications = new DatabaseCollection<IApplication>(APPLICATIONS_FILE);

console.log('📚 Database loaded. Seeker/Recruiter seeds initialized.');
