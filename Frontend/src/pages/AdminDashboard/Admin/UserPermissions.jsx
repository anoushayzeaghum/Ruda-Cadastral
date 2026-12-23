import { Fragment, useCallback, useEffect, useMemo, useState } from "react";
import {
  Check,
  ChevronRight,
  Eye,
  LoaderCircle,
  LockKeyhole,
  Pencil,
  RotateCcw,
  Save,
  ShieldCheck,
  Trash2,
  Users,
  UserPlus,
  X,
  Shield,
  Plus,
} from "lucide-react";
import AdminPage from "../Dashboard/AdminPage";
import {
  createUserRole,
  createManagedUser,
  flattenPageTools,
  deleteUserRole,
  deleteManagedUser,
  getAdminUsers,
  getUserPagePermissions,
  PERMISSION_ACTIONS,
  PERMISSION_PAGES,
  PAGE_PERMISSION_GROUPS,
  saveUserPagePermissions,
  getUserRoles,
  updateUserRole,
  updateManagedUser,
  getStoredUser,
  hasPagePermission,
} from "../../../services/userPermissions";

const EMPTY_ACTIONS = Object.freeze({
  read: false,
  create: false,
  update: false,
  delete: false,
});

const createEmptyPermissions = () =>
  Object.fromEntries(
    PERMISSION_PAGES.map(({ key }) => [key, { ...EMPTY_ACTIONS }]),
  );

const normalizePermissions = (permissions) => {
  const normalized = createEmptyPermissions();
  Object.entries(permissions || {}).forEach(([pageKey, actions]) => {
    if (!normalized[pageKey] || !actions || typeof actions !== "object") return;
    PERMISSION_ACTIONS.forEach((action) => {
      normalized[pageKey][action] = actions[action] === true;
    });
  });
  Object.keys(normalized).forEach((pageKey) => {
    if (!hasPagePermission(normalized, pageKey)) {
      normalized[pageKey].read = false;
    }
  });
  return normalized;
};

const displayName = (user) =>
  user.full_name ||
  [user.first_name, user.last_name].filter(Boolean).join(" ") ||
  user.email;

const errorMessage = (error) => {
  const responseData = error?.response?.data;
  const details =
    responseData?.data ||
    responseData?.detail ||
    responseData?.message ||
    responseData;

  if (typeof details === "string") {
    if (/<html|<!doctype|programmingerror/i.test(details)) {
      return "The server could not load roles or permissions. Check the backend migrations, then retry.";
    }
    return details;
  }
  if (details && typeof details === "object") {
    const messages = Object.values(details).flat(Infinity);
    if (messages.length) return messages.join(" ");
  }
  return error?.message || "Something went wrong. Please try again.";
};

const EMPTY_USER_FORM = {
  first_name: "",
  last_name: "",
  email: "",
  company_name: "",
  role: "admin",
  password: "",
  is_active: true,
};

const fieldClassName =
  "mt-1.5 h-10 w-full rounded-md border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none transition focus:border-[#118548] focus:ring-2 focus:ring-emerald-100 dark:border-white/10 dark:bg-[#102219] dark:text-white dark:focus:ring-emerald-900/40";

export default function UserPermissions() {
  const currentUserId = getStoredUser().id;
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [permissions, setPermissions] = useState(createEmptyPermissions);
  const [expandedComponent, setExpandedComponent] = useState(null);
  const [isDirty, setIsDirty] = useState(false);
  const [isLoadingUsers, setIsLoadingUsers] = useState(true);
  const [isLoadingRoles, setIsLoadingRoles] = useState(true);
  const [isLoadingPermissions, setIsLoadingPermissions] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [userForm, setUserForm] = useState(EMPTY_USER_FORM);
  const [isSavingUser, setIsSavingUser] = useState(false);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [isDeletingUser, setIsDeletingUser] = useState(false);
  const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);
  const [editingRole, setEditingRole] = useState(null);
  const [roleName, setRoleName] = useState("");
  const [isSavingRole, setIsSavingRole] = useState(false);
  const [pendingDeleteRole, setPendingDeleteRole] = useState(null);
  const [isDeletingRole, setIsDeletingRole] = useState(false);
  const [error, setError] = useState("");
  const [roleError, setRoleError] = useState("");
  const [roleSuccess, setRoleSuccess] = useState("");
  const [success, setSuccess] = useState("");

  const loadUsers = useCallback(async () => {
    setIsLoadingUsers(true);
    setError("");
    try {
      setUsers(await getAdminUsers());
      return true;
    } catch (loadError) {
      setError(errorMessage(loadError));
      return false;
    } finally {
      setIsLoadingUsers(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const loadRoles = useCallback(async () => {
    setIsLoadingRoles(true);
    setRoleError("");
    try {
      setRoles(await getUserRoles());
    } catch (loadError) {
      setRoleError(errorMessage(loadError));
    } finally {
      setIsLoadingRoles(false);
    }
  }, []);

  useEffect(() => {
    loadRoles();
  }, [loadRoles]);

  const selectableUsers = useMemo(
    () => users.filter((user) => user.role !== "super_admin"),
    [users],
  );
  const roleNames = useMemo(
    () => Object.fromEntries(roles.map((role) => [role.key, role.name])),
    [roles],
  );

  const viewPermissions = async (user) => {
    setSelectedUser(user);
    setPermissions(createEmptyPermissions());
    setIsDirty(false);
    setError("");
    setSuccess("");
    setIsLoadingPermissions(true);

    try {
      const saved = await getUserPagePermissions(user.id);
      setPermissions(normalizePermissions(saved));
    } catch (loadError) {
      setError(errorMessage(loadError));
    } finally {
      setIsLoadingPermissions(false);
    }
  };

  const togglePermission = (pageKey, action) => {
    setPermissions((current) => {
      const nextValue = !current[pageKey][action];
      const nextPermissions = {
        ...current,
        [pageKey]: {
          ...current[pageKey],
          [action]: nextValue,
        },
      };

      if (action === "read" && !nextValue) {
        Object.keys(nextPermissions).forEach((childKey) => {
          if (childKey.startsWith(`${pageKey}::`)) {
            nextPermissions[childKey] = {
              ...nextPermissions[childKey],
              read: false,
            };
          }
        });
      }

      return nextPermissions;
    });
    setIsDirty(true);
    setError("");
    setSuccess("");
  };

  const renderPermissionCheckbox = (key, label, action) => {
    const checked = permissions[key]?.[action] === true;
    const path = key.split("::");
    const disabled = path.slice(0, -1).some((_, index) => {
      const parentKey = path.slice(0, index + 1).join("::");
      return !hasPagePermission(permissions, parentKey);
    });
    return (
      <button
        type="button"
        role="checkbox"
        aria-checked={checked}
        aria-label={`${label} ${action === "read" ? "view" : action}`}
        aria-disabled={disabled}
        disabled={disabled}
        onClick={() => togglePermission(key, action)}
        className={`inline-flex h-[18px] w-[18px] items-center justify-center rounded border transition ${
          disabled
            ? "cursor-not-allowed border-slate-200 bg-slate-100 text-transparent opacity-50 dark:border-slate-700 dark:bg-slate-800"
            : checked
              ? "border-[#08734a] bg-[#08734a] text-white"
              : "border-slate-300 bg-white text-transparent hover:border-[#08734a] dark:border-slate-600 dark:bg-[#102219]"
        }`}
      >
        {checked ? <Check size={13} strokeWidth={3} /> : null}
      </button>
    );
  };

  const clearPermissions = () => {
    setPermissions(createEmptyPermissions());
    setIsDirty(true);
    setError("");
    setSuccess("");
  };

  const savePermissions = async () => {
    if (!selectedUser || isSaving) return;

    setIsSaving(true);
    setError("");
    setSuccess("");
    try {
      const saved = await saveUserPagePermissions(selectedUser.id, permissions);
      setPermissions(normalizePermissions(saved));
      setIsDirty(false);
      setSuccess(`Permissions saved for ${displayName(selectedUser)}.`);
    } catch (saveError) {
      setError(errorMessage(saveError));
    } finally {
      setIsSaving(false);
    }
  };

  const openCreateUser = () => {
    setEditingUser(null);
    setUserForm({
      ...EMPTY_USER_FORM,
      role: roles.find((role) => role.key === "admin")?.key || roles[0]?.key || "",
    });
    setError("");
    setIsUserModalOpen(true);
  };

  const openEditUser = (user) => {
    setEditingUser(user);
    setUserForm({
      first_name: user.first_name || "",
      last_name: user.last_name || "",
      email: user.email || "",
      company_name: user.company_name || "",
      role: user.role || roles[0]?.key || "",
      password: "",
      is_active: user.is_active !== false,
    });
    setError("");
    setIsUserModalOpen(true);
  };

  const closeUserModal = () => {
    if (isSavingUser) return;
    setIsUserModalOpen(false);
    setEditingUser(null);
  };

  const saveUser = async (event) => {
    event.preventDefault();
    if (isSavingUser) return;

    const payload = {
      first_name: userForm.first_name.trim(),
      last_name: userForm.last_name.trim(),
      email: userForm.email.trim().toLowerCase(),
      company_name: userForm.company_name.trim(),
      role: userForm.role,
      is_active: userForm.is_active,
    };
    if (userForm.password) payload.password = userForm.password;

    setIsSavingUser(true);
    setError("");
    setSuccess("");
    try {
      const savedUser = editingUser
        ? await updateManagedUser(editingUser.id, payload)
        : await createManagedUser(payload);

      setIsUserModalOpen(false);
      setEditingUser(null);
      await loadUsers();

      if (selectedUser?.id === savedUser?.id) {
        if (savedUser.role === "super_admin") {
          setSelectedUser(null);
          setPermissions(createEmptyPermissions());
          setIsDirty(false);
        } else {
          setSelectedUser(savedUser);
        }
      }

      setSuccess(
        editingUser
          ? `${displayName(savedUser)} was updated.`
          : `${displayName(savedUser)} was created.`,
      );
    } catch (saveError) {
      setError(errorMessage(saveError));
    } finally {
      setIsSavingUser(false);
    }
  };

  const confirmDeleteUser = async () => {
    if (!pendingDelete || isDeletingUser) return;
    const removedUser = pendingDelete;

    setIsDeletingUser(true);
    setError("");
    setSuccess("");
    try {
      await deleteManagedUser(removedUser.id);
      setPendingDelete(null);
      if (selectedUser?.id === removedUser.id) {
        setSelectedUser(null);
        setPermissions(createEmptyPermissions());
        setIsDirty(false);
      }
      await loadUsers();
      setSuccess(`${displayName(removedUser)} was deleted.`);
    } catch (deleteError) {
      setError(errorMessage(deleteError));
    } finally {
      setIsDeletingUser(false);
    }
  };

  const openRoleModal = () => {
    setEditingRole(null);
    setRoleName("");
    setRoleError("");
    setRoleSuccess("");
    setIsRoleModalOpen(true);
  };

  const editRole = (role) => {
    setEditingRole(role);
    setRoleName(role.name);
    setRoleError("");
    setRoleSuccess("");
  };

  const cancelRoleEdit = () => {
    setEditingRole(null);
    setRoleName("");
    setRoleError("");
  };

  const saveRole = async (event) => {
    event.preventDefault();
    if (isSavingRole || !roleName.trim()) return;

    setIsSavingRole(true);
    setRoleError("");
    setRoleSuccess("");
    try {
      if (editingRole) {
        await updateUserRole(editingRole.key, roleName.trim());
      } else {
        await createUserRole(roleName.trim());
      }
      await loadRoles();
      setRoleSuccess(
        editingRole
          ? "Role name updated."
          : "Role added to the role dropdown.",
      );
      setEditingRole(null);
      setRoleName("");
    } catch (saveError) {
      setRoleError(errorMessage(saveError));
    } finally {
      setIsSavingRole(false);
    }
  };

  const confirmDeleteRole = async () => {
    if (!pendingDeleteRole || isDeletingRole) return;
    setIsDeletingRole(true);
    setRoleError("");
    setRoleSuccess("");
    try {
      await deleteUserRole(pendingDeleteRole.key);
      await loadRoles();
      setRoleSuccess(`${pendingDeleteRole.name} role was deleted.`);
      setPendingDeleteRole(null);
    } catch (deleteError) {
      setRoleError(errorMessage(deleteError));
    } finally {
      setIsDeletingRole(false);
    }
  };

  return (
    <AdminPage contentClassName="bg-[#f4f6f8] dark:bg-[#08110d]">
      <div className="mx-auto w-full max-w-[1500px] space-y-5 p-4 md:p-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="mb-1 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#118548]">
              <ShieldCheck size={15} />
              RUDA GIS Administration
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-[#253244] dark:text-white">
              User Permissions
            </h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Manage page access for administration users.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={openCreateUser}
              disabled={isLoadingRoles || roles.length === 0}
              title={
                roles.length === 0
                  ? "Add a role before creating a user"
                  : undefined
              }
              className="inline-flex h-10 items-center gap-2 rounded-md bg-[#08734a] px-3.5 text-xs font-semibold text-white transition hover:bg-[#065f3d] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <UserPlus size={15} />
              Add New User
            </button>
            <button
              type="button"
              onClick={openRoleModal}
              className="inline-flex h-10 items-center gap-2 rounded-md border border-[#08734a]/25 bg-white px-3.5 text-xs font-semibold text-[#08734a] transition hover:bg-emerald-50 dark:border-emerald-700/40 dark:bg-[#102219] dark:text-emerald-300 dark:hover:bg-emerald-950/30"
            >
              <Shield size={15} />
              Manage Roles
            </button>
            <div className="inline-flex items-center gap-2 rounded-lg border border-emerald-100 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-200">
              <LockKeyhole size={15} />
              Super Admin only
            </div>
          </div>
        </div>

        {roleError && !isRoleModalOpen ? (
          <div
            role="alert"
            className="flex items-start justify-between gap-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200"
          >
            <span>{roleError}</span>
            <button
              type="button"
              onClick={loadRoles}
              className="shrink-0 font-semibold underline"
            >
              Retry roles
            </button>
          </div>
        ) : null}

        {error ? (
          <div
            role="alert"
            className="flex items-start justify-between gap-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-200"
          >
            <span>{error}</span>
            <button
              type="button"
              onClick={
                selectedUser
                  ? () => viewPermissions(selectedUser)
                  : loadUsers
              }
              className="shrink-0 font-semibold underline"
            >
              Retry
            </button>
          </div>
        ) : null}

        {success ? (
          <div
            role="status"
            className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-200"
          >
            {success}
          </div>
        ) : null}

        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-white/10 dark:bg-[#0d1b15]">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-white/10">
            <div>
              <h2 className="flex items-center gap-2 text-base font-semibold text-[#253244] dark:text-white">
                <Users size={17} className="text-[#118548]" />
                Registered users
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Select a user to review and edit their page permissions.
              </p>
            </div>
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600 dark:bg-white/10 dark:text-slate-300">
              {users.length} total
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:bg-white/5 dark:text-slate-400">
                <tr>
                  <th className="w-14 px-5 py-3">#</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Full name</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Permissions</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/10">
                {isLoadingUsers ? (
                  <tr>
                    <td colSpan={7} className="px-5 py-10 text-center text-slate-500">
                      <LoaderCircle className="mr-2 inline animate-spin" size={16} />
                      Loading users…
                    </td>
                  </tr>
                ) : users.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-5 py-10 text-center text-slate-500">
                      No users found.
                    </td>
                  </tr>
                ) : (
                  users.map((user, index) => {
                    const isSuperAdmin = user.role === "super_admin";
                    const isSelected = selectedUser?.id === user.id;
                    return (
                      <tr
                        key={user.id}
                        className={
                          isSelected
                            ? "bg-emerald-50/60 dark:bg-emerald-950/20"
                            : "hover:bg-slate-50/70 dark:hover:bg-white/[0.03]"
                        }
                      >
                        <td className="px-5 py-3.5 text-xs text-slate-400">{index + 1}</td>
                        <td className="px-4 py-3.5 text-xs text-slate-600 dark:text-slate-300">
                          {user.email}
                        </td>
                        <td className="px-4 py-3.5 font-medium text-slate-700 dark:text-slate-200">
                          {displayName(user)}
                        </td>
                        <td className="px-4 py-3.5">
                          <span
                            className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                              isSuperAdmin
                                ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200"
                                : "bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-300"
                            }`}
                          >
                            {roleNames[user.role] || user.role}
                          </span>
                        </td>
                        <td className="px-4 py-3.5">
                          <span
                            className={`text-xs font-semibold ${
                              user.is_active
                                ? "text-emerald-600 dark:text-emerald-400"
                                : "text-slate-400"
                            }`}
                          >
                            {user.is_active ? "Active" : "Inactive"}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-right">
                          {isSuperAdmin ? (
                            <span className="text-xs text-slate-400">—</span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => viewPermissions(user)}
                              className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold text-[#08734a] transition hover:bg-emerald-50 dark:text-emerald-300 dark:hover:bg-emerald-950/40"
                            >
                              <Eye size={14} />
                              View permissions
                              <ChevronRight size={13} />
                            </button>
                          )}
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => openEditUser(user)}
                              title={`Edit ${displayName(user)}`}
                              aria-label={`Edit ${displayName(user)}`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-500 transition hover:bg-emerald-50 hover:text-[#08734a] dark:text-slate-300 dark:hover:bg-emerald-950/40 dark:hover:text-emerald-300"
                            >
                              <Pencil size={15} />
                            </button>
                            <button
                              type="button"
                              onClick={() => setPendingDelete(user)}
                              disabled={String(user.id) === String(currentUserId)}
                              title={
                                String(user.id) === String(currentUserId)
                                  ? "You cannot delete your own account"
                                  : `Delete ${displayName(user)}`
                              }
                              aria-label={`Delete ${displayName(user)}`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-500 transition hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-40 dark:text-slate-300 dark:hover:bg-red-950/30 dark:hover:text-red-300"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-white/10 dark:bg-[#0d1b15]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 dark:border-white/10">
            <div>
              <h2 className="flex items-center gap-2 text-base font-semibold text-[#253244] dark:text-white">
                <ShieldCheck size={17} className="text-[#118548]" />
                Page permissions
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                {selectedUser
                  ? `Permissions for ${displayName(selectedUser)}`
                  : "Choose a user above to view and edit permissions."}
              </p>
            </div>
            {selectedUser ? (
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={clearPermissions}
                  disabled={isLoadingPermissions || isSaving}
                  className="inline-flex h-9 items-center gap-2 rounded-md border border-slate-200 px-3 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/5"
                >
                  <RotateCcw size={14} />
                  Clear selection
                </button>
                <button
                  type="button"
                  onClick={savePermissions}
                  disabled={!isDirty || isLoadingPermissions || isSaving}
                  className="inline-flex h-9 items-center gap-2 rounded-md bg-[#08734a] px-3.5 text-xs font-semibold text-white transition hover:bg-[#065f3d] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isSaving ? (
                    <LoaderCircle className="animate-spin" size={14} />
                  ) : (
                    <Save size={14} />
                  )}
                  {isSaving ? "Saving…" : "Save permissions"}
                </button>
              </div>
            ) : null}
          </div>

          {!selectedUser ? (
            <div className="flex min-h-40 flex-col items-center justify-center px-5 text-center">
              <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-emerald-50 text-[#08734a] dark:bg-emerald-950/40 dark:text-emerald-300">
                <LockKeyhole size={19} />
              </span>
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                Select a user to manage access
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Super Admin access is managed by the user role and cannot be changed here.
              </p>
            </div>
          ) : isLoadingPermissions ? (
            <div className="px-5 py-12 text-center text-sm text-slate-500">
              <LoaderCircle className="mr-2 inline animate-spin" size={16} />
              Loading permissions…
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[660px] text-left text-sm">
                <thead className="bg-slate-50 text-xs font-semibold text-slate-500 dark:bg-white/5 dark:text-slate-400">
                  <tr>
                    <th className="px-5 py-3">Component / tool</th>
                    {PERMISSION_ACTIONS.map((action) => (
                      <th key={action} className="w-24 px-3 py-3 text-center capitalize">
                        {action === "read" ? "View" : action}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-white/10">
                  {PAGE_PERMISSION_GROUPS.map((group) => (
                    <Fragment key={group.label}>
                      <tr className="bg-slate-50/70 dark:bg-white/[0.03]">
                        <th
                          colSpan={PERMISSION_ACTIONS.length + 1}
                          className="px-5 py-2.5 text-left text-[11px] font-bold uppercase tracking-wide text-[#08734a] dark:text-emerald-300"
                        >
                          {group.label}
                        </th>
                      </tr>
                      {group.pages.map((page) => {
                        const { key, label } = page;
                        const hasTools = Boolean(page.tools?.length);
                        const isExpanded = expandedComponent === key;
                        return (
                          <Fragment key={key}>
                            <tr className="hover:bg-slate-50/70 dark:hover:bg-white/[0.03]">
                              <th className="px-5 py-3 text-left font-medium text-slate-700 dark:text-slate-200">
                                {hasTools ? (
                                  <button
                                    type="button"
                                    aria-expanded={isExpanded}
                                    onClick={() =>
                                      setExpandedComponent(
                                        isExpanded ? null : key,
                                      )
                                    }
                                    className="inline-flex items-center gap-2 text-left"
                                  >
                                    <ChevronRight
                                      size={15}
                                      className={`shrink-0 transition-transform ${
                                        isExpanded ? "rotate-90" : ""
                                      }`}
                                    />
                                    {label}
                                  </button>
                                ) : (
                                  label
                                )}
                              </th>
                              {PERMISSION_ACTIONS.map((action) => (
                                <td key={action} className="px-3 py-3 text-center">
                                  {renderPermissionCheckbox(key, label, action)}
                                </td>
                              ))}
                            </tr>
                            {isExpanded
                              ? flattenPageTools(page).map((tool) => (
                                  <tr
                                    key={tool.permissionKey}
                                    className="bg-slate-50/50 hover:bg-slate-100/70 dark:bg-white/[0.02] dark:hover:bg-white/[0.05]"
                                  >
                                    <th
                                      className="py-2.5 pr-5 text-left font-normal text-slate-600 dark:text-slate-300"
                                      style={{
                                        paddingLeft: `${20 + tool.depth * 20}px`,
                                      }}
                                    >
                                      {tool.label}
                                    </th>
                                    {PERMISSION_ACTIONS.map((action) => (
                                      <td
                                        key={action}
                                        className="px-3 py-2.5 text-center"
                                      >
                                        {action === "read"
                                          ? renderPermissionCheckbox(
                                              tool.permissionKey,
                                              tool.label,
                                              action,
                                            )
                                          : (
                                              <span className="text-slate-300 dark:text-slate-600">
                                                -
                                              </span>
                                            )}
                                      </td>
                                    ))}
                                  </tr>
                                ))
                              : null}
                          </Fragment>
                        );
                      })}
                    </Fragment>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {selectableUsers.length === 0 && !isLoadingUsers ? (
          <p className="text-center text-xs text-slate-500">
            No non-super-admin users are available for permission assignment.
          </p>
        ) : null}
      </div>

        {isRoleModalOpen ? (
          <div className="fixed inset-0 z-[80] flex items-center justify-center overflow-y-auto bg-slate-950/55 p-4 backdrop-blur-[2px]">
            <section
              role="dialog"
              aria-modal="true"
              aria-labelledby="role-manager-title"
              className="my-auto w-full max-w-xl overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl dark:border-white/10 dark:bg-[#0d1b15]"
            >
              <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-white/10">
                <div>
                  <h2
                    id="role-manager-title"
                    className="text-lg font-semibold text-[#253244] dark:text-white"
                  >
                    Manage roles
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Roles you add here are immediately available in the user form.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsRoleModalOpen(false)}
                  disabled={isSavingRole || isDeletingRole}
                  aria-label="Close role manager"
                  className="rounded-md p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50 dark:hover:bg-white/10 dark:hover:text-white"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="space-y-4 p-5">
                {roleError ? (
                  <div
                    role="alert"
                    className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-200"
                  >
                    {roleError}
                  </div>
                ) : null}
                {roleSuccess ? (
                  <div
                    role="status"
                    className="rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-200"
                  >
                    {roleSuccess}
                  </div>
                ) : null}

                <form onSubmit={saveRole} className="flex flex-col gap-3 sm:flex-row">
                  <label className="flex-1 text-xs font-semibold text-slate-600 dark:text-slate-300">
                    {editingRole ? "Update role name" : "New role name"}
                    <input
                      className={fieldClassName}
                      value={roleName}
                      onChange={(event) => setRoleName(event.target.value)}
                      placeholder="e.g. GIS Analyst"
                      maxLength={100}
                      required
                    />
                  </label>
                  <div className="flex items-end gap-2">
                    {editingRole ? (
                      <button
                        type="button"
                        onClick={cancelRoleEdit}
                        disabled={isSavingRole}
                        className="h-10 rounded-md border border-slate-200 px-3 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/5"
                      >
                        Cancel
                      </button>
                    ) : null}
                    <button
                      type="submit"
                      disabled={isSavingRole || !roleName.trim()}
                      className="inline-flex h-10 items-center gap-2 rounded-md bg-[#08734a] px-3.5 text-xs font-semibold text-white transition hover:bg-[#065f3d] disabled:opacity-50"
                    >
                      {isSavingRole ? (
                        <LoaderCircle className="animate-spin" size={14} />
                      ) : editingRole ? (
                        <Pencil size={14} />
                      ) : (
                        <Plus size={15} />
                      )}
                      {editingRole ? "Update role" : "Add role"}
                    </button>
                  </div>
                </form>

                <div className="overflow-hidden rounded-lg border border-slate-200 dark:border-white/10">
                  <div className="grid grid-cols-[1fr_auto_auto] gap-3 bg-slate-50 px-4 py-2.5 text-[10px] font-bold uppercase tracking-wide text-slate-500 dark:bg-white/5 dark:text-slate-400">
                    <span>Role name</span>
                    <span>Users</span>
                    <span>Actions</span>
                  </div>
                  {isLoadingRoles ? (
                    <div className="px-4 py-8 text-center text-xs text-slate-500">
                      <LoaderCircle className="mr-2 inline animate-spin" size={14} />
                      Loading roles…
                    </div>
                  ) : (
                    <ul className="divide-y divide-slate-100 dark:divide-white/10">
                      {roles.map((role) => {
                        const canDelete = !role.is_system && role.user_count === 0;
                        return (
                          <li
                            key={role.key}
                            className="grid grid-cols-[1fr_auto_auto] items-center gap-3 px-4 py-3"
                          >
                            <span className="min-w-0">
                              <span className="block truncate text-sm font-medium text-slate-700 dark:text-slate-200">
                                {role.name}
                              </span>
                              {role.is_system ? (
                                <span className="text-[10px] text-slate-400">
                                  Built-in role
                                </span>
                              ) : null}
                            </span>
                            <span className="min-w-12 text-center text-xs text-slate-500">
                              {role.user_count}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => editRole(role)}
                                disabled={role.key === "super_admin" || isSavingRole}
                                title={
                                  role.key === "super_admin"
                                    ? "The Super Admin role is protected"
                                    : `Update ${role.name}`
                                }
                                aria-label={`Update ${role.name}`}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-500 transition hover:bg-emerald-50 hover:text-[#08734a] disabled:cursor-not-allowed disabled:opacity-40 dark:text-slate-300 dark:hover:bg-emerald-950/40"
                              >
                                <Pencil size={14} />
                              </button>
                              <button
                                type="button"
                                onClick={() => setPendingDeleteRole(role)}
                                disabled={!canDelete || isDeletingRole}
                                title={
                                  role.is_system
                                    ? "Built-in roles cannot be deleted"
                                    : role.user_count > 0
                                      ? "Reassign users before deleting this role"
                                      : `Delete ${role.name}`
                                }
                                aria-label={`Delete ${role.name}`}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-500 transition hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-40 dark:text-slate-300 dark:hover:bg-red-950/30"
                              >
                                <Trash2 size={14} />
                              </button>
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
                <p className="text-[11px] leading-5 text-slate-500">
                  Built-in roles remain protected. To delete a custom role, first
                  assign its users to another role.
                </p>
              </div>
            </section>
          </div>
        ) : null}

      {isUserModalOpen ? (
        <div className="fixed inset-0 z-[80] flex items-center justify-center overflow-y-auto bg-slate-950/55 p-4 backdrop-blur-[2px]">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="user-form-title"
            className="my-auto w-full max-w-xl overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl dark:border-white/10 dark:bg-[#0d1b15]"
          >
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-white/10">
              <div>
                <h2
                  id="user-form-title"
                  className="text-lg font-semibold text-[#253244] dark:text-white"
                >
                  {editingUser ? "Edit user" : "Create new user"}
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  {editingUser
                    ? "Update user details and account access."
                    : "Create a user account for the RUDA administration portal."}
                </p>
              </div>
              <button
                type="button"
                onClick={closeUserModal}
                disabled={isSavingUser}
                aria-label="Close dialog"
                className="rounded-md p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50 dark:hover:bg-white/10 dark:hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={saveUser} className="space-y-4 p-5">
              {error ? (
                <div
                  role="alert"
                  className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-200"
                >
                  {error}
                </div>
              ) : null}

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  First name
                  <input
                    className={fieldClassName}
                    value={userForm.first_name}
                    onChange={(event) =>
                      setUserForm((current) => ({
                        ...current,
                        first_name: event.target.value,
                      }))
                    }
                    autoComplete="given-name"
                    required
                  />
                </label>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Last name
                  <input
                    className={fieldClassName}
                    value={userForm.last_name}
                    onChange={(event) =>
                      setUserForm((current) => ({
                        ...current,
                        last_name: event.target.value,
                      }))
                    }
                    autoComplete="family-name"
                    required
                  />
                </label>
              </div>

              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                Email
                <input
                  className={fieldClassName}
                  type="email"
                  value={userForm.email}
                  onChange={(event) =>
                    setUserForm((current) => ({
                      ...current,
                      email: event.target.value,
                    }))
                  }
                  autoComplete="email"
                  required
                />
              </label>

              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                Company / department
                <input
                  className={fieldClassName}
                  value={userForm.company_name}
                  onChange={(event) =>
                    setUserForm((current) => ({
                      ...current,
                      company_name: event.target.value,
                    }))
                  }
                  required
                />
              </label>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Role
                  <select
                    className={fieldClassName}
                    value={userForm.role}
                    disabled={isLoadingRoles || roles.length === 0}
                    onChange={(event) =>
                      setUserForm((current) => ({
                        ...current,
                        role: event.target.value,
                      }))
                    }
                    required
                  >
                    {isLoadingRoles ? (
                      <option value="">Loading roles…</option>
                    ) : (
                      roles.map((role) => (
                        <option key={role.key} value={role.key}>
                          {role.name}
                        </option>
                      ))
                    )}
                  </select>
                </label>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  {editingUser ? "New password (optional)" : "Password"}
                  <input
                    className={fieldClassName}
                    type="password"
                    value={userForm.password}
                    onChange={(event) =>
                      setUserForm((current) => ({
                        ...current,
                        password: event.target.value,
                      }))
                    }
                    autoComplete="new-password"
                    minLength={8}
                    required={!editingUser}
                  />
                </label>
              </div>

              <label className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={userForm.is_active}
                  onChange={(event) =>
                    setUserForm((current) => ({
                      ...current,
                      is_active: event.target.checked,
                    }))
                  }
                  className="h-4 w-4 accent-[#08734a]"
                />
                Account active
              </label>

              <div className="flex justify-end gap-2 border-t border-slate-100 pt-4 dark:border-white/10">
                <button
                  type="button"
                  onClick={closeUserModal}
                  disabled={isSavingUser}
                  className="h-10 rounded-md border border-slate-200 px-4 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/5"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSavingUser}
                  className="inline-flex h-10 items-center gap-2 rounded-md bg-[#08734a] px-4 text-xs font-semibold text-white transition hover:bg-[#065f3d] disabled:opacity-60"
                >
                  {isSavingUser ? (
                    <LoaderCircle className="animate-spin" size={14} />
                  ) : editingUser ? (
                    <Pencil size={14} />
                  ) : (
                    <UserPlus size={14} />
                  )}
                  {isSavingUser
                    ? "Saving…"
                    : editingUser
                      ? "Save changes"
                      : "Create user"}
                </button>
              </div>
            </form>
          </section>
        </div>
      ) : null}

      {pendingDeleteRole ? (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-[2px]">
          <section
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-role-title"
            className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-5 shadow-2xl dark:border-white/10 dark:bg-[#0d1b15]"
          >
            <h2
              id="delete-role-title"
              className="text-lg font-semibold text-[#253244] dark:text-white"
            >
              Delete {pendingDeleteRole.name} role?
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">
              This removes the role from the available role list. The role can
              only be deleted when no users are assigned to it.
            </p>
            {roleError ? (
              <div
                role="alert"
                className="mt-3 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-200"
              >
                {roleError}
              </div>
            ) : null}
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPendingDeleteRole(null)}
                disabled={isDeletingRole}
                className="h-10 rounded-md border border-slate-200 px-4 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/5"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDeleteRole}
                disabled={isDeletingRole}
                className="inline-flex h-10 items-center gap-2 rounded-md bg-red-600 px-4 text-xs font-semibold text-white transition hover:bg-red-700 disabled:opacity-60"
              >
                {isDeletingRole ? (
                  <LoaderCircle className="animate-spin" size={14} />
                ) : (
                  <Trash2 size={14} />
                )}
                {isDeletingRole ? "Deleting…" : "Delete role"}
              </button>
            </div>
          </section>
        </div>
      ) : null}

      {pendingDelete ? (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-[2px]">
          <section
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-user-title"
            className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-5 shadow-2xl dark:border-white/10 dark:bg-[#0d1b15]"
          >
            <h2
              id="delete-user-title"
              className="text-lg font-semibold text-[#253244] dark:text-white"
            >
              Delete user?
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">
              This permanently deletes {displayName(pendingDelete)} and their
              saved page permissions. This action cannot be undone.
            </p>
            {error ? (
              <div
                role="alert"
                className="mt-3 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-200"
              >
                {error}
              </div>
            ) : null}
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPendingDelete(null)}
                disabled={isDeletingUser}
                className="h-10 rounded-md border border-slate-200 px-4 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/5"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDeleteUser}
                disabled={isDeletingUser}
                className="inline-flex h-10 items-center gap-2 rounded-md bg-red-600 px-4 text-xs font-semibold text-white transition hover:bg-red-700 disabled:opacity-60"
              >
                {isDeletingUser ? (
                  <LoaderCircle className="animate-spin" size={14} />
                ) : (
                  <Trash2 size={14} />
                )}
                {isDeletingUser ? "Deleting…" : "Delete user"}
              </button>
            </div>
          </section>
        </div>
      ) : null}
    </AdminPage>
  );
}
