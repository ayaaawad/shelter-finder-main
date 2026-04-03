"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";

import { Permission } from "@/types/auth";

type UserItem = {
  _id: string;
  name: string;
  email: string;
  role: string;
  permissions: Permission[];
  createdAt: string;
};

type RoleItem = {
  name: string;
  permissions: Permission[];
  system: boolean;
};

type UpdateDraft = {
  role: string;
  permissions: Permission[];
};

const permissionLabels: Record<Permission, string> = {
  "blog.create": "Create blog",
  "blog.edit": "Edit blog",
  "blog.delete": "Delete blog",
  "news.create": "Create news",
  "news.edit": "Edit news",
  "news.delete": "Delete news",
  "project.create": "Create listing",
  "project.edit": "Edit listing",
  "project.delete": "Delete listing",
  "project.view_submissions": "View housing request submissions",
  "content.edit": "Edit site content",
  "contact.view": "View contact messages",
  "user.manage": "Manage users",
};

const allPermissions = Object.keys(permissionLabels) as Permission[];

function humanizeRoleName(value: string) {
  return value
    .split(/[\s_-]+/)
    .filter(Boolean)
    .map((segment) => segment.charAt(0).toUpperCase() + segment.slice(1))
    .join(" ");
}

async function readJsonSafely(response: Response) {
  try {
    return await response.json();
  } catch {
    return {};
  }
}

export default function UsersRolesManager() {
  const [users, setUsers] = useState<UserItem[]>([]);
  const [roles, setRoles] = useState<RoleItem[]>([]);
  const [drafts, setDrafts] = useState<Record<string, UpdateDraft>>({});

  const [newRoleName, setNewRoleName] = useState("");
  const [newRolePermissions, setNewRolePermissions] = useState<Permission[]>([]);

  const [loadingUsers, setLoadingUsers] = useState(true);
  const [loadingRoles, setLoadingRoles] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [creatingRole, setCreatingRole] = useState(false);

  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  const roleMap = useMemo(
    () => new Map(roles.map((role) => [role.name, role])),
    [roles],
  );

  async function fetchRoles() {
    setLoadingRoles(true);

    const response = await fetch("/api/roles", { cache: "no-store" });
    const data = await readJsonSafely(response);

    if (!response.ok) {
      setError((data as { error?: string }).error || "Unable to load roles.");
      setLoadingRoles(false);
      return;
    }

    setRoles(((data as { roles?: RoleItem[] }).roles || []).sort((a, b) => {
      if (a.system && !b.system) {
        return -1;
      }
      if (!a.system && b.system) {
        return 1;
      }
      return a.name.localeCompare(b.name);
    }));

    setLoadingRoles(false);
  }

  async function fetchUsers() {
    setLoadingUsers(true);

    const response = await fetch("/api/users", { cache: "no-store" });
    const data = await readJsonSafely(response);

    if (!response.ok) {
      setError((data as { error?: string }).error || "Unable to load users.");
      setLoadingUsers(false);
      return;
    }

    const items = ((data as { users?: UserItem[] }).users || []) as UserItem[];
    setUsers(items);

    const nextDrafts: Record<string, UpdateDraft> = {};
    for (const user of items) {
      nextDrafts[user._id] = {
        role: user.role,
        permissions: user.permissions || [],
      };
    }

    setDrafts(nextDrafts);
    setLoadingUsers(false);
  }

  useEffect(() => {
    async function loadData() {
      setError("");
      await fetchRoles();
      await fetchUsers();
    }

    loadData();
  }, []);

  function toggleNewRolePermission(permission: Permission) {
    setNewRolePermissions((prev) => {
      if (prev.includes(permission)) {
        return prev.filter((item) => item !== permission);
      }

      return [...prev, permission];
    });
  }

  async function createRole(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setCreatingRole(true);
    setStatus("");
    setError("");

    const response = await fetch("/api/roles", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: newRoleName,
        permissions: newRolePermissions,
      }),
    });

    const data = await readJsonSafely(response);

    if (!response.ok) {
      setError((data as { error?: string }).error || "Unable to create role.");
      setCreatingRole(false);
      return;
    }

    setStatus("Role created successfully.");
    setNewRoleName("");
    setNewRolePermissions([]);
    await fetchRoles();
    setCreatingRole(false);
  }

  function updateRoleForUser(userId: string, roleName: string) {
    const selectedRole = roleMap.get(roleName);

    setDrafts((prev) => ({
      ...prev,
      [userId]: {
        role: roleName,
        permissions: selectedRole?.permissions || prev[userId]?.permissions || [],
      },
    }));
  }

  function toggleUserPermission(userId: string, permission: Permission) {
    setDrafts((prev) => {
      const fallbackRole = roles.find((role) => role.name === "tenant")?.name || roles[0]?.name || "tenant";
      const current =
        prev[userId] ?? {
          role: fallbackRole,
          permissions: roleMap.get(fallbackRole)?.permissions || [],
        };
      const exists = current.permissions.includes(permission);

      return {
        ...prev,
        [userId]: {
          ...current,
          permissions: exists
            ? current.permissions.filter((item) => item !== permission)
            : [...current.permissions, permission],
        },
      };
    });
  }

  async function saveUser(userId: string) {
    const payload = drafts[userId];

    if (!payload) {
      return;
    }

    if (payload.permissions.length === 0) {
      setError("Each user role must have at least one permission.");
      return;
    }

    setSavingId(userId);
    setStatus("");
    setError("");

    const response = await fetch(`/api/users/${userId}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const data = await readJsonSafely(response);

    if (!response.ok) {
      setError((data as { error?: string }).error || "Unable to update user.");
      setSavingId(null);
      return;
    }

    setStatus("User role and permissions updated.");
    setSavingId(null);
    await fetchUsers();
  }

  return (
    <div className="space-y-5">
      <header className="panel card-shadow p-6">
        <h1 className="font-heading text-4xl">Users and Roles</h1>
        <p className="mt-2 text-sm text-[var(--muted-ink)]">
          Create custom roles, define their permissions, and assign any role to any user.
        </p>
      </header>

      <section className="panel space-y-4 p-5">
        <h2 className="font-heading text-2xl">Create Role</h2>

        <form onSubmit={createRole} className="space-y-3">
          <input
            required
            value={newRoleName}
            onChange={(event) => setNewRoleName(event.target.value)}
            placeholder="Role name (example: field coordinator)"
            className="w-full rounded-xl border border-[var(--border)] px-3 py-2"
          />

          <div className="grid gap-2 sm:grid-cols-2">
            {allPermissions.map((permission) => (
              <label key={permission} className="flex items-center gap-2 text-xs text-[var(--muted-ink)]">
                <input
                  type="checkbox"
                  checked={newRolePermissions.includes(permission)}
                  onChange={() => toggleNewRolePermission(permission)}
                />
                {permissionLabels[permission]}
              </label>
            ))}
          </div>

          <button
            disabled={creatingRole}
            className="rounded-xl bg-[var(--brand)] px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
          >
            {creatingRole ? "Creating role..." : "Create Role"}
          </button>
        </form>

        <div className="space-y-2">
          <h3 className="text-sm font-semibold text-[var(--ink)]">Available Roles</h3>
          {loadingRoles ? (
            <p className="text-sm text-[var(--muted-ink)]">Loading roles...</p>
          ) : roles.length === 0 ? (
            <p className="text-sm text-[var(--muted-ink)]">No roles available.</p>
          ) : (
            <div className="space-y-2">
              {roles.map((role) => (
                <div
                  key={role.name}
                  className="rounded-xl border border-[var(--border)] bg-white px-3 py-2"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-semibold text-[var(--ink)]">
                      {humanizeRoleName(role.name)}
                    </p>
                    <span className="rounded-full bg-[var(--cool)] px-2 py-0.5 text-[10px] font-semibold text-[var(--ink)]">
                      {role.system ? "System" : "Custom"}
                    </span>
                    <span className="text-xs text-[var(--muted-ink)]">
                      {role.permissions.length} permissions
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="panel p-5">
        <h2 className="font-heading mb-3 text-2xl">User Access</h2>
        {loadingUsers ? (
          <p className="text-sm text-[var(--muted-ink)]">Loading users...</p>
        ) : users.length === 0 ? (
          <p className="text-sm text-[var(--muted-ink)]">No users found.</p>
        ) : (
          <div className="space-y-4">
            {users.map((user) => {
              const draft = drafts[user._id] ?? {
                role: user.role,
                permissions: user.permissions,
              };

              return (
                <article
                  key={user._id}
                  className="rounded-2xl border border-[var(--border)] bg-white p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="font-semibold text-[var(--ink)]">{user.name}</h3>
                      <p className="text-xs text-[var(--muted-ink)]">{user.email}</p>
                    </div>
                    <select
                      value={draft.role}
                      onChange={(event) => updateRoleForUser(user._id, event.target.value)}
                      className="rounded-xl border border-[var(--border)] bg-white px-3 py-2 text-sm"
                    >
                      {roles.map((role) => (
                        <option key={role.name} value={role.name}>
                          {humanizeRoleName(role.name)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="mt-3 grid gap-2 sm:grid-cols-2">
                    {allPermissions.map((permission) => (
                      <label
                        key={permission}
                        className="flex items-center gap-2 text-xs text-[var(--muted-ink)]"
                      >
                        <input
                          type="checkbox"
                          checked={draft.permissions.includes(permission)}
                          onChange={() => toggleUserPermission(user._id, permission)}
                        />
                        {permissionLabels[permission]}
                      </label>
                    ))}
                  </div>

                  <button
                    onClick={() => saveUser(user._id)}
                    disabled={savingId === user._id}
                    className="mt-4 rounded-xl bg-[var(--brand)] px-4 py-2 text-xs font-semibold text-white disabled:opacity-60"
                  >
                    {savingId === user._id ? "Saving..." : "Save User Access"}
                  </button>
                </article>
              );
            })}
          </div>
        )}

        {status ? <p className="mt-4 text-sm text-emerald-700">{status}</p> : null}
        {error ? <p className="mt-4 text-sm text-rose-700">{error}</p> : null}
      </section>
    </div>
  );
}
