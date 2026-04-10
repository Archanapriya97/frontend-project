const KEYS = {
  users: "prp_demo_users",
  adminAssignments: "prp_demo_assignments",
  adminSubmissions: "prp_demo_submissions",
  studentProjects: "prp_demo_projects",
  studentReviews: "prp_demo_reviews",
  studentFeedback: "prp_demo_feedback",
  studentNotifications: "prp_demo_notifications",
};

const DEFAULT_USERS = [
  {
    id: 1,
    fullName: "Platform Admin",
    email: "admin@campus.edu",
    password: "Admin@1234",
    role: "ADMIN",
  },
  {
    id: 2,
    fullName: "Demo Student",
    email: "student@campus.edu",
    password: "Student@1234",
    role: "STUDENT",
  },
];

const DEFAULT_ASSIGNMENTS = [
  {
    id: 101,
    title: "AI Ethics Reflection",
    due_date: new Date(Date.now() + 3 * 86400000).toISOString(),
    submission_count: 2,
    review_assignment_count: 2,
  },
  {
    id: 102,
    title: "Distributed Systems Mini Project",
    due_date: new Date(Date.now() + 7 * 86400000).toISOString(),
    submission_count: 3,
    review_assignment_count: 3,
  },
];

const DEFAULT_SUBMISSIONS = [
  { id: 201, student_name: "Demo Student", assignment_title: "AI Ethics Reflection", version_number: 2, review_count: 1 },
  { id: 202, student_name: "Priya Shah", assignment_title: "Distributed Systems Mini Project", version_number: 1, review_count: 0 },
];

const DEFAULT_PROJECTS = [
  { id: 301, name: "Data Viz Squad", description: "Building a visual analytics prototype" },
  { id: 302, name: "Cloud Dev Team", description: "Deploying multi-service classroom app" },
];

const DEFAULT_REVIEWS = [
  { id: 401, assignment_title: "AI Ethics Reflection", reviewee_name: "Rahul Verma", status: "PENDING" },
  { id: 402, assignment_title: "Distributed Systems Mini Project", reviewee_name: "Aarav Mehta", status: "PENDING" },
];

const DEFAULT_FEEDBACK = [
  { review_id: 501, assignment_title: "AI Ethics Reflection", overall_rating: "4.33", comments: "Excellent structure and solid references." },
];

const DEFAULT_NOTIFICATIONS = [
  { id: 601, title: "New peer review assigned", message: "You have 2 pending peer reviews." },
  { id: 602, title: "Feedback received", message: "Your latest submission has new feedback." },
];

function readJson(key, fallback) {
  const cached = localStorage.getItem(key);
  if (!cached) return fallback;
  try {
    return JSON.parse(cached);
  } catch {
    return fallback;
  }
}

function writeJson(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

function ensureDefaults() {
  if (!localStorage.getItem(KEYS.users)) writeJson(KEYS.users, DEFAULT_USERS);
  if (!localStorage.getItem(KEYS.adminAssignments)) writeJson(KEYS.adminAssignments, DEFAULT_ASSIGNMENTS);
  if (!localStorage.getItem(KEYS.adminSubmissions)) writeJson(KEYS.adminSubmissions, DEFAULT_SUBMISSIONS);
  if (!localStorage.getItem(KEYS.studentProjects)) writeJson(KEYS.studentProjects, DEFAULT_PROJECTS);
  if (!localStorage.getItem(KEYS.studentReviews)) writeJson(KEYS.studentReviews, DEFAULT_REVIEWS);
  if (!localStorage.getItem(KEYS.studentFeedback)) writeJson(KEYS.studentFeedback, DEFAULT_FEEDBACK);
  if (!localStorage.getItem(KEYS.studentNotifications)) writeJson(KEYS.studentNotifications, DEFAULT_NOTIFICATIONS);
}

function makeDemoToken(id) {
  return `demo_${id}_${Date.now()}`;
}

function toAuthPayload(user) {
  return {
    token: makeDemoToken(user.id),
    user: {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      role: user.role,
    },
  };
}

ensureDefaults();

export function isDemoToken(token) {
  return String(token || "").startsWith("demo_");
}

export async function demoLogin({ email, password }) {
  const users = readJson(KEYS.users, DEFAULT_USERS);
  const user = users.find((item) => item.email.toLowerCase() === email.toLowerCase());
  if (!user || user.password !== password) {
    throw new Error("Invalid credentials");
  }
  return toAuthPayload(user);
}

export async function demoRegister({ fullName, email, password }) {
  const users = readJson(KEYS.users, DEFAULT_USERS);
  const alreadyExists = users.some((item) => item.email.toLowerCase() === email.toLowerCase());
  if (alreadyExists) {
    throw new Error("Email is already registered");
  }

  const nextId = Math.max(...users.map((item) => item.id)) + 1;
  const student = {
    id: nextId,
    fullName,
    email,
    password,
    role: "STUDENT",
  };
  users.push(student);
  writeJson(KEYS.users, users);
  return toAuthPayload(student);
}

export async function demoAdminSnapshot() {
  const assignments = readJson(KEYS.adminAssignments, DEFAULT_ASSIGNMENTS);
  const submissions = readJson(KEYS.adminSubmissions, DEFAULT_SUBMISSIONS);
  const reviewCount = assignments.reduce((total, row) => total + Number(row.review_assignment_count || 0), 0);
  return {
    metrics: {
      totalAssignments: assignments.length,
      totalReviews: reviewCount,
      pendingReviews: Math.max(reviewCount - 1, 0),
      averageReviewRating: "4.37",
    },
    assignments,
    submissions,
  };
}

export async function demoCreateAssignment(form) {
  const assignments = readJson(KEYS.adminAssignments, DEFAULT_ASSIGNMENTS);
  const nextId = Math.max(...assignments.map((item) => item.id)) + 1;
  assignments.unshift({
    id: nextId,
    title: form.title,
    due_date: new Date(form.dueDate || Date.now() + 5 * 86400000).toISOString(),
    submission_count: 0,
    review_assignment_count: 0,
  });
  writeJson(KEYS.adminAssignments, assignments);
}

export async function demoAssignReview(reviewForm) {
  const assignments = readJson(KEYS.adminAssignments, DEFAULT_ASSIGNMENTS);
  const target = assignments.find((item) => item.id === Number(reviewForm.assignmentId));
  if (target) {
    target.review_assignment_count = Number(target.review_assignment_count || 0) + 1;
  }
  writeJson(KEYS.adminAssignments, assignments);
}

export async function demoStudentSnapshot() {
  return {
    projects: readJson(KEYS.studentProjects, DEFAULT_PROJECTS),
    assignedReviews: readJson(KEYS.studentReviews, DEFAULT_REVIEWS),
    feedback: readJson(KEYS.studentFeedback, DEFAULT_FEEDBACK),
    notifications: readJson(KEYS.studentNotifications, DEFAULT_NOTIFICATIONS),
  };
}

export async function demoCreateProject(projectForm) {
  const projects = readJson(KEYS.studentProjects, DEFAULT_PROJECTS);
  const nextId = Math.max(...projects.map((item) => item.id)) + 1;
  projects.unshift({ id: nextId, name: projectForm.name, description: projectForm.description || "" });
  writeJson(KEYS.studentProjects, projects);
}

export async function demoJoinProject(projectId) {
  const notifications = readJson(KEYS.studentNotifications, DEFAULT_NOTIFICATIONS);
  notifications.unshift({
    id: Date.now(),
    title: "Project joined",
    message: `Successfully joined project #${projectId}.`,
  });
  writeJson(KEYS.studentNotifications, notifications);
}

export async function demoSubmitWork(assignmentId) {
  const notifications = readJson(KEYS.studentNotifications, DEFAULT_NOTIFICATIONS);
  notifications.unshift({
    id: Date.now(),
    title: "Submission uploaded",
    message: `Submission for assignment #${assignmentId} saved successfully.`,
  });
  writeJson(KEYS.studentNotifications, notifications);
}

export async function demoSubmitReview(assignmentId) {
  const reviews = readJson(KEYS.studentReviews, DEFAULT_REVIEWS).map((item) => {
    if (item.id === assignmentId) return { ...item, status: "COMPLETED" };
    return item;
  });
  writeJson(KEYS.studentReviews, reviews);
}
