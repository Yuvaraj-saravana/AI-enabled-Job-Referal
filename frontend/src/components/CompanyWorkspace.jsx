import { useEffect, useState } from "react";
import {
  ArrowRight,
  Briefcase,
  Calendar,
  Edit3,
  FileText,
  MapPin,
  Plus,
  Search,
  Sparkles,
  Users,
} from "lucide-react";
import { api } from "../api";
import { AISummaryCard } from "./ui/AISummaryCard";
import { Badge } from "./ui/Badge";
import { EmptyState, SkeletonList } from "./ui/EmptyState";
import { Modal } from "./ui/Modal";
import { Pagination } from "./ui/Pagination";
import { StatCard } from "./ui/StatCard";

const EMPTY_JOB = {
  title: "",
  department: "",
  description: "",
  required_skills: "",
  location: "",
  application_deadline: "",
};

const PAGE_SIZE = 5;

function getDeadlineStatus(deadlineStr) {
  if (!deadlineStr) return { label: "Open", variant: "success" };
  const today = new Date().toISOString().slice(0, 10);
  return deadlineStr >= today
    ? { label: "Active", variant: "success" }
    : { label: "Expired", variant: "warning" };
}

export default function CompanyWorkspace({ user, activePage, onNavigate, addToast }) {
  const [jobs, setJobs] = useState([]);
  const [referrals, setReferrals] = useState([]);
  const [selectedJobFilter, setSelectedJobFilter] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [jobSearch, setJobSearch] = useState("");
  const [page, setPage] = useState(1);
  const [resumeModalRef, setResumeModalRef] = useState(null);
  const [jobModalOpen, setJobModalOpen] = useState(false);
  const [editingJobId, setEditingJobId] = useState(null);
  const [jobForm, setJobForm] = useState(EMPTY_JOB);
  const [savingJob, setSavingJob] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  async function loadData() {
    setLoading(true);
    setError("");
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

  useEffect(() => {
    setPage(1);
  }, [selectedJobFilter, searchQuery, activePage]);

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
    setSavingJob(true);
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
        addToast("Job posting updated successfully.");
      } else {
        await api.createJob(payload);
        addToast("New job posting published.");
      }
      setJobModalOpen(false);
      await loadData();
    } catch (err) {
      addToast(err.message, "error");
    } finally {
      setSavingJob(false);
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

  const totalPages = Math.max(1, Math.ceil(filteredReferrals.length / PAGE_SIZE));
  const paginatedReferrals = filteredReferrals.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE
  );

  const filteredJobs = jobs.filter((j) => {
    if (!jobSearch.trim()) return true;
    const q = jobSearch.toLowerCase();
    return (
      j.title.toLowerCase().includes(q) ||
      j.department.toLowerCase().includes(q) ||
      j.location.toLowerCase().includes(q) ||
      j.required_skills.some((s) => s.toLowerCase().includes(q))
    );
  });

  const avgMatch =
    referrals.length > 0
      ? Math.round(
          referrals.reduce((acc, r) => acc + r.match_score, 0) / referrals.length
        )
      : 0;

  return (
    <div className="space-y-6 animate-fade-in">
      {error && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-[#DC2626] text-xs font-medium">
          {error}
        </div>
      )}

      {loading ? (
        <SkeletonList rows={3} />
      ) : activePage === "overview" ? (
        <>
          {/* Welcome Banner */}
          <div className="bg-white rounded-xl border border-[#E2E8F0] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-[#0F172A]">
                Welcome back, {user.company_name || user.name}
              </h2>
              <p className="text-sm text-[#64748B] mt-1">
                Monitor incoming candidate referrals, review AI-extracted skill matches, and
                manage open requisitions.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => onNavigate("referrals")}
                className="h-9 px-3.5 rounded-lg border border-[#E2E8F0] bg-white hover:bg-slate-50 text-xs font-semibold text-[#0F172A] transition"
              >
                Review Referrals
              </button>
              <button
                type="button"
                onClick={openCreateJob}
                className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold transition"
              >
                <Plus className="w-4 h-4" />
                Create Job
              </button>
            </div>
          </div>

          {/* KPI Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <StatCard
              label="Active Job Postings"
              value={jobs.length}
              helper="Open roles accepting referrals"
              icon={Briefcase}
              tone="blue"
            />
            <StatCard
              label="Referrals Received"
              value={referrals.length}
              helper="AI-enriched candidate profiles"
              icon={Users}
              tone="green"
            />
            <StatCard
              label="Avg. Skill Alignment"
              value={`${avgMatch}%`}
              helper="Matched against job requirements"
              icon={Sparkles}
              tone="amber"
            />
          </div>

          {/* Pipeline & Recent Referrals */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-white rounded-xl border border-[#E2E8F0] p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-[#0F172A]">
                  Recent Referrals
                </h3>
                <button
                  type="button"
                  onClick={() => onNavigate("referrals")}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8]"
                >
                  View all <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {referrals.length === 0 ? (
                <EmptyState
                  icon={Users}
                  title="No referrals yet"
                  description="Incoming referrals from your network will appear here with AI summaries."
                />
              ) : (
                <div className="divide-y divide-[#E2E8F0]">
                  {referrals.slice(0, 4).map((ref) => (
                    <div key={ref.id} className="py-3.5 first:pt-0 last:pb-0 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <p className="text-sm font-semibold text-[#0F172A]">
                            {ref.candidate_name}
                          </p>
                          <p className="text-xs text-[#64748B]">
                            Referred for <span className="font-medium text-[#0F172A]">{ref.job_title}</span> by {ref.referrer_name}
                          </p>
                        </div>
                        <Badge
                          variant={
                            ref.match_score >= 70
                              ? "success"
                              : ref.match_score >= 40
                              ? "warning"
                              : "neutral"
                          }
                        >
                          {ref.match_score}% Match
                        </Badge>
                      </div>
                      <p className="text-xs text-[#64748B] line-clamp-2">
                        {ref.summarized_note}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white rounded-xl border border-[#E2E8F0] p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-[#0F172A]">
                  Pipeline by Role
                </h3>
                <button
                  type="button"
                  onClick={() => onNavigate("jobs")}
                  className="text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8]"
                >
                  Manage
                </button>
              </div>
              <div className="space-y-3">
                {jobs.map((job) => {
                  const count = referrals.filter((r) => r.job_id === job.id).length;
                  return (
                    <div
                      key={job.id}
                      className="p-3 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#0F172A] truncate">
                          {job.title}
                        </p>
                        <p className="text-[11px] text-[#64748B] truncate">
                          {job.department} &bull; {job.location}
                        </p>
                      </div>
                      <Badge variant="primary">{count} referrals</Badge>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </>
      ) : activePage === "jobs" ? (
        /* Job Management View */
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={jobSearch}
                onChange={(e) => setJobSearch(e.target.value)}
                placeholder="Filter jobs by title, department, or skill..."
                className="w-full h-10 pl-9 pr-3 bg-white border border-[#E2E8F0] rounded-lg text-sm"
              />
            </div>
            <button
              type="button"
              onClick={openCreateJob}
              className="inline-flex items-center justify-center gap-1.5 h-10 px-4 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold rounded-lg transition"
            >
              <Plus className="w-4 h-4" />
              Create Job Posting
            </button>
          </div>

          {filteredJobs.length === 0 ? (
            <EmptyState
              icon={Briefcase}
              title="No job postings found"
              description="Create a job posting or adjust your search filter."
            />
          ) : (
            <div className="bg-white rounded-xl border border-[#E2E8F0] overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[11px] font-semibold text-[#64748B] uppercase tracking-wider">
                      <th className="py-3 px-4">Role &amp; Department</th>
                      <th className="py-3 px-4">Location</th>
                      <th className="py-3 px-4">Required Skills</th>
                      <th className="py-3 px-4">Deadline</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0] text-sm">
                    {filteredJobs.map((job) => {
                      const status = getDeadlineStatus(job.application_deadline);
                      return (
                        <tr key={job.id} className="hover:bg-slate-50/70 transition">
                          <td className="py-3.5 px-4">
                            <p className="font-semibold text-[#0F172A]">{job.title}</p>
                            <p className="text-xs text-[#64748B]">{job.department}</p>
                          </td>
                          <td className="py-3.5 px-4 text-xs text-[#64748B]">
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="w-3.5 h-3.5" />
                              {job.location}
                            </span>
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="flex flex-wrap gap-1 max-w-xs">
                              {job.required_skills.map((skill) => (
                                <Badge key={skill} variant="neutral">
                                  {skill}
                                </Badge>
                              ))}
                            </div>
                          </td>
                          <td className="py-3.5 px-4 text-xs text-[#64748B] whitespace-nowrap">
                            <span className="inline-flex items-center gap-1">
                              <Calendar className="w-3.5 h-3.5" />
                              {job.application_deadline}
                            </span>
                          </td>
                          <td className="py-3.5 px-4">
                            <Badge variant={status.variant}>{status.label}</Badge>
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <button
                              type="button"
                              onClick={() => openEditJob(job)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#E2E8F0] text-xs font-medium text-[#0F172A] hover:bg-slate-100 transition"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                              Edit
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Referral Management View */
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search candidates, emails, roles, or extracted skills..."
                className="w-full h-10 pl-9 pr-3 bg-white border border-[#E2E8F0] rounded-lg text-sm"
              />
            </div>
            <select
              value={selectedJobFilter}
              onChange={(e) => setSelectedJobFilter(e.target.value)}
              className="h-10 px-3 bg-white border border-[#E2E8F0] rounded-lg text-sm text-[#0F172A]"
            >
              <option value="">All Job Postings</option>
              {jobs.map((j) => (
                <option key={j.id} value={j.id}>
                  {j.title}
                </option>
              ))}
            </select>
          </div>

          {paginatedReferrals.length === 0 ? (
            <EmptyState
              icon={Users}
              title="No matching referrals"
              description="Try clearing your search or job filter to see all candidate referrals."
            />
          ) : (
            <div className="space-y-4">
              {paginatedReferrals.map((ref) => {
                const matchedSet = new Set(
                  ref.matched_skills.map((s) => s.toLowerCase())
                );
                return (
                  <div
                    key={ref.id}
                    className="bg-white rounded-xl border border-[#E2E8F0] p-5 shadow-xs space-y-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2.5 flex-wrap">
                          <h3 className="text-base font-bold text-[#0F172A]">
                            {ref.candidate_name}
                          </h3>
                          <Badge variant="primary">{ref.job_title}</Badge>
                        </div>
                        <p className="text-xs text-[#64748B] mt-1">
                          {ref.candidate_email} &bull; Referred by{" "}
                          <span className="font-medium text-[#0F172A]">
                            {ref.referrer_name}
                          </span>{" "}
                          ({ref.referrer_email})
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <Badge
                          variant={
                            ref.match_score >= 70
                              ? "success"
                              : ref.match_score >= 40
                              ? "warning"
                              : "neutral"
                          }
                        >
                          {ref.match_score}% Skill Match
                        </Badge>
                        <button
                          type="button"
                          onClick={() => setResumeModalRef(ref)}
                          className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-[#E2E8F0] bg-white hover:bg-slate-50 text-xs font-medium text-[#0F172A] transition"
                        >
                          <FileText className="w-3.5 h-3.5 text-[#64748B]" />
                          View Resume
                        </button>
                      </div>
                    </div>

                    <AISummaryCard
                      summary={ref.summarized_note}
                      originalNote={ref.referral_note}
                    />

                    <div>
                      <p className="text-[11px] font-semibold text-[#64748B] uppercase tracking-wider mb-2">
                        Extracted Resume Skills
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {ref.extracted_skills.map((skill) => {
                          const isMatch = matchedSet.has(skill.toLowerCase());
                          return (
                            <Badge
                              key={skill}
                              variant={isMatch ? "success" : "neutral"}
                            >
                              {skill}
                              {isMatch ? " ✓" : ""}
                            </Badge>
                          );
                        })}
                        {ref.missing_skills.map((skill) => (
                          <Badge
                            key={`missing-${skill}`}
                            variant="dashedWarning"
                            title="Required by job, not detected in resume"
                          >
                            {skill} (missing)
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })}

              <Pagination
                page={page}
                totalPages={totalPages}
                onPageChange={setPage}
              />
            </div>
          )}
        </div>
      )}

      {/* Resume Preview Modal */}
      <Modal
        open={!!resumeModalRef}
        onClose={() => setResumeModalRef(null)}
        title={resumeModalRef ? `${resumeModalRef.candidate_name} — Resume` : ""}
        subtitle={
          resumeModalRef
            ? `${resumeModalRef.candidate_email} • Applied for ${resumeModalRef.job_title}`
            : ""
        }
        maxWidth="max-w-2xl"
      >
        {resumeModalRef && (
          <pre className="p-4 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-xs text-[#0F172A] whitespace-pre-wrap font-sans leading-relaxed">
            {resumeModalRef.resume_text}
          </pre>
        )}
      </Modal>

      {/* Create / Edit Job Modal */}
      <Modal
        open={jobModalOpen}
        onClose={() => setJobModalOpen(false)}
        title={editingJobId ? "Update Job Posting" : "Create Job Posting"}
        subtitle="Provide role details and required skills for candidate matching."
      >
        <form onSubmit={handleSaveJob} className="space-y-3.5">
          <div>
            <label className="block text-xs font-medium text-[#0F172A] mb-1">
              Job Title
            </label>
            <input
              type="text"
              required
              value={jobForm.title}
              onChange={(e) => setJobForm({ ...jobForm, title: e.target.value })}
              placeholder="e.g., Senior Backend Engineer"
              className="w-full h-10 px-3 border border-[#E2E8F0] rounded-lg text-sm"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#0F172A] mb-1">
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
                className="w-full h-10 px-3 border border-[#E2E8F0] rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#0F172A] mb-1">
                Location
              </label>
              <input
                type="text"
                required
                value={jobForm.location}
                onChange={(e) => setJobForm({ ...jobForm, location: e.target.value })}
                placeholder="Remote / Hybrid"
                className="w-full h-10 px-3 border border-[#E2E8F0] rounded-lg text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#0F172A] mb-1">
              Application Deadline
            </label>
            <input
              type="date"
              required
              value={jobForm.application_deadline}
              onChange={(e) =>
                setJobForm({ ...jobForm, application_deadline: e.target.value })
              }
              className="w-full h-10 px-3 border border-[#E2E8F0] rounded-lg text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#0F172A] mb-1">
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
              className="w-full h-10 px-3 border border-[#E2E8F0] rounded-lg text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#0F172A] mb-1">
              Role Description
            </label>
            <textarea
              rows={4}
              required
              minLength={10}
              value={jobForm.description}
              onChange={(e) =>
                setJobForm({ ...jobForm, description: e.target.value })
              }
              placeholder="Describe responsibilities, tech stack, and expected impact..."
              className="w-full p-3 border border-[#E2E8F0] rounded-lg text-sm"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setJobModalOpen(false)}
              className="h-9 px-4 text-xs font-medium text-[#64748B] hover:bg-slate-100 rounded-lg transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={savingJob}
              className="h-9 px-4 text-xs font-semibold bg-[#2563EB] hover:bg-[#1D4ED8] text-white rounded-lg disabled:opacity-60 transition"
            >
              {savingJob
                ? "Saving..."
                : editingJobId
                ? "Save Changes"
                : "Publish Job"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
