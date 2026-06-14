import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { User, Briefcase, Plus, X, Save, CheckCircle, AlertCircle, Loader2, Linkedin, Github, Phone, GraduationCap, UploadCloud, FileText } from 'lucide-react';
import { motion } from 'motion/react';

export const Profile: React.FC = () => {
  const { user, updateProfile } = useAuth();

  const [name, setName] = useState('');
  const [title, setTitle] = useState('');
  const [bio, setBio] = useState('');
  const [experience, setExperience] = useState('');
  const [education, setEducation] = useState('');
  const [github, setGithub] = useState('');
  const [linkedin, setLinkedin] = useState('');
  const [phone, setPhone] = useState('');
  const [resumeUrl, setResumeUrl] = useState('');
  
  // File upload state variables
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);
  
  // Skills lists
  const [skills, setSkills] = useState<string[]>([]);
  const [newSkill, setNewSkill] = useState('');

  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Load user profiling details on mount
  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setSkills(user.skills || []);
      setResumeUrl(user.resumeUrl || '');
      
      const pd = user.profileDetails || {};
      setTitle(pd.title || '');
      setBio(pd.bio || '');
      setExperience(pd.experience || '');
      setEducation(pd.education || '');
      setGithub(pd.github || '');
      setLinkedin(pd.linkedin || '');
      setPhone(pd.phone || '');
    }
  }, [user]);

  const handleFile = async (file: File) => {
    if (!file) return;

    // Check file type
    const ext = file.name.substring(file.name.lastIndexOf('.')).toLowerCase();
    if (!['.pdf', '.doc', '.docx'].includes(ext)) {
      setUploadError('Only PDF, DOC, or DOCX formats are supported.');
      return;
    }

    setUploading(true);
    setUploadError(null);

    const formData = new FormData();
    formData.append('resume', file);

    try {
      const token = localStorage.getItem('jb_token');
      const response = await axios.post('/api/auth/upload-resume', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          'Authorization': `Bearer ${token}`
        }
      });
      setResumeUrl(response.data.resumeUrl);
      setFeedback({ type: 'success', text: 'Resume uploaded successfully! Remember to click "Save" at the bottom to finalize your changes.' });
    } catch (err: any) {
      console.error(err);
      setUploadError(err.response?.data?.message || 'Failed to upload your resume. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleManualUploadChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleAddSkill = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newSkill.trim();
    if (clean && !skills.includes(clean)) {
      setSkills([...skills, clean]);
      setNewSkill('');
    }
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    setSkills(skills.filter(s => s !== skillToRemove));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      await updateProfile({
        name,
        skills,
        resumeUrl,
        profileDetails: {
          title,
          bio,
          experience,
          education,
          github,
          linkedin,
          phone
        }
      });
      setFeedback({ type: 'success', text: 'Profile details saved successfully!' });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err: any) {
      setFeedback({ type: 'error', text: err.message || 'Error database updating profile details.' });
    } finally {
      setSaving(false);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center p-4">
        <div className="bg-red-50 border border-red-150 p-6 rounded-xl text-center max-w-md">
          <AlertCircle className="w-10 h-10 text-red-500 mx-auto mb-2" />
          <h2 className="text-lg font-bold text-neutral-900">Not Logged In</h2>
          <p className="text-sm text-neutral-600 mt-1">Please log in to view and configure credentials.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-neutral-50 min-h-screen py-10 leading-relaxed" id="user-profile-page">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        
        <h1 className="text-3xl font-black text-neutral-900 mb-2 leading-none">
          Manage Account Profile
        </h1>
        <p className="text-sm text-neutral-500 font-semibold mb-8">
          Keep your professional details complete and verifiable by talent acquisition managers.
        </p>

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

        <form onSubmit={handleSave} className="space-y-6" id="profile-edit-form">
          {/* General info block */}
          <div className="bg-white rounded-2xl border border-neutral-100 p-6 md:p-8 shadow-sm">
            <h2 className="text-base font-bold text-neutral-900 uppercase tracking-widest border-b border-neutral-100 pb-3 mb-6">
              Primary Specifications
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-bold text-neutral-450 uppercase tracking-wider mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2.5 bg-neutral-50 border border-neutral-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 rounded-xl text-sm font-medium transition"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-neutral-450 uppercase tracking-wider mb-1.5">
                  Professional Title / Headline
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={user.role === 'job_seeker' ? 'Senior Full Stack Engineer' : 'Lead Technical Sourcer'}
                  className="w-full px-3 py-2.5 bg-neutral-50 border border-neutral-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 rounded-xl text-sm font-medium transition"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-neutral-450 uppercase tracking-wider mb-1.5">
                  About Me / Professional Bio
                </label>
                <textarea
                  rows={4}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Introduce yourself. Highlight key tech stacks, product visions, or agency operational parameters..."
                  className="w-full px-3 py-2.5 bg-neutral-50 border border-neutral-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 rounded-xl text-sm font-medium transition"
                />
              </div>
            </div>
          </div>

          {/* Role specific inputs */}
          {user.role === 'job_seeker' && (
            <>
              {/* Technical skills list (Candidates) */}
              <div className="bg-white rounded-2xl border border-neutral-100 p-6 md:p-8 shadow-sm">
                <h2 className="text-base font-bold text-neutral-900 uppercase tracking-widest border-b border-neutral-100 pb-3 mb-6">
                  Verify Skills Portfolio
                </h2>

                <div>
                  <label className="block text-xs font-bold text-neutral-450 uppercase tracking-wider mb-1.5">
                    Add Technical Skill Tag
                  </label>
                  <div className="flex gap-2 max-w-md">
                    <input
                      type="text"
                      value={newSkill}
                      onChange={(e) => setNewSkill(e.target.value)}
                      placeholder="e.g. Next.js, Go, Docker"
                      className="flex-1 px-3 py-2 bg-neutral-50 border border-neutral-200 focus:border-indigo-500 rounded-xl text-sm font-medium transition"
                    />
                    <button
                      type="button"
                      onClick={handleAddSkill}
                      className="px-4 py-2 bg-neutral-900 text-white hover:bg-neutral-800 rounded-xl text-xs font-bold flex items-center gap-1 transition"
                    >
                      <Plus className="w-4 h-4" /> Add
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 mt-5">
                  {skills.length === 0 ? (
                    <span className="text-xs text-neutral-400 italic">No skill tags configured. Add tags above.</span>
                  ) : (
                    skills.map((skill, idx) => (
                      <span
                        key={idx}
                        className="px-3 py-1 bg-indigo-50 border border-indigo-150 rounded-lg text-xs font-semibold text-indigo-700 flex items-center gap-1.5"
                      >
                        {skill}
                        <button
                          type="button"
                          onClick={() => handleRemoveSkill(skill)}
                          className="hover:text-red-650 transition text-indigo-400"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </span>
                    ))
                  )}
                </div>
              </div>

              {/* Education / Experience / CV (Candidates) */}
              <div className="bg-white rounded-2xl border border-neutral-100 p-6 md:p-8 shadow-sm">
                <h2 className="text-base font-bold text-neutral-900 uppercase tracking-widest border-b border-neutral-100 pb-3 mb-6">
                  Professional Curriculum Vitae & History
                </h2>

                <div className="space-y-5">
                  {/* CV Resume Upload Component */}
                  <div>
                    <label className="block text-xs font-bold text-neutral-450 uppercase tracking-wider mb-2">
                      Upload or Connect Your Resume (PDF, DOC, DOCX)
                    </label>
                    <div
                      onDragEnter={handleDrag}
                      onDragOver={handleDrag}
                      onDragLeave={handleDrag}
                      onDrop={handleDrop}
                      className={`relative border-2 border-dashed rounded-2xl p-6 transition flex flex-col items-center justify-center text-center ${
                        dragActive
                          ? 'border-indigo-605 bg-indigo-50/50'
                          : resumeUrl
                          ? 'border-emerald-250 bg-emerald-50/10'
                          : 'border-neutral-200 bg-neutral-50 hover:bg-neutral-100/50'
                      }`}
                    >
                      <input
                        type="file"
                        id="resume-file-input"
                        className="hidden"
                        accept=".pdf,.doc,.docx"
                        onChange={handleManualUploadChange}
                        disabled={uploading}
                      />

                      {uploading ? (
                        <div className="flex flex-col items-center gap-2 py-4">
                          <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
                          <p className="text-xs font-semibold text-neutral-500 font-mono">Uploading resume file to server...</p>
                        </div>
                      ) : (
                        <label
                          htmlFor="resume-file-input"
                          className="cursor-pointer flex flex-col items-center gap-2 py-4 w-full"
                        >
                          {resumeUrl ? (
                            <div className="p-3 bg-emerald-50 text-emerald-650 rounded-xl">
                              <CheckCircle className="w-7 h-7" />
                            </div>
                          ) : (
                            <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
                              <UploadCloud className="w-7 h-7" />
                            </div>
                          )}

                          <div className="space-y-1">
                            {resumeUrl ? (
                              <>
                                <p className="text-xs font-bold text-emerald-800">Resume Uploaded Successfully!</p>
                                <p className="text-[11px] font-semibold text-neutral-450 truncate max-w-xs">{resumeUrl}</p>
                              </>
                            ) : (
                              <>
                                <p className="text-xs font-bold text-neutral-800">
                                  Drag and drop your file here, or <span className="text-indigo-600 underline">browse</span>
                                </p>
                                <p className="text-[10px] text-neutral-400 font-medium">Supports PDF, DOC, or DOCX (Max 10MB)</p>
                              </>
                            )}
                          </div>
                        </label>
                      )}
                    </div>

                    {uploadError && (
                      <div className="mt-2 text-xs font-bold text-rose-600 flex items-center gap-1">
                        <AlertCircle className="w-4.5 h-4.5 shrink-0" />
                        <span>{uploadError}</span>
                      </div>
                    )}

                    {/* Direct URL Link option fallback */}
                    <div className="mt-5">
                      <div className="flex items-center gap-2 mb-1.5 justify-between">
                        <label className="block text-xs font-bold text-neutral-400 uppercase tracking-widest">
                          Or enter direct Resume URL link
                        </label>
                        {resumeUrl && (
                          <a
                            href={resumeUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="text-[10px] font-bold text-indigo-600 hover:underline flex items-center gap-1"
                          >
                            <FileText className="w-3 h-3" /> Test/View Resume Link
                          </a>
                        )}
                      </div>
                      <input
                        type="url"
                        value={resumeUrl}
                        onChange={(e) => setResumeUrl(e.target.value)}
                        placeholder="https://example.com/sarah-resume.pdf"
                        className="w-full px-3 py-2.5 bg-neutral-50 border border-neutral-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 rounded-xl text-sm font-medium transition"
                      />
                      <span className="text-[10px] text-neutral-450 font-medium block mt-1.5 leading-normal">
                        Connecting an uploaded file auto-updates this URL. You can also manually input any direct cloud-stored PDF link.
                      </span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-neutral-450 uppercase tracking-wider mb-1.5">
                      Professional Experience
                    </label>
                    <textarea
                      rows={3}
                      value={experience}
                      onChange={(e) => setExperience(e.target.value)}
                      placeholder="Software Engineer at TechCorp (2 years), Freelancer..."
                      className="w-full px-3 py-2.5 bg-neutral-50 border border-neutral-200 focus:border-indigo-500 rounded-xl text-sm font-medium transition"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-neutral-450 uppercase tracking-wider mb-1.5">
                      Education Credentials
                    </label>
                    <input
                      type="text"
                      value={education}
                      onChange={(e) => setEducation(e.target.value)}
                      placeholder="B.S. in Computer Science - Stanford University"
                      className="w-full px-3 py-2.5 bg-neutral-50 border border-neutral-200 focus:border-indigo-500 rounded-xl text-sm font-medium transition"
                    />
                  </div>
                </div>
              </div>
            </>
          )}

          {/* Social connections block */}
          <div className="bg-white rounded-2xl border border-neutral-100 p-6 md:p-8 shadow-sm">
            <h2 className="text-base font-bold text-neutral-900 uppercase tracking-widest border-b border-neutral-100 pb-3 mb-6">
              Contact & Social Channels
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div>
                <label className="block text-xs font-bold text-neutral-450 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                  <Phone className="w-3.5 h-3.5 text-neutral-450" /> Contact Number
                </label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 (555) 000-0000"
                  className="w-full px-3 py-2.5 bg-neutral-50 border border-neutral-200 focus:border-indigo-500 rounded-xl text-sm font-medium transition"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-neutral-450 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                  <Github className="w-3.5 h-3.5 text-neutral-450" /> GitHub URL
                </label>
                <input
                  type="url"
                  value={github}
                  onChange={(e) => setGithub(e.target.value)}
                  placeholder="https://github.com/username"
                  className="w-full px-3 py-2.5 bg-neutral-50 border border-neutral-200 focus:border-indigo-500 rounded-xl text-sm font-medium transition"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-neutral-450 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                  <Linkedin className="w-3.5 h-3.5 text-neutral-450" /> LinkedIn URL
                </label>
                <input
                  type="url"
                  value={linkedin}
                  onChange={(e) => setLinkedin(e.target.value)}
                  placeholder="https://linkedin.com/in/username"
                  className="w-full px-3 py-2.5 bg-neutral-50 border border-neutral-200 focus:border-indigo-500 rounded-xl text-sm font-medium transition"
                />
              </div>
            </div>
          </div>

          {/* Action CTAs */}
          <div className="flex justify-end gap-3 border-t border-neutral-100 pt-6">
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-semibold text-sm rounded-xl shadow-sm flex items-center gap-1.5 transition"
              id="btn-save-profile"
            >
              {saving ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4.5 h-4.5" />
              )}
              <span>Save specifies</span>
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};
