import { useEffect, useState } from "react";
import {
  ArrowRight,
  Briefcase,
  Calendar,
  CheckCircle2,
  Compass,
  Eye,
  MapPin,
  Search,
  Send,
  Sparkles,
  Upload,
} from "lucide-react";
import { api } from "../api";
import { AISummaryCard } from "./ui/AISummaryCard";
import { Badge } from "./ui/Badge";
import { EmptyState, SkeletonList } from "./ui/EmptyState";
import { Modal } from "./ui/Modal";
import { StatCard } from "./ui/StatCard";

export default function ReferrerWorkspace({ user, activePage, onNavigate, addToast }) {
  const [jobs, setJobs] = useState([]);
  const [myReferrals, setMyReferrals] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("");
  const [detailJob, setDetailJob] = useState(null);
  const [activeJob, setActiveJob] = useState(null);
  const [candidateName, setCandidateName] = useState("");
  const [candidateEmail, setCandidateEmail] = useState("");
  const [resumeText, setResumeText] = useState("");
  const [resumeFile, setResumeFile] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [referralNote, setReferralNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submittedResult, setSubmittedResult] = useState(null);
  const [formError, setFormError] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  async function loadData() {
    setLoading(true);
    setError("");
    try {
      const [jobsData, refsData] = await Promise.all([
        api.listJobs(false),
        api.listReferrals(),
      ]);
      setJobs(jobsData);
      setMyReferrals(refsData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function openReferralModal(job) {
    setDetailJob(null);
    setActiveJob(job);
    setCandidateName("");
    setCandidateEmail("");
    setResumeText("");
    setResumeFile(null);
    setReferralNote("");
    setSubmittedResult(null);
    setFormError("");
  }

  function loadTextFile(file) {
    if (!file) return;
    setResumeFile(file);
    const reader = new FileReader();
    reader.onload = (ev) => {
      if (typeof ev.target?.result === "string") {
        setResumeText(ev.target.result);
      }
    };
    reader.readAsText(file);
  }

  async function handleSubmitReferral(e) {
    e.preventDefault();
    setFormError("");
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("job_id", activeJob.id);
      formData.append("candidate_name", candidateName);
      formData.append("candidate_email", candidateEmail);
      formData.append("referral_note", referralNote);
      formData.append("resume_text", resumeText);
      if (resumeFile) {
        formData.append("resume_file", resumeFile);
      }

      const created = await api.submitReferral(formData);
      setSubmittedResult(created);
      addToast("Referral submitted and enriched with AI summary.");
      await loadData();
    } catch (err) {
      setFormError(err.message);
      addToast(err.message, "error");
    } finally {
      setSubmitting(false);
    }
  }

  const departments = Array.from(new Set(jobs.map((j) => j.department)));

  const filteredJobs = jobs.filter((j) => {
    if (departmentFilter && j.department !== departmentFilter) return false;
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      j.title.toLowerCase().includes(q) ||
      j.company_name.toLowerCase().includes(q) ||
      j.department.toLowerCase().includes(q) ||
      j.location.toLowerCase().includes(q) ||
      j.required_skills.some((s) => s.toLowerCase().includes(q))
    );
  });

  const avgMatch =
    myReferrals.length > 0
      ? Math.round(
          myReferrals.reduce((acc, r) => acc + r.match_score, 0) / myReferrals.length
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
          <div className="bg-white rounded-xl border border-[#E2E8F0] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-[#0F172A]">
                Welcome back, {user.name}
              </h2>
              <p className="text-sm text-[#64748B] mt-1">
                Explore open roles across partner companies and refer qualified candidates
                with instant AI skill matching.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("jobs")}
              className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold shrink-0 transition"
            >
              <Compass className="w-4 h-4" />
              Browse Open Jobs
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <StatCard
              label="Available Opportunities"
              value={jobs.length}
              helper="Open roles across companies"
              icon={Briefcase}
              tone="blue"
            />
            <StatCard
              label="Submitted Referrals"
              value={myReferrals.length}
              helper="Candidates you referred"
              icon={Send}
              tone="green"
            />
            <StatCard
              label="Avg. Role Match"
              value={`${avgMatch}%`}
              helper="Skill alignment on your referrals"
              icon={Sparkles}
              tone="amber"
            />
          </div>

          <div className="bg-white rounded-xl border border-[#E2E8F0] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[#0F172A]">
                Recently Submitted Referrals
              </h3>
              <button
                type="button"
                onClick={() => onNavigate("referrals")}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8]"
              >
                View all <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {myReferrals.length === 0 ? (
              <EmptyState
                icon={Send}
                title="No referrals submitted yet"
                description="Browse open positions and recommend talented candidates from your network."
              />
            ) : (
              <div className="divide-y divide-[#E2E8F0]">
                {myReferrals.slice(0, 3).map((ref) => (
                  <div key={ref.id} className="py-3.5 first:pt-0 last:pb-0 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-[#0F172A]">
                        {ref.candidate_name}{" "}
                        <span className="font-normal text-[#64748B]">
                          &rarr; {ref.job_title}
                        </span>
                      </p>
                      <Badge variant="success">{ref.match_score}% Match</Badge>
                    </div>
                    <p className="text-xs text-[#64748B] line-clamp-2">
                      {ref.summarized_note}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      ) : activePage === "jobs" ? (
        /* Job Explorer */
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by job title, company, location, or skill..."
                className="w-full h-10 pl-9 pr-3 bg-white border border-[#E2E8F0] rounded-lg text-sm"
              />
            </div>
            <select
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
              className="h-10 px-3 bg-white border border-[#E2E8F0] rounded-lg text-sm text-[#0F172A]"
            >
              <option value="">All Departments</option>
              {departments.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
          </div>

          {filteredJobs.length === 0 ? (
            <EmptyState
              icon={Compass}
              title="No matching opportunities"
              description="Adjust your search query or department filter to view open roles."
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredJobs.map((job) => (
                <div
                  key={job.id}
                  className="bg-white rounded-xl border border-[#E2E8F0] p-5 shadow-xs hover:shadow-sm transition-shadow flex flex-col justify-between space-y-4"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-[#2563EB]">
                        {job.company_name}
                      </span>
                      <Badge variant="neutral">{job.department}</Badge>
                    </div>
                    <h3 className="text-base font-bold text-[#0F172A] mt-1.5">
                      {job.title}
                    </h3>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-[#64748B] mt-2">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5" />
                        {job.location}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        Deadline: {job.application_deadline}
                      </span>
                    </div>
                    <p className="text-xs text-[#64748B] mt-3 line-clamp-2 leading-relaxed">
                      {job.description}
                    </p>
                    <div className="flex flex-wrap gap-1.5 mt-3">
                      {job.required_skills.map((skill) => (
                        <Badge key={skill} variant="neutral">
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-2 border-t border-[#E2E8F0]">
                    <button
                      type="button"
                      onClick={() => setDetailJob(job)}
                      className="inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-lg border border-[#E2E8F0] bg-white hover:bg-slate-50 text-xs font-semibold text-[#0F172A] transition"
                    >
                      <Eye className="w-3.5 h-3.5 text-[#64748B]" />
                      Details
                    </button>
                    <button
                      type="button"
                      onClick={() => openReferralModal(job)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 h-9 px-4 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold rounded-lg transition"
                    >
                      <Send className="w-3.5 h-3.5" />
                      Refer Candidate
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        /* My Referrals */
        <div className="space-y-4">
          {myReferrals.length === 0 ? (
            <EmptyState
              icon={Send}
              title="No referrals submitted"
              description="Once you refer a candidate, their AI summary and extracted skills will appear here."
              action={
                <button
                  type="button"
                  onClick={() => onNavigate("jobs")}
                  className="h-9 px-4 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold rounded-lg"
                >
                  Explore Open Roles
                </button>
              }
            />
          ) : (
            <div className="space-y-4">
              {myReferrals.map((ref) => (
                <div
                  key={ref.id}
                  className="bg-white rounded-xl border border-[#E2E8F0] p-5 shadow-xs space-y-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h3 className="text-base font-bold text-[#0F172A]">
                        {ref.candidate_name}{" "}
                        <span className="text-xs font-normal text-[#64748B]">
                          ({ref.candidate_email})
                        </span>
                      </h3>
                      <p className="text-xs text-[#64748B] mt-0.5">
                        Role: <span className="font-semibold text-[#2563EB]">{ref.job_title}</span>{" "}
                        &bull; Submitted {new Date(ref.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <Badge variant="success">{ref.match_score}% Skill Match</Badge>
                  </div>

                  <AISummaryCard
                    summary={ref.summarized_note}
                    originalNote={ref.referral_note}
                  />

                  <div className="flex flex-wrap gap-1.5">
                    {ref.extracted_skills.map((skill) => (
                      <Badge key={skill} variant="neutral">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Job Details Modal */}
      <Modal
        open={!!detailJob}
        onClose={() => setDetailJob(null)}
        title={detailJob?.title || ""}
        subtitle={
          detailJob ? `${detailJob.company_name} • ${detailJob.department}` : ""
        }
      >
        {detailJob && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-3 text-xs text-[#64748B]">
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" />
                {detailJob.location}
              </span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" />
                Deadline: {detailJob.application_deadline}
              </span>
            </div>
            <p className="text-sm text-[#0F172A] leading-relaxed">
              {detailJob.description}
            </p>
            <div>
              <p className="text-xs font-semibold text-[#64748B] uppercase tracking-wider mb-2">
                Required Skills
              </p>
              <div className="flex flex-wrap gap-1.5">
                {detailJob.required_skills.map((skill) => (
                  <Badge key={skill} variant="primary">
                    {skill}
                  </Badge>
                ))}
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDetailJob(null)}
                className="h-9 px-4 text-xs font-medium text-[#64748B] hover:bg-slate-100 rounded-lg"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => openReferralModal(detailJob)}
                className="inline-flex items-center gap-1.5 h-9 px-4 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold rounded-lg"
              >
                <Send className="w-3.5 h-3.5" />
                Refer Candidate
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Referral Submission Modal */}
      <Modal
        open={!!activeJob}
        onClose={() => setActiveJob(null)}
        title={activeJob ? `Refer Candidate — ${activeJob.title}` : ""}
        subtitle={activeJob ? `${activeJob.company_name} • ${activeJob.location}` : ""}
        maxWidth="max-w-xl"
      >
        {formError && (
          <div className="mb-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-[#DC2626] text-xs font-medium">
            {formError}
          </div>
        )}

        {submittedResult ? (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-[#16A34A] shrink-0 mt-0.5" />
              <div>
                <h3 className="text-sm font-semibold text-[#0F172A]">
                  Referral Submitted &amp; Enriched
                </h3>
                <p className="text-xs text-[#64748B] mt-0.5">
                  {submittedResult.candidate_name} has been referred to{" "}
                  {submittedResult.job_title}.
                </p>
              </div>
            </div>

            <AISummaryCard summary={submittedResult.summarized_note} />

            <div>
              <p className="text-xs font-semibold text-[#64748B] uppercase tracking-wider mb-2">
                Extracted Skills ({submittedResult.match_score}% Job Match)
              </p>
              <div className="flex flex-wrap gap-1.5">
                {submittedResult.extracted_skills.map((skill) => (
                  <Badge key={skill} variant="primary">
                    {skill}
                  </Badge>
                ))}
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setActiveJob(null)}
                className="h-9 px-4 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold rounded-lg"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmitReferral} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#0F172A] mb-1">
                  Candidate Name
                </label>
                <input
                  type="text"
                  required
                  value={candidateName}
                  onChange={(e) => setCandidateName(e.target.value)}
                  placeholder="Maya Patel"
                  className="w-full h-10 px-3 border border-[#E2E8F0] rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#0F172A] mb-1">
                  Candidate Email
                </label>
                <input
                  type="email"
                  required
                  value={candidateEmail}
                  onChange={(e) => setCandidateEmail(e.target.value)}
                  placeholder="maya@example.com"
                  className="w-full h-10 px-3 border border-[#E2E8F0] rounded-lg text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#0F172A] mb-1.5">
                Candidate Resume (.txt upload or paste text)
              </label>
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragging(false);
                  loadTextFile(e.dataTransfer.files?.[0]);
                }}
                className={`mb-2.5 p-3 rounded-lg border-2 border-dashed text-center transition ${
                  dragging
                    ? "border-[#2563EB] bg-blue-50/50"
                    : "border-[#E2E8F0] bg-[#F8FAFC]"
                }`}
              >
                <label className="inline-flex items-center gap-2 text-xs font-medium text-[#64748B] cursor-pointer">
                  <Upload className="w-4 h-4 text-[#2563EB]" />
                  <span>
                    {resumeFile
                      ? `Loaded: ${resumeFile.name}`
                      : "Drag & drop a .txt resume here, or click to browse"}
                  </span>
                  <input
                    type="file"
                    accept=".txt,text/plain"
                    onChange={(e) => loadTextFile(e.target.files?.[0])}
                    className="hidden"
                  />
                </label>
              </div>
              <textarea
                rows={4}
                required
                minLength={10}
                value={resumeText}
                onChange={(e) => setResumeText(e.target.value)}
                placeholder="Paste resume text here (skills, experience, projects)..."
                className="w-full p-3 border border-[#E2E8F0] rounded-lg text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#0F172A] mb-1">
                Referral Note (AI will summarize in 1–2 sentences)
              </label>
              <textarea
                rows={3}
                required
                minLength={10}
                value={referralNote}
                onChange={(e) => setReferralNote(e.target.value)}
                placeholder="Share how you know the candidate, their achievements, and role fit..."
                className="w-full p-3 border border-[#E2E8F0] rounded-lg text-sm"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setActiveJob(null)}
                className="h-9 px-4 text-xs font-medium text-[#64748B] hover:bg-slate-100 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-1.5 h-9 px-4 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold rounded-lg disabled:opacity-60 transition"
              >
                <Sparkles className="w-3.5 h-3.5" />
                {submitting ? "Processing with NLP..." : "Submit Referral"}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
