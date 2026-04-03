import mongoose from "mongoose";

import { connectToDatabase } from "@/lib/db";
import { getPaginationMeta } from "@/lib/pagination";
import Project from "@/models/Project";
import ProjectSubmission from "@/models/ProjectSubmission";

type ProjectFilters = {
  search?: string;
  city?: string;
  housingType?: "rental" | "shelter" | "shared";
  maxPrice?: number;
  minCapacity?: number;
  page: number;
  limit: number;
};

function buildProjectQuery(filters: ProjectFilters) {
  const query: Record<string, unknown> = {};

  if (filters.search) {
    query.$or = [
      { title: { $regex: filters.search, $options: "i" } },
      { description: { $regex: filters.search, $options: "i" } },
      { location: { $regex: filters.search, $options: "i" } },
    ];
  }

  if (filters.city) {
    query.location = { $regex: filters.city, $options: "i" };
  }

  if (filters.housingType) {
    query.housingType = filters.housingType;
  }

  if (typeof filters.maxPrice === "number") {
    query.price = { ...(query.price as object), $lte: filters.maxPrice };
  }

  if (typeof filters.minCapacity === "number") {
    query.capacity = { ...(query.capacity as object), $gte: filters.minCapacity };
  }

  return query;
}

export async function listProjects(filters: ProjectFilters) {
  await connectToDatabase();
  const query = buildProjectQuery(filters);
  const skip = (filters.page - 1) * filters.limit;

  const [projects, total] = await Promise.all([
    Project.find(query).sort({ createdAt: -1 }).skip(skip).limit(filters.limit).lean(),
    Project.countDocuments(query),
  ]);

  return {
    projects,
    meta: getPaginationMeta(total, filters.page, filters.limit),
  };
}

export async function listFeaturedProjects(limit = 3) {
  await connectToDatabase();
  return Project.find({}).sort({ createdAt: -1 }).limit(limit).lean();
}

export async function getProjectById(id: string) {
  await connectToDatabase();

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return null;
  }

  return Project.findById(id).lean();
}

export async function createProject(
  data: {
    title: string;
    description: string;
    images: string[];
    location: string;
    housingType: "rental" | "shelter" | "shared";
    price: number;
    capacity: number;
  },
  userId: string,
) {
  await connectToDatabase();
  return Project.create({
    ...data,
    createdBy: userId,
  });
}

export async function updateProject(
  id: string,
  data: Partial<{
    title: string;
    description: string;
    images: string[];
    location: string;
    housingType: "rental" | "shelter" | "shared";
    price: number;
    capacity: number;
  }>,
) {
  await connectToDatabase();

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return null;
  }

  return Project.findByIdAndUpdate(id, data, { new: true }).lean();
}

export async function deleteProject(id: string) {
  await connectToDatabase();

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return null;
  }

  await ProjectSubmission.deleteMany({ projectId: id });
  return Project.findByIdAndDelete(id).lean();
}

export async function createProjectSubmission(
  projectId: string,
  data: {
    name: string;
    phone: string;
    message: string;
  },
) {
  await connectToDatabase();

  if (!mongoose.Types.ObjectId.isValid(projectId)) {
    return null;
  }

  const projectExists = await Project.exists({ _id: projectId });

  if (!projectExists) {
    return null;
  }

  return ProjectSubmission.create({
    projectId,
    ...data,
  });
}

export async function listProjectSubmissions(
  projectId?: string,
  ownerId?: string,
) {
  await connectToDatabase();

  const query: Record<string, unknown> = {};

  if (projectId) {
    query.projectId = projectId;
  }

  if (ownerId) {
    if (!mongoose.Types.ObjectId.isValid(ownerId)) {
      return [];
    }

    if (projectId) {
      const ownedProject = await Project.exists({
        _id: projectId,
        createdBy: ownerId,
      });

      if (!ownedProject) {
        return [];
      }
    } else {
      const ownedProjects = await Project.find({ createdBy: ownerId })
        .select("_id")
        .lean();

      const ownedProjectIds = ownedProjects.map((project) => project._id);

      if (ownedProjectIds.length === 0) {
        return [];
      }

      query.projectId = { $in: ownedProjectIds };
    }
  }

  return ProjectSubmission.find(query)
    .sort({ createdAt: -1 })
    .populate("projectId", "title location")
    .lean();
}
