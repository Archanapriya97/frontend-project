import { useEffect, useState } from "react";
import { getApiErrorMessage, http, isApiUnavailable } from "../api/client";
import { demoAdminSnapshot, demoAssignReview, demoCreateAssignment } from "../api/demoService";
import StatCard from "../components/StatCard";

const assignmentInitial = {
  title: "",
  description: "",
  dueDate: "",
  projectId: "",
};

const peerReviewInitial = {
  assignmentId: "",
  reviewerId: "",
  revieweeId: "",
  submissionId: "",
  dueDate: "",
};

export default function AdminDashboardPage() {
  const [metrics, setMetrics] = useState(null);
  const [assignments, setAssignments] = useState([]);
  const [form, setForm] = useState(assignmentInitial);
  const [reviewForm, setReviewForm] = useState(peerReviewInitial);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [submissions, setSubmissions] = useState([]);

  async function loadAdminData() {
    try {
      const [metricsResponse, assignmentsResponse, submissionsResponse] = await Promise.all([
        http.get("/admin/dashboard"),
        http.get("/admin/assignments"),
        http.get("/admin/submissions?limit=8&page=1"),
      ]);
      setMetrics(metricsResponse.data.data);
      setAssignments(assignmentsResponse.data.data);
      setSubmissions(submissionsResponse.data.data);
      setError("");
      setNotice("");
    } catch (requestError) {
      if (isApiUnavailable(requestError)) {
        const fallback = await demoAdminSnapshot();
        setMetrics(fallback.metrics);
        setAssignments(fallback.assignments);
        setSubmissions(fallback.submissions);
        setNotice("Showing demo dashboard data because backend is offline.");
        return;
      }
      setError(getApiErrorMessage(requestError, "Failed to load admin data"));
    }
  }

  useEffect(() => {
    loadAdminData();
  }, []);

  async function handleCreateAssignment(event) {
    event.preventDefault();
    try {
      await http.post("/admin/assignments", {
        ...form,
        projectId: form.projectId ? Number(form.projectId) : null,
      });
      setForm(assignmentInitial);
      await loadAdminData();
    } catch (requestError) {
      if (isApiUnavailable(requestError)) {
        await demoCreateAssignment(form);
        setForm(assignmentInitial);
        setNotice("Assignment created in demo mode.");
        await loadAdminData();
        return;
      }
      setError(getApiErrorMessage(requestError, "Failed to create assignment"));
    }
  }

  async function handleAssignReview(event) {
    event.preventDefault();
    try {
      await http.post("/admin/peer-reviews/assign", {
        assignmentId: Number(reviewForm.assignmentId),
        reviewerId: Number(reviewForm.reviewerId),
        revieweeId: Number(reviewForm.revieweeId),
        submissionId: Number(reviewForm.submissionId),
        dueDate: reviewForm.dueDate || null,
      });
      setReviewForm(peerReviewInitial);
      await loadAdminData();
    } catch (requestError) {
      if (isApiUnavailable(requestError)) {
        await demoAssignReview(reviewForm);
        setReviewForm(peerReviewInitial);
        setNotice("Peer review assigned in demo mode.");
        await loadAdminData();
        return;
      }
      setError(getApiErrorMessage(requestError, "Failed to assign peer review"));
    }
  }

  return (
    <div className="space-y-6">
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Assignments" value={metrics?.totalAssignments ?? 0} accent="sea" />
        <StatCard label="Reviews" value={metrics?.totalReviews ?? 0} accent="amber" />
        <StatCard label="Pending Reviews" value={metrics?.pendingReviews ?? 0} accent="coral" />
        <StatCard label="Avg Rating" value={metrics?.averageReviewRating ?? "0.00"} accent="sea" />
      </section>

      {notice ? <p className="rounded-xl bg-brand-sea/20 p-3 text-sm text-brand-ink">{notice}</p> : null}
      {error ? <p className="rounded-xl bg-brand-coral/10 p-3 text-sm text-brand-coral">{error}</p> : null}

      <section className="grid gap-5 xl:grid-cols-2">
        <form onSubmit={handleCreateAssignment} className="space-y-3 rounded-2xl border border-brand-ink/10 bg-white p-5">
          <h3 className="text-lg font-semibold text-brand-ink">Create Assignment</h3>
          <input
            required
            placeholder="Assignment title"
            value={form.title}
            onChange={(event) => setForm((prev) => ({ ...prev, title: event.target.value }))}
            className="w-full rounded-lg border border-brand-ink/20 px-3 py-2"
          />
          <textarea
            placeholder="Description"
            value={form.description}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, description: event.target.value }))
            }
            className="h-24 w-full rounded-lg border border-brand-ink/20 px-3 py-2"
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              required
              type="datetime-local"
              value={form.dueDate}
              onChange={(event) => setForm((prev) => ({ ...prev, dueDate: event.target.value }))}
              className="w-full rounded-lg border border-brand-ink/20 px-3 py-2"
            />
            <input
              placeholder="Project ID (optional)"
              value={form.projectId}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, projectId: event.target.value }))
              }
              className="w-full rounded-lg border border-brand-ink/20 px-3 py-2"
            />
          </div>
          <button className="rounded-lg bg-brand-ink px-4 py-2 text-white">Create</button>
        </form>

        <form onSubmit={handleAssignReview} className="space-y-3 rounded-2xl border border-brand-ink/10 bg-white p-5">
          <h3 className="text-lg font-semibold text-brand-ink">Assign Peer Review</h3>
          {[
            ["assignmentId", "Assignment ID"],
            ["reviewerId", "Reviewer User ID"],
            ["revieweeId", "Reviewee User ID"],
            ["submissionId", "Submission ID"],
          ].map(([key, label]) => (
            <input
              key={key}
              required
              placeholder={label}
              value={reviewForm[key]}
              onChange={(event) =>
                setReviewForm((prev) => ({ ...prev, [key]: event.target.value }))
              }
              className="w-full rounded-lg border border-brand-ink/20 px-3 py-2"
            />
          ))}
          <input
            type="datetime-local"
            value={reviewForm.dueDate}
            onChange={(event) =>
              setReviewForm((prev) => ({ ...prev, dueDate: event.target.value }))
            }
            className="w-full rounded-lg border border-brand-ink/20 px-3 py-2"
          />
          <button className="rounded-lg bg-brand-sea px-4 py-2 text-brand-ink">Assign</button>
        </form>
      </section>

      <section className="rounded-2xl border border-brand-ink/10 bg-white p-5">
        <h3 className="text-lg font-semibold text-brand-ink">Assignments</h3>
        <div className="mt-3 grid gap-3">
          {assignments.map((item) => (
            <article key={item.id} className="rounded-xl border border-brand-ink/10 p-3">
              <p className="font-medium text-brand-ink">{item.title}</p>
              <p className="text-sm text-brand-ink/70">Due: {new Date(item.due_date).toLocaleString()}</p>
              <p className="text-sm text-brand-ink/70">
                Submissions: {item.submission_count} • Review Assignments: {item.review_assignment_count}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-brand-ink/10 bg-white p-5">
        <h3 className="text-lg font-semibold text-brand-ink">Recent Submissions</h3>
        <div className="mt-3 overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead>
              <tr className="text-brand-ink/60">
                <th className="py-2">ID</th>
                <th className="py-2">Student</th>
                <th className="py-2">Assignment</th>
                <th className="py-2">Version</th>
                <th className="py-2">Reviews</th>
              </tr>
            </thead>
            <tbody>
              {submissions.map((row) => (
                <tr key={row.id} className="border-t border-brand-ink/10">
                  <td className="py-2">#{row.id}</td>
                  <td className="py-2">{row.student_name}</td>
                  <td className="py-2">{row.assignment_title}</td>
                  <td className="py-2">v{row.version_number}</td>
                  <td className="py-2">{row.review_count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
