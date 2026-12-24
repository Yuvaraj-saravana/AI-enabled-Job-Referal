import { useEffect, useState } from "react";
import {
  Briefcase,
  Calendar,
  CheckCircle2,
  MapPin,
  Search,
  Send,
  Sparkles,
  Upload,
  X,
} from "lucide-react";
import { api } from "../api";

export default function ReferrerWorkspace() {
  const [tab, setTab] = useState("browse");
  const [jobs, setJobs] = useState([]);
  const [myReferrals, setMyReferrals] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeJob, setActiveJob] = useState(null);
  const [candidateName, setCandidateName] = useState("");
  const [candidateEmail, setCandidateEmail] = useState("");
  const [resumeText, setResumeText] = useState("");
  const [resumeFile, setResumeFile] = useState(null);
  const [referralNote, setReferralNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submittedResult, setSubmittedResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  async function loadData() {
    setLoading(true);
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
    setActiveJob(job);
    setCandidateName("");
    setCandidateEmail("");
    setResumeText("");
    setResumeFile(null);
    setReferralNote("");
    setSubmittedResult(null);
    setError("");
  }

  function handleFileChange(e) {
    const file = e.target.files?.[0];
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
    setError("");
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
      await loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  const filteredJobs = jobs.filter((j) => {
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

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-lg bg-slate-200/70 p-1">
          <button
            onClick={() => setTab("browse")}
            className={`px-4 py-2 rounded-md text-sm font-medium transition ${
              tab === "browse"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Open Job Postings ({jobs.length})
          </button>
          <button
            onClick={() => setTab("mine")}
            className={`px-4 py-2 rounded-md text-sm font-medium transition ${
              tab === "mine"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            My Referrals ({myReferrals.length})
          </button>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12 text-slate-500 text-sm">Loading jobs...</div>
      ) : tab === "browse" ? (
        <div className="space-y-4">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search jobs by title, company, location, or skill..."
              className="w-full pl-9 pr-3 py-2.5 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredJobs.map((job) => (
              <div
                key={job.id}
                className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between space-y-4"
              >
                <div>
                  <div className="flex items-center justify-between text-xs font-semibold text-indigo-600 uppercase tracking-wider">
                    <span>{job.company_name}</span>
                    <span className="text-slate-400">{job.department}</span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 mt-1">
                    {job.title}
                  </h3>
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
                  <div className="flex flex-wrap gap-1.5 mt-3">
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

                <button
                  onClick={() => openReferralModal(job)}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-lg transition"
                >
                  <Send className="w-4 h-4" />
                  Refer a Candidate
                </button>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {myReferrals.length === 0 ? (
            <div className="bg-white rounded-xl border border-slate-200 p-10 text-center text-slate-500 text-sm">
              You haven&apos;t submitted any referrals yet. Browse open roles to refer someone!
            </div>
          ) : (
            myReferrals.map((ref) => (
              <div
                key={ref.id}
                className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-base font-bold text-slate-900">
                      {ref.candidate_name}{" "}
                      <span className="text-sm font-normal text-slate-500">
                        ({ref.candidate_email})
                      </span>
                    </h3>
                    <p className="text-xs text-indigo-600 font-semibold mt-0.5 inline-flex items-center gap-1">
                      <Briefcase className="w-3.5 h-3.5" />
                      {ref.job_title}
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200">
                    {ref.match_score}% Skill Match
                  </span>
                </div>

                <div className="bg-indigo-50/70 border border-indigo-100 rounded-lg p-3">
                  <p className="text-xs font-bold text-indigo-700 uppercase tracking-wider mb-1 inline-flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5" />
                    AI Summary Generated
                  </p>
                  <p className="text-sm text-slate-800">{ref.summarized_note}</p>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {ref.extracted_skills.map((skill) => (
                    <span
                      key={skill}
                      className="px-2 py-0.5 bg-slate-100 text-slate-700 rounded text-xs font-medium"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Referral Submission Modal */}
      {activeJob && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-xl max-w-xl w-full p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="text-xs font-semibold text-indigo-600 uppercase tracking-wider">
                  Refer Candidate
                </p>
                <h2 className="text-lg font-bold text-slate-900">
                  {activeJob.title} &mdash; {activeJob.company_name}
                </h2>
              </div>
              <button
                onClick={() => setActiveJob(null)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {error && (
              <div className="mb-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-sm">
                {error}
              </div>
            )}

            {submittedResult ? (
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <h3 className="text-sm font-bold text-emerald-900">
                      Referral Submitted &amp; AI-Enriched!
                    </h3>
                    <p className="text-xs text-emerald-700 mt-0.5">
                      {submittedResult.candidate_name} has been referred to{" "}
                      {submittedResult.job_title}.
                    </p>
                  </div>
                </div>

                <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-4 space-y-2">
                  <p className="text-xs font-bold text-indigo-700 uppercase tracking-wider inline-flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    Generated 1-2 Sentence Summary
                  </p>
                  <p className="text-sm text-slate-800">
                    {submittedResult.summarized_note}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                    Extracted Skills ({submittedResult.match_score}% Job Match)
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {submittedResult.extracted_skills.map((skill) => (
                      <span
                        key={skill}
                        className="px-2.5 py-1 bg-indigo-100 text-indigo-800 rounded-md text-xs font-medium"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    onClick={() => setActiveJob(null)}
                    className="px-4 py-2 bg-slate-900 text-white text-sm font-semibold rounded-lg"
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmitReferral} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Candidate Name
                    </label>
                    <input
                      type="text"
                      required
                      value={candidateName}
                      onChange={(e) => setCandidateName(e.target.value)}
                      placeholder="Maya Patel"
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Candidate Email
                    </label>
                    <input
                      type="email"
                      required
                      value={candidateEmail}
                      onChange={(e) => setCandidateEmail(e.target.value)}
                      placeholder="maya@example.com"
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-medium text-slate-700">
                      Candidate Resume (Paste text or upload .txt)
                    </label>
                    <label className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800 cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      Upload .txt
                      <input
                        type="file"
                        accept=".txt,text/plain"
                        onChange={handleFileChange}
                        className="hidden"
                      />
                    </label>
                  </div>
                  <textarea
                    rows={5}
                    required
                    minLength={10}
                    value={resumeText}
                    onChange={(e) => setResumeText(e.target.value)}
                    placeholder="Paste resume text here (skills, experience, projects)..."
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Referral Note (AI will summarize in 1-2 sentences)
                  </label>
                  <textarea
                    rows={4}
                    required
                    minLength={10}
                    value={referralNote}
                    onChange={(e) => setReferralNote(e.target.value)}
                    placeholder="Share how you know the candidate, their key achievements, and why they fit..."
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setActiveJob(null)}
                    className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-lg disabled:opacity-60"
                  >
                    <Sparkles className="w-4 h-4" />
                    {submitting ? "Analyzing & Submitting..." : "Submit Referral"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
