import { useEffect, useState } from "react";
import { getApiErrorMessage, http, isApiUnavailable } from "../api/client";
import {
  demoCreateProject,
  demoJoinProject,
  demoStudentSnapshot,
  demoSubmitReview,
  demoSubmitWork,
} from "../api/demoService";
import StatCard from "../components/StatCard";

const projectInitial = { name: "", description: "" };
const submissionInitial = { assignmentId: "", contentText: "", submissionFile: null };

export default function StudentWorkspacePage() {
  const [projects, setProjects] = useState([]);
  const [assignedReviews, setAssignedReviews] = useState([]);
  const [feedback, setFeedback] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [projectForm, setProjectForm] = useState(projectInitial);
  const [joinId, setJoinId] = useState("");
  const [submission, setSubmission] = useState(submissionInitial);
  const [reviewDrafts, setReviewDrafts] = useState({});
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function loadData() {
    try {
      const [projectRes, reviewRes, feedbackRes, notificationRes] = await Promise.all([
        http.get("/student/projects?limit=8&page=1"),
        http.get("/student/reviews/assigned"),
        http.get("/student/feedback/received"),
        http.get("/student/notifications"),
      ]);
      setProjects(projectRes.data.data);
      setAssignedReviews(reviewRes.data.data);
      setFeedback(feedbackRes.data.data);
      setNotifications(notificationRes.data.data);
      setError("");
      setNotice("");
    } catch (requestError) {
      if (isApiUnavailable(requestError)) {
        const fallback = await demoStudentSnapshot();
        setProjects(fallback.projects);
        setAssignedReviews(fallback.assignedReviews);
        setFeedback(fallback.feedback);
        setNotifications(fallback.notifications);
        setNotice("Showing demo workspace data because backend is offline.");
        return;
      }
      setError(getApiErrorMessage(requestError, "Failed to load student data"));
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleCreateProject(event) {
    event.preventDefault();
    try {
      await http.post("/student/projects", projectForm);
      setProjectForm(projectInitial);
      await loadData();
    } catch (requestError) {
      if (isApiUnavailable(requestError)) {
        await demoCreateProject(projectForm);
        setProjectForm(projectInitial);
        setNotice("Project created in demo mode.");
        await loadData();
        return;
      }
      setError(getApiErrorMessage(requestError, "Failed to create project"));
    }
  }

  async function handleJoinProject(event) {
    event.preventDefault();
    try {
      await http.post("/student/projects/join", { projectId: Number(joinId) });
      setJoinId("");
      await loadData();
    } catch (requestError) {
      if (isApiUnavailable(requestError)) {
        await demoJoinProject(Number(joinId));
        setJoinId("");
        setNotice("Joined project in demo mode.");
        await loadData();
        return;
      }
      setError(getApiErrorMessage(requestError, "Failed to join project"));
    }
  }

  async function handleSubmitWork(event) {
    event.preventDefault();
    try {
      const formData = new FormData();
      formData.append("assignmentId", submission.assignmentId);
      formData.append("contentText", submission.contentText);
      if (submission.submissionFile) {
        formData.append("submissionFile", submission.submissionFile);
      }
      await http.post("/student/submissions", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setSubmission(submissionInitial);
      await loadData();
    } catch (requestError) {
      if (isApiUnavailable(requestError)) {
        await demoSubmitWork(Number(submission.assignmentId));
        setSubmission(submissionInitial);
        setNotice("Submission uploaded in demo mode.");
        await loadData();
        return;
      }
      setError(getApiErrorMessage(requestError, "Failed to submit work"));
    }
  }

  async function handleSubmitReview(assignmentId) {
    const draft = reviewDrafts[assignmentId];
    if (!draft) return;

    try {
      await http.post("/student/reviews", {
        peerReviewAssignmentId: assignmentId,
        ratings: {
          clarity: Number(draft.clarity || 0),
          correctness: Number(draft.correctness || 0),
          completeness: Number(draft.completeness || 0),
        },
        comments: draft.comments || "",
        strengths: draft.strengths || "",
        improvements: draft.improvements || "",
      });
      await loadData();
    } catch (requestError) {
      if (isApiUnavailable(requestError)) {
        await demoSubmitReview(assignmentId);
        setNotice("Review submitted in demo mode.");
        await loadData();
        return;
      }
      setError(getApiErrorMessage(requestError, "Failed to submit review"));
    }
  }

  return (
    <div className="space-y-6">
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Projects" value={projects.length} accent="sea" />
        <StatCard label="Assigned Reviews" value={assignedReviews.length} accent="amber" />
        <StatCard label="Feedback Received" value={feedback.length} accent="coral" />
        <StatCard label="Notifications" value={notifications.length} accent="sea" />
      </section>

      {notice ? <p className="rounded-xl bg-brand-sea/20 p-3 text-sm text-brand-ink">{notice}</p> : null}
      {error ? <p className="rounded-xl bg-brand-coral/10 p-3 text-sm text-brand-coral">{error}</p> : null}

      <section className="grid gap-5 xl:grid-cols-2">
        <form onSubmit={handleCreateProject} className="space-y-3 rounded-2xl border border-brand-ink/10 bg-white p-5">
          <h3 className="text-lg font-semibold text-brand-ink">Create Project</h3>
          <input
            required
            placeholder="Project name"
            value={projectForm.name}
            onChange={(event) =>
              setProjectForm((prev) => ({ ...prev, name: event.target.value }))
            }
            className="w-full rounded-lg border border-brand-ink/20 px-3 py-2"
          />
          <textarea
            placeholder="Description"
            value={projectForm.description}
            onChange={(event) =>
              setProjectForm((prev) => ({ ...prev, description: event.target.value }))
            }
            className="h-24 w-full rounded-lg border border-brand-ink/20 px-3 py-2"
          />
          <button className="rounded-lg bg-brand-ink px-4 py-2 text-white">Create</button>
        </form>

        <form onSubmit={handleJoinProject} className="space-y-3 rounded-2xl border border-brand-ink/10 bg-white p-5">
          <h3 className="text-lg font-semibold text-brand-ink">Join Existing Project</h3>
          <input
            required
            placeholder="Project ID"
            value={joinId}
            onChange={(event) => setJoinId(event.target.value)}
            className="w-full rounded-lg border border-brand-ink/20 px-3 py-2"
          />
          <button className="rounded-lg bg-brand-sea px-4 py-2 text-brand-ink">Join</button>
        </form>
      </section>

      <section className="rounded-2xl border border-brand-ink/10 bg-white p-5">
        <h3 className="text-lg font-semibold text-brand-ink">Upload Submission</h3>
        <form className="mt-3 grid gap-3" onSubmit={handleSubmitWork}>
          <input
            required
            placeholder="Assignment ID"
            value={submission.assignmentId}
            onChange={(event) =>
              setSubmission((prev) => ({ ...prev, assignmentId: event.target.value }))
            }
            className="w-full rounded-lg border border-brand-ink/20 px-3 py-2"
          />
          <textarea
            placeholder="Submission text"
            value={submission.contentText}
            onChange={(event) =>
              setSubmission((prev) => ({ ...prev, contentText: event.target.value }))
            }
            className="h-24 w-full rounded-lg border border-brand-ink/20 px-3 py-2"
          />
          <input
            type="file"
            onChange={(event) =>
              setSubmission((prev) => ({ ...prev, submissionFile: event.target.files?.[0] || null }))
            }
            className="w-full rounded-lg border border-brand-ink/20 px-3 py-2"
          />
          <button className="w-fit rounded-lg bg-brand-ink px-4 py-2 text-white">Submit</button>
        </form>
      </section>

      <section className="rounded-2xl border border-brand-ink/10 bg-white p-5">
        <h3 className="text-lg font-semibold text-brand-ink">Assigned Peer Reviews</h3>
        <div className="mt-3 space-y-4">
          {assignedReviews.map((item) => (
            <article key={item.id} className="rounded-xl border border-brand-ink/10 p-4">
              <p className="font-medium text-brand-ink">{item.assignment_title}</p>
              <p className="text-sm text-brand-ink/70">Reviewing: {item.reviewee_name}</p>
              <p className="text-sm text-brand-ink/70">Status: {item.status}</p>

              <div className="mt-3 grid gap-2 sm:grid-cols-3">
                {["clarity", "correctness", "completeness"].map((metric) => (
                  <input
                    key={metric}
                    type="number"
                    min="1"
                    max="5"
                    placeholder={metric}
                    value={reviewDrafts[item.id]?.[metric] || ""}
                    onChange={(event) =>
                      setReviewDrafts((prev) => ({
                        ...prev,
                        [item.id]: { ...prev[item.id], [metric]: event.target.value },
                      }))
                    }
                    className="w-full rounded-lg border border-brand-ink/20 px-3 py-2"
                  />
                ))}
              </div>
              <textarea
                placeholder="Comments"
                value={reviewDrafts[item.id]?.comments || ""}
                onChange={(event) =>
                  setReviewDrafts((prev) => ({
                    ...prev,
                    [item.id]: { ...prev[item.id], comments: event.target.value },
                  }))
                }
                className="mt-2 h-20 w-full rounded-lg border border-brand-ink/20 px-3 py-2"
              />
              <button
                onClick={() => handleSubmitReview(item.id)}
                className="mt-2 rounded-lg bg-brand-sea px-4 py-2 text-brand-ink"
              >
                Submit Review
              </button>
            </article>
          ))}
        </div>
      </section>

      <section className="grid gap-5 xl:grid-cols-2">
        <div className="rounded-2xl border border-brand-ink/10 bg-white p-5">
          <h3 className="text-lg font-semibold text-brand-ink">Feedback Received</h3>
          <div className="mt-3 space-y-3">
            {feedback.map((entry) => (
              <article key={entry.review_id} className="rounded-xl border border-brand-ink/10 p-3">
                <p className="font-medium text-brand-ink">{entry.assignment_title}</p>
                <p className="text-sm text-brand-ink/70">Rating: {entry.overall_rating}</p>
                <p className="text-sm text-brand-ink/70">{entry.comments}</p>
              </article>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-brand-ink/10 bg-white p-5">
          <h3 className="text-lg font-semibold text-brand-ink">Notifications</h3>
          <div className="mt-3 space-y-3">
            {notifications.map((note) => (
              <article key={note.id} className="rounded-xl border border-brand-ink/10 p-3">
                <p className="font-medium text-brand-ink">{note.title}</p>
                <p className="text-sm text-brand-ink/70">{note.message}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
