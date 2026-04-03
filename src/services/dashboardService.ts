import { connectToDatabase } from "@/lib/db";
import Blog from "@/models/Blog";
import Contact from "@/models/Contact";
import News from "@/models/News";
import Project from "@/models/Project";
import ProjectSubmission from "@/models/ProjectSubmission";
import User from "@/models/User";

type DashboardStatsOptions = {
  userId?: string;
  role?: string;
};

export async function getDashboardStats(options: DashboardStatsOptions = {}) {
  await connectToDatabase();

  const isAdmin = options.role?.toLowerCase() === "admin";
  const projectQuery =
    !isAdmin && options.userId
      ? { createdBy: options.userId }
      : {};

  let submissionQuery: Record<string, unknown> = {};

  if (!isAdmin && options.userId) {
    const ownedProjects = await Project.find(projectQuery)
      .select("_id")
      .lean();
    const ownedProjectIds = ownedProjects.map((project) => project._id);
    submissionQuery = {
      projectId: {
        $in: ownedProjectIds,
      },
    };
  }

  const [projects, blogs, news, contacts, submissions, users] = await Promise.all([
    Project.countDocuments(projectQuery),
    Blog.countDocuments({}),
    News.countDocuments({}),
    Contact.countDocuments({}),
    ProjectSubmission.countDocuments(submissionQuery),
    User.countDocuments({}),
  ]);

  return {
    projects,
    blogs,
    news,
    contacts,
    submissions,
    users,
  };
}
