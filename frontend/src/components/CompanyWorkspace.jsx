import { useEffect, useState } from "react";
import {
  Briefcase,
  Calendar,
  ChevronDown,
  ChevronUp,
  Edit3,
  FileText,
  MapPin,
  Plus,
  Search,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { api } from "../api";

const EMPTY_JOB = {
  title: "",
  department: "",
  description: "",
  required_skills: "",
  location: "",
  application_deadline: "",
};

export default function CompanyWorkspace() {
  const [tab, setTab] = useState("referrals");
  const [jobs, setJobs] = useState([]);
  const [referrals, setReferrals] = useState([]);
  const [selectedJobFilter, setSelectedJobFilter] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedNotes, setExpandedNotes] = useState({});
  const [expandedResumes, setExpandedResumes] = useState({});
  const [jobModalOpen, setJobModalOpen] = useState(false);
  const [editingJobId, setEditingJobId] = useState(null);
  const [jobForm, setJobForm] = useState(EMPTY_JOB);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  async function loadData() {
    setLoading(true);
    try {
      const [jobsData, referralsData] = await Promise.all([
        api.listJobs(true),
        api.listReferrals(),
      ]);
      setJobs(jobsData);
      setReferrals(referralsData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function openCreateJob() {
    setEditingJobId(null);
    setJobForm(EMPTY_JOB);
    setJobModalOpen(true);
  }

  function openEditJob(job) {
    setEditingJobId(job.id);
    setJobForm({
      title: job.title,
      department: job.department,
      description: job.description,
      required_skills: job.required_skills.join(", "),
      location: job.location,
      application_deadline: job.application_deadline,
    });
    setJobModalOpen(true);
  }

  async function handleSaveJob(e) {
    e.preventDefault();
    setError("");
    const payload = {
      ...jobForm,
      required_skills: jobForm.required_skills
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    };
    try {
      if (editingJobId) {
        await api.updateJob(editingJobId, payload);
      } else {
        await api.createJob(payload);
      }
      setJobModalOpen(false);
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  const filteredReferrals = referrals.filter((r) => {
    if (selectedJobFilter && r.job_id !== selectedJobFilter) return false;
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      r.candidate_name.toLowerCase().includes(q) ||
      r.candidate_email.toLowerCase().includes(q) ||
      r.job_title.toLowerCase().includes(q) ||
      r.extracted_skills.some((s) => s.toLowerCase().includes(q))
    );
  });

  const avgMatch =
    referrals.length > 0
      ? Math.round(
          referrals.reduce((acc, r) => acc + r.match_score, 0) / referrals.length
        )
      : 0;

  return (
    <div className="space-y-6">
      {/* Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-4 flex items-center gap-4">
          <div className="p-3 rounded-lg bg-indigo-50 text-indigo-600">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Incoming Referrals</p>
            <p className="text-2xl font-bold text-slate-900">{referrals.length}</p>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 flex items-center gap-4">
          <div className="p-3 rounded-lg bg-emerald-50 text-emerald-600">
            <Briefcase className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Open Job Postings</p>
            <p className="text-2xl font-bold text-slate-900">{jobs.length}</p>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 flex items-center gap-4">
          <div className="p-3 rounded-lg bg-amber-50 text-amber-600">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Avg. Skill Match</p>
            <p className="text-2xl font-bold text-slate-900">{avgMatch}%</p>
          </div>
        </div>
      </div>

      {/* Tabs + Action */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-lg bg-slate-200/70 p-1">
          <button
            onClick={() => setTab("referrals")}
            className={`px-4 py-2 rounded-md text-sm font-medium transition ${
              tab === "referrals"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Referral Dashboard ({referrals.length})
          </button>
          <button
            onClick={() => setTab("jobs")}
            className={`px-4 py-2 rounded-md text-sm font-medium transition ${
              tab === "jobs"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Manage Jobs ({jobs.length})
          </button>
        </div>

        <button
          onClick={openCreateJob}
          className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-lg shadow-sm transition"
        >
          <Plus className="w-4 h-4" />
          Post New Job
        </button>
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-sm">
          {error}
        </div>
      )}

      {loading ? (
        <div className="text-center py-12 text-slate-500 text-sm">Loading workspace...</div>
      ) : tab === "referrals" ? (
        <div className="space-y-4">
          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search candidates, emails, jobs, or extracted skills..."
                className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <select
              value={selectedJobFilter}
              onChange={(e) => setSelectedJobFilter(e.target.value)}
              className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">All Job Postings</option>
              {jobs.map((j) => (
                <option key={j.id} value={j.id}>
                  {j.title}
                </option>
              ))}
            </select>
          </div>

          {filteredReferrals.length === 0 ? (
            <div className="bg-white rounded-xl border border-slate-200 p-10 text-center text-slate-500 text-sm">
              No referrals match your current filter.
            </div>
          ) : (
            <div className="space-y-4">
              {filteredReferrals.map((ref) => {
                const showFullNote = !!expandedNotes[ref.id];
                const showResume = !!expandedResumes[ref.id];
                const matchedSet = new Set(ref.matched_skills.map((s) => s.toLowerCase()));

                return (
                  <div
                    key={ref.id}
                    className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4"
                  >
                    {/* Header */}
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2.5 flex-wrap">
                          <h3 className="text-lg font-bold text-slate-900">
                            {ref.candidate_name}
                          </h3>
                          <span className="text-xs px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 font-semibold border border-indigo-100">
                            {ref.job_title}
                          </span>
                        </div>
                        <p className="text-sm text-slate-500 mt-0.5">
                          {ref.candidate_email} &bull; Referred by{" "}
                          <span className="font-medium text-slate-700">
                            {ref.referrer_name}
                          </span>{" "}
                          ({ref.referrer_email})
                        </p>
                      </div>

                      <div className="text-right">
                        <span
                          className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold ${
                            ref.match_score >= 70
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : ref.match_score >= 40
                              ? "bg-amber-50 text-amber-700 border border-amber-200"
                              : "bg-slate-100 text-slate-700 border border-slate-200"
                          }`}
                        >
                          {ref.match_score}% Skill Match
                        </span>
                      </div>
                    </div>

                    {/* AI Summary */}
                    <div className="bg-indigo-50/70 border border-indigo-100 rounded-lg p-3.5">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-700">
                          <Sparkles className="w-3.5 h-3.5" />
                          AI Referral Summary
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedNotes((prev) => ({
                              ...prev,
                              [ref.id]: !prev[ref.id],
                            }))
                          }
                          className="text-xs font-medium text-indigo-600 hover:text-indigo-800 inline-flex items-center gap-1"
                        >
                          {showFullNote ? "Hide Original Note" : "View Original Note"}
                          {showFullNote ? (
                            <ChevronUp className="w-3.5 h-3.5" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                      <p className="text-sm text-slate-800 leading-relaxed">
                        {ref.summarized_note}
                      </p>
                      {showFullNote && (
                        <div className="mt-3 pt-3 border-t border-indigo-200/70 text-xs text-slate-600">
                          <span className="font-semibold text-slate-700">
                            Original Referral Note:{" "}
                          </span>
                          {ref.referral_note}
                        </div>
                      )}
                    </div>

                    {/* Extracted Skills */}
                    <div>
                      <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                        Extracted Resume Skills
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {ref.extracted_skills.map((skill) => {
                          const isMatch = matchedSet.has(skill.toLowerCase());
                          return (
                            <span
                              key={skill}
                              className={`px-2.5 py-1 rounded-md text-xs font-medium ${
                                isMatch
                                  ? "bg-emerald-100 text-emerald-800 border border-emerald-200"
                                  : "bg-slate-100 text-slate-700 border border-slate-200"
                              }`}
                            >
                              {skill}
                              {isMatch ? " ✓" : ""}
                            </span>
                          );
                        })}
                        {ref.missing_skills.map((skill) => (
                          <span
                            key={`missing-${skill}`}
                            className="px-2.5 py-1 rounded-md text-xs font-medium bg-amber-50 text-amber-700 border border-dashed border-amber-300"
                            title="Required by job, not detected in resume"
                          >
                            {skill} (missing)
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Resume Toggle */}
                    <div className="pt-1">
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedResumes((prev) => ({
                            ...prev,
                            [ref.id]: !prev[ref.id],
                          }))
                        }
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        {showResume ? "Hide Resume Text" : "Inspect Resume Text"}
                      </button>
                      {showResume && (
                        <pre className="mt-2 p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-700 whitespace-pre-wrap font-sans leading-relaxed">
                          {ref.resume_text}
                        </pre>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        /* Jobs Tab */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {jobs.map((job) => (
            <div
              key={job.id}
              className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between space-y-4"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-xs font-semibold text-indigo-600 uppercase tracking-wider">
                      {job.department}
                    </span>
                    <h3 className="text-lg font-bold text-slate-900 mt-0.5">
                      {job.title}
                    </h3>
                  </div>
                  <button
                    onClick={() => openEditJob(job)}
                    className="p-2 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition"
                    title="Edit job posting"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 mt-2">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" />
                    {job.location}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    Deadline: {job.application_deadline}
                  </span>
                </div>

                <p className="text-sm text-slate-600 mt-3 leading-relaxed">
                  {job.description}
                </p>
              </div>

              <div className="flex flex-wrap gap-1.5 pt-2 border-t border-slate-100">
                {job.required_skills.map((skill) => (
                  <span
                    key={skill}
                    className="px-2 py-0.5 bg-slate-100 text-slate-700 rounded text-xs font-medium"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit Job Modal */}
      {jobModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-slate-900">
                {editingJobId ? "Update Job Posting" : "Create Job Posting"}
              </h2>
              <button
                onClick={() => setJobModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveJob} className="space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Job Title
                </label>
                <input
                  type="text"
                  required
                  value={jobForm.title}
                  onChange={(e) => setJobForm({ ...jobForm, title: e.target.value })}
                  placeholder="e.g., Backend Platform Engineer"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Department
                  </label>
                  <input
                    type="text"
                    required
                    value={jobForm.department}
                    onChange={(e) =>
                      setJobForm({ ...jobForm, department: e.target.value })
                    }
                    placeholder="Engineering"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Location
                  </label>
                  <input
                    type="text"
                    required
                    value={jobForm.location}
                    onChange={(e) =>
                      setJobForm({ ...jobForm, location: e.target.value })
                    }
                    placeholder="Remote / Hybrid"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Application Deadline
                </label>
                <input
                  type="date"
                  required
                  value={jobForm.application_deadline}
                  onChange={(e) =>
                    setJobForm({ ...jobForm, application_deadline: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Required Skills (comma-separated)
                </label>
                <input
                  type="text"
                  required
                  value={jobForm.required_skills}
                  onChange={(e) =>
                    setJobForm({ ...jobForm, required_skills: e.target.value })
                  }
                  placeholder="Python, FastAPI, React, Docker"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Description
                </label>
                <textarea
                  rows={4}
                  required
                  minLength={10}
                  value={jobForm.description}
                  onChange={(e) =>
                    setJobForm({ ...jobForm, description: e.target.value })
                  }
                  placeholder="Describe role responsibilities and impact..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setJobModalOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg"
                >
                  {editingJobId ? "Save Changes" : "Create Job"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
