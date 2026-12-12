import { Fragment, useEffect, useState, type FormEvent, type ReactNode } from "react";
import {
  ArrowDownRight,
  ArrowRight,
  BriefcaseBusiness,
  CalendarDays,
  Check,
  CheckCircle2,
  ClipboardList,
  CircleDollarSign,
  HeartPulse,
  ImagePlus,
  LayoutDashboard,
  LoaderCircle,
  LogOut,
  Menu,
  Pencil,
  Settings2,
  ShieldCheck,
  Trash2,
  UserPlus,
  UsersRound,
  X,
} from "lucide-react";
import {
  ApiError,
  adminLogin,
  adminLogout,
  createAdminTask,
  createAdminGalleryImage,
  createTeamAccount,
  getAdminDashboard,
  getAdminDonations,
  getAdminEvents,
  getAdminGallery,
  getAdminMembers,
  getAdminSettings,
  getAdminTasks,
  getAdminUser,
  getEmployeeDashboard,
  getRecruiterDashboard,
  getTeamAccounts,
  deleteAdminEvent,
  deleteAdminGalleryImage,
  saveAdminEvent,
  saveAdminSettings,
  setAdminMemberStatus,
  setTeamAccountActive,
  updateOwnTaskStatus,
  uploadAdminImage,
  type AdminDashboard,
  type AdminDonation,
  type AdminGallery,
  type AdminMember,
  type AdminSettings,
  type AdminUser,
  type EmployeeDashboard,
  type RecruiterDashboard,
  type SocietyEvent,
  type TeamAccount,
  type WorkTask,
} from "../api";
import "./admin.css";

type AdminPage = "overview" | "members" | "donations" | "events" | "gallery" | "settings" | "team" | "tasks";

const pageDetails: Record<AdminPage, { title: string; description: string }> = {
  overview: { title: "Dashboard", description: "A quick view of your society's activity." },
  members: { title: "Membership applications", description: "Review and update member applications." },
  donations: { title: "Donations", description: "Review donations and verify manual UPI payments." },
  events: { title: "Events", description: "Create and update public events with pictures and descriptions." },
  gallery: { title: "Gallery", description: "Add photos that appear in Moments of Impact on the public website." },
  settings: { title: "Donation settings", description: "Manage the UPI ID and QR code shown to donors." },
  team: { title: "Team accounts", description: "Create and manage membership coordinators and employee accounts." },
  tasks: { title: "Assigned work", description: "Create and track tasks assigned to active team members." },
};

const rolePaths: Record<AdminUser["role"], string> = {
  SUPER_ADMIN: "/admin/dashboard",
  ADMIN: "/admin/dashboard",
  RECRUITER: "/recruiter/dashboard",
  EMPLOYEE: "/employee/dashboard",
};

function adminPageFromPath(): AdminPage {
  const section = window.location.pathname.split("/")[2];
  if (section === "members" || section === "donations" || section === "events" || section === "gallery" || section === "settings" || section === "team" || section === "tasks") return section;
  return "overview";
}

export default function AdminApp() {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState("");

  useEffect(() => {
    const previousTitle = document.title;
    document.title = "Team Portal | Hemophilia Society Dindigul";
    return () => {
      document.title = previousTitle;
    };
  }, []);

  useEffect(() => {
    if (!authReady || !user) return;
    const expectedPrefix = rolePaths[user.role].split("/")[1];
    if (!window.location.pathname.startsWith(`/${expectedPrefix}`)) {
      window.location.replace(rolePaths[user.role]);
    }
  }, [authReady, user]);

  useEffect(() => {
    let active = true;
    void getAdminUser()
      .then((currentUser) => {
        if (active) setUser(currentUser);
      })
      .catch((error: unknown) => {
        if (active && !(error instanceof ApiError && error.status === 401)) {
          setAuthError(error instanceof Error ? error.message : "Could not verify your session.");
        }
      })
      .finally(() => {
        if (active) setAuthReady(true);
      });

    return () => {
      active = false;
    };
  }, []);

  async function handleLogin(email: string, password: string) {
    const response = await adminLogin(email, password);
    window.location.replace(rolePaths[response.user.role]);
    setAuthError("");
  }

  async function handleLogout() {
    try {
      await adminLogout();
      setUser(null);
      setAuthError("");
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : "Could not sign out. Please try again.");
    }
  }

  if (!authReady) {
    return (
      <div className="admin-loading-screen" role="status">
        <LoaderCircle size={25} className="admin-spinner" />
        <span>Checking your secure session…</span>
      </div>
    );
  }

  if (!user) {
    return <LoginPage initialError={authError} onLogin={handleLogin} />;
  }

  if (!window.location.pathname.startsWith(`/${rolePaths[user.role].split("/")[1]}`)) {
    return <div className="admin-loading-screen" role="status"><LoaderCircle size={25} className="admin-spinner" /><span>Opening your workspace…</span></div>;
  }

  if (user.role === "RECRUITER") return <RecruiterPortal user={user} onLogout={handleLogout} />;
  if (user.role === "EMPLOYEE") return <EmployeePortal user={user} onLogout={handleLogout} />;

  return <AdminPortal user={user} authError={authError} onLogout={handleLogout} />;
}

function LoginPage({
  initialError,
  onLogin,
}: {
  initialError: string;
  onLogin: (email: string, password: string) => Promise<void>;
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(initialError);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await onLogin(email.trim(), password);
    } catch (loginError) {
      setError(loginError instanceof Error ? loginError.message : "Sign-in failed. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="admin-login-page">
      <section className="admin-login-story">
        <a className="admin-brand" href="/" aria-label="Hemophilia Society Dindigul home">
          <span className="admin-brand-mark"><img src="/hsd-logo.png" alt="" /></span>
          <span><strong>HSD</strong><small>Hemophilia Society Dindigul</small></span>
        </a>
        <div className="admin-login-message">
          <span className="admin-eyebrow"><span /> HSD TEAM WORKSPACE</span>
          <h1>Care, community<br />and a little more<br /><em>organized.</em></h1>
          <p>One secure sign-in for administrators, membership coordinators, and society team members.</p>
        </div>
        <div className="admin-login-foot"><ShieldCheck size={17} /> Secure access for authorized society administrators</div>
      </section>

      <section className="admin-login-panel">
        <form className="admin-login-card" onSubmit={submit}>
          <a className="admin-back-link" href="/">← Back to website</a>
          <div className="admin-login-icon"><ShieldCheck size={23} /></div>
          <p className="admin-eyebrow">WELCOME BACK</p>
          <h2>Portal sign in</h2>
          <p className="admin-login-description">Sign in with your HSD team account. Your role opens the right workspace.</p>

          <label className="admin-field">
            <span>Email address</span>
            <input
              type="email"
              name="email"
              autoComplete="username"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              maxLength={200}
            />
          </label>
          <label className="admin-field">
            <span>Password</span>
            <input
              type="password"
              name="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              maxLength={200}
            />
          </label>
          {error && <p className="admin-alert" role="alert">{error}</p>}
          <button className="admin-primary-button" type="submit" disabled={busy}>
            {busy ? <><LoaderCircle size={17} className="admin-spinner" /> Signing in…</> : <>Sign in securely <ArrowRight size={17} /></>}
          </button>
          <p className="admin-login-note"><ShieldCheck size={14} /> Your session is protected with a secure HTTP-only cookie.</p>
        </form>
      </section>
    </div>
  );
}

function AdminPortal({
  user,
  authError,
  onLogout,
}: {
  user: AdminUser;
  authError: string;
  onLogout: () => Promise<void>;
}) {
  const [page, setPage] = useState<AdminPage>(adminPageFromPath);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dashboard, setDashboard] = useState<AdminDashboard | null>(null);
  const [members, setMembers] = useState<AdminMember[]>([]);
  const [donations, setDonations] = useState<AdminDonation[]>([]);
  const [events, setEvents] = useState<SocietyEvent[]>([]);
  const [gallery, setGallery] = useState<AdminGallery>({ images: [], categories: [] });
  const [adminSettings, setAdminSettings] = useState<AdminSettings | null>(null);
  const [teamAccounts, setTeamAccounts] = useState<TeamAccount[]>([]);
  const [adminTasks, setAdminTasks] = useState<WorkTask[]>([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [pageNumber, setPageNumber] = useState(1);
  const [total, setTotal] = useState(0);
  const [refreshKey, setRefreshKey] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [workingId, setWorkingId] = useState("");
  const [settingsSaving, setSettingsSaving] = useState(false);
  const [qrUploading, setQrUploading] = useState(false);
  const [settingsSaved, setSettingsSaved] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");

    const load = async () => {
      try {
        if (page === "overview") {
          const result = await getAdminDashboard();
          if (active) setDashboard(result);
        } else if (page === "members") {
          const result = await getAdminMembers(pageNumber, statusFilter);
          if (active) {
            setMembers(result.items);
            setTotal(result.total);
          }
        } else if (page === "settings") {
          const result = await getAdminSettings();
          if (active) setAdminSettings(result);
        } else if (page === "events") {
          const result = await getAdminEvents();
          if (active) setEvents(result);
        } else if (page === "gallery") {
          const result = await getAdminGallery();
          if (active) setGallery(result);
        } else if (page === "team") {
          const result = await getTeamAccounts();
          if (active) setTeamAccounts(result);
        } else if (page === "tasks") {
          const [tasksResult, accountsResult] = await Promise.all([getAdminTasks(), getTeamAccounts()]);
          if (active) {
            setAdminTasks(tasksResult);
            setTeamAccounts(accountsResult);
          }
        } else {
          const result = await getAdminDonations(pageNumber, statusFilter);
          if (active) {
            setDonations(result.items);
            setTotal(result.total);
          }
        }
      } catch (loadError) {
        if (active) setError(loadError instanceof Error ? loadError.message : "Could not load this section.");
      } finally {
        if (active) setLoading(false);
      }
    };

    void load();
    return () => {
      active = false;
    };
  }, [page, pageNumber, refreshKey, statusFilter]);

  useEffect(() => {
    const onPopState = () => {
      setPage(adminPageFromPath());
      setStatusFilter("");
      setPageNumber(1);
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  function navigate(nextPage: AdminPage) {
    setPage(nextPage);
    const path = nextPage === "overview" ? "/admin/dashboard" : `/admin/${nextPage}`;
    if (window.location.pathname !== path) window.history.pushState({}, "", path);
    setStatusFilter("");
    setPageNumber(1);
    setMobileMenuOpen(false);
    setError("");
  }

  async function changeMemberStatus(member: AdminMember, status: AdminMember["status"]) {
    setWorkingId(member.id);
    setError("");
    try {
      await setAdminMemberStatus(member.id, status);
      setRefreshKey((key) => key + 1);
    } catch (actionError) {
      setError(actionError instanceof Error ? actionError.message : "Could not update this application.");
    } finally {
      setWorkingId("");
    }
  }

  async function uploadQr(file: File) {
    setQrUploading(true);
    setSettingsSaved(false);
    setError("");
    try {
      const { url } = await uploadAdminImage(file);
      setAdminSettings((settings) => settings ? { ...settings, staticQrImageUrl: url } : settings);
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Could not upload this QR image.");
    } finally {
      setQrUploading(false);
    }
  }

  async function saveSettings() {
    if (!adminSettings) return;
    setSettingsSaving(true);
    setError("");
    setSettingsSaved(false);
    try {
      const saved = await saveAdminSettings(adminSettings);
      setAdminSettings(saved);
      setSettingsSaved(true);
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Could not save donation settings.");
    } finally {
      setSettingsSaving(false);
    }
  }

  const pageInfo = pageDetails[page];
  const pageCount = Math.max(1, Math.ceil(total / 10));

  return (
    <div className="admin-shell">
      {mobileMenuOpen && <button className="admin-sidebar-scrim" aria-label="Close navigation" onClick={() => setMobileMenuOpen(false)} />}
      <aside className={`admin-sidebar${mobileMenuOpen ? " is-open" : ""}`}>
        <a className="admin-brand admin-brand-sidebar" href="/">
          <span className="admin-brand-mark"><img src="/hsd-logo.png" alt="" /></span>
          <span><strong>HSD Admin</strong><small>Society workspace</small></span>
        </a>
        <div className="admin-nav-label">WORKSPACE</div>
        <nav className="admin-side-nav" aria-label="Admin navigation">
          <NavItem active={page === "overview"} icon={<LayoutDashboard size={18} />} onClick={() => navigate("overview")}>Overview</NavItem>
          <NavItem active={page === "members"} icon={<UsersRound size={18} />} onClick={() => navigate("members")}>Memberships</NavItem>
          <NavItem active={page === "donations"} icon={<CircleDollarSign size={18} />} onClick={() => navigate("donations")}>Donations</NavItem>
          <NavItem active={page === "events"} icon={<CalendarDays size={18} />} onClick={() => navigate("events")}>Events</NavItem>
          <NavItem active={page === "gallery"} icon={<ImagePlus size={18} />} onClick={() => navigate("gallery")}>Gallery</NavItem>
          <NavItem active={page === "tasks"} icon={<ClipboardList size={18} />} onClick={() => navigate("tasks")}>Assigned work</NavItem>
          <NavItem active={page === "team"} icon={<UsersRound size={18} />} onClick={() => navigate("team")}>Team accounts</NavItem>
          <NavItem active={page === "settings"} icon={<Settings2 size={18} />} onClick={() => navigate("settings")}>Donation settings</NavItem>
        </nav>
        <div className="admin-sidebar-bottom">
          <a href="/" className="admin-public-link"><ArrowDownRight size={16} /> View public website</a>
          <div className="admin-user-card">
            <span className="admin-avatar">{user.name.slice(0, 1).toUpperCase()}</span>
            <span className="admin-user-meta"><strong>{user.name}</strong><small>{user.role.replace("_", " ")}</small></span>
            <button type="button" className="admin-icon-button" aria-label="Sign out" onClick={() => void onLogout()}><LogOut size={17} /></button>
          </div>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <button type="button" className="admin-mobile-menu" aria-label={mobileMenuOpen ? "Close menu" : "Open menu"} onClick={() => setMobileMenuOpen((open) => !open)}>
            {mobileMenuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
          <div className="admin-breadcrumb">HSD <span>/</span> {pageInfo.title}</div>
          <div className="admin-topbar-right">
            <span className="admin-online-dot" /> Admin workspace
            <span className="admin-top-avatar">{user.name.slice(0, 1).toUpperCase()}</span>
          </div>
        </header>

        <main className="admin-content">
          <div className="admin-page-heading">
            <div><p className="admin-eyebrow">HEMOPHILIA SOCIETY DINDIGUL</p><h1>{pageInfo.title}</h1><p>{pageInfo.description}</p></div>
            <span className="admin-date-chip"><CalendarDays size={16} /> {new Intl.DateTimeFormat("en-IN", { dateStyle: "medium" }).format(new Date())}</span>
          </div>

          {(error || authError) && <p className="admin-alert admin-content-alert" role="alert">{error || authError}</p>}
          {loading && <div className="admin-section-loading" role="status"><LoaderCircle size={19} className="admin-spinner" /> Loading {pageInfo.title.toLowerCase()}…</div>}

          {!loading && page === "overview" && dashboard && (
            <Overview dashboard={dashboard} onNavigate={navigate} />
          )}
          {!loading && page === "members" && (
            <MembersSection
              members={members}
              filter={statusFilter}
              page={pageNumber}
              pageCount={pageCount}
              workingId={workingId}
              onFilter={(filter) => { setStatusFilter(filter); setPageNumber(1); }}
              onPage={setPageNumber}
              onStatus={changeMemberStatus}
            />
          )}
          {!loading && page === "donations" && (
            <DonationsSection
              donations={donations}
              filter={statusFilter}
              page={pageNumber}
              pageCount={pageCount}
              onFilter={(filter) => { setStatusFilter(filter); setPageNumber(1); }}
              onPage={setPageNumber}
            />
          )}
          {!loading && page === "events" && (
            <EventsSection
              events={events}
              onChanged={() => setRefreshKey((key) => key + 1)}
              onError={setError}
            />
          )}
          {!loading && page === "gallery" && (
            <GallerySection
              gallery={gallery}
              onError={setError}
              onCreated={(image) => setGallery((current) => ({ ...current, images: [image, ...current.images] }))}
              onDeleted={(id) => setGallery((current) => ({ ...current, images: current.images.filter((image) => image.id !== id) }))}
            />
          )}
          {!loading && page === "settings" && adminSettings && (
            <DonationSettings
              settings={adminSettings}
              saving={settingsSaving}
              uploading={qrUploading}
              saved={settingsSaved}
              onChange={(next) => { setAdminSettings(next); setSettingsSaved(false); }}
              onUpload={uploadQr}
              onSave={() => void saveSettings()}
            />
          )}
          {!loading && page === "team" && (
            <TeamAccountsSection
              accounts={teamAccounts}
              onCreate={async (input) => {
                const created = await createTeamAccount(input);
                setTeamAccounts((current) => [created, ...current]);
              }}
              onToggle={async (account) => {
                const updated = await setTeamAccountActive(account.id, !account.isActive);
                setTeamAccounts((current) => current.map((item) => item.id === updated.id ? updated : item));
              }}
              onError={setError}
            />
          )}
          {!loading && page === "tasks" && (
            <TasksSection
              tasks={adminTasks}
              employees={teamAccounts.filter((account) => account.role.name === "EMPLOYEE" && account.isActive)}
              onCreate={async (input) => {
                const created = await createAdminTask(input);
                setAdminTasks((current) => [created, ...current]);
              }}
              onError={setError}
            />
          )}
        </main>
      </div>
    </div>
  );
}

function PortalFrame({
  user,
  portalName,
  active,
  items,
  onNavigate,
  onLogout,
  children,
}: {
  user: AdminUser;
  portalName: string;
  active: string;
  items: Array<{ id: string; label: string; icon: ReactNode }>;
  onNavigate: (id: string) => void;
  onLogout: () => Promise<void>;
  children: ReactNode;
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  return (
    <div className="admin-shell">
      {mobileMenuOpen && <button className="admin-sidebar-scrim" aria-label="Close navigation" onClick={() => setMobileMenuOpen(false)} />}
      <aside className={`admin-sidebar${mobileMenuOpen ? " is-open" : ""}`}>
        <a className="admin-brand admin-brand-sidebar" href="/">
          <span className="admin-brand-mark"><img src="/hsd-logo.png" alt="" /></span>
          <span><strong>HSD Team</strong><small>{portalName}</small></span>
        </a>
        <div className="admin-nav-label">{portalName.toUpperCase()}</div>
        <nav className="admin-side-nav" aria-label={`${portalName} navigation`}>
          {items.map((item) => <NavItem key={item.id} active={active === item.id} icon={item.icon} onClick={() => { onNavigate(item.id); setMobileMenuOpen(false); }}>{item.label}</NavItem>)}
        </nav>
        <div className="admin-sidebar-bottom">
          <a href="/" className="admin-public-link"><ArrowDownRight size={16} /> View public website</a>
          <div className="admin-user-card">
            <span className="admin-avatar">{user.name.slice(0, 1).toUpperCase()}</span>
            <span className="admin-user-meta"><strong>{user.name}</strong><small>{portalName}</small></span>
            <button type="button" className="admin-icon-button" aria-label="Sign out" onClick={() => void onLogout()}><LogOut size={17} /></button>
          </div>
        </div>
      </aside>
      <div className="admin-main">
        <header className="admin-topbar">
          <button type="button" className="admin-mobile-menu" aria-label={mobileMenuOpen ? "Close menu" : "Open menu"} onClick={() => setMobileMenuOpen((open) => !open)}>
            {mobileMenuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
          <div className="admin-breadcrumb">HSD <span>/</span> {portalName}</div>
          <div className="admin-topbar-right"><span className="admin-online-dot" /> {portalName}<span className="admin-top-avatar">{user.name.slice(0, 1).toUpperCase()}</span></div>
        </header>
        <main className="admin-content">{children}</main>
      </div>
    </div>
  );
}

function TeamAccountsSection({ accounts, onCreate, onToggle, onError }: {
  accounts: TeamAccount[];
  onCreate: (input: { name: string; email: string; password: string; role: "RECRUITER" | "EMPLOYEE" }) => Promise<void>;
  onToggle: (account: TeamAccount) => Promise<void>;
  onError: (error: string) => void;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"RECRUITER" | "EMPLOYEE">("RECRUITER");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    onError("");
    try {
      await onCreate({ name: name.trim(), email: email.trim(), password, role });
      setName(""); setEmail(""); setPassword("");
    } catch (error) {
      onError(error instanceof Error ? error.message : "Could not create the account.");
    } finally { setBusy(false); }
  }

  return (
    <div className="portal-management-grid">
      <section className="admin-panel portal-form-panel">
        <div className="admin-panel-heading"><div><h2>Create a team account</h2><p>These credentials use the shared portal login.</p></div><UserPlus size={20} /></div>
        <form className="portal-form" onSubmit={(event) => void submit(event)}>
          <label className="admin-field"><span>Full name</span><input value={name} onChange={(event) => setName(event.target.value)} required minLength={2} maxLength={120} /></label>
          <label className="admin-field"><span>Email address</span><input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required maxLength={200} /></label>
          <label className="admin-field"><span>Temporary password (12+ characters)</span><input type="password" value={password} onChange={(event) => setPassword(event.target.value)} required minLength={12} maxLength={200} autoComplete="new-password" /></label>
          <label className="admin-field"><span>Portal role</span><select value={role} onChange={(event) => setRole(event.target.value as typeof role)}><option value="RECRUITER">Membership coordinator</option><option value="EMPLOYEE">Employee / volunteer</option></select></label>
          <button className="admin-primary-button" type="submit" disabled={busy}>{busy ? "Creating…" : "Create account"}<ArrowRight size={16} /></button>
        </form>
      </section>
      <section className="admin-panel">
        <div className="admin-panel-heading"><div><h2>Team accounts</h2><p>{accounts.length} coordinator and employee accounts</p></div></div>
        {accounts.length ? <div className="portal-account-list">{accounts.map((account) => <article className="portal-account-row" key={account.id}><span className="admin-avatar">{account.name.slice(0, 1).toUpperCase()}</span><div><strong>{account.name}</strong><small>{account.email} · {account.role.name === "RECRUITER" ? "Membership coordinator" : "Employee"}</small></div><span className={`admin-status ${account.isActive ? "status-approved" : "status-rejected"}`}>{account.isActive ? "Active" : "Inactive"}</span><button type="button" className="admin-text-button" onClick={() => void onToggle(account).catch((error: unknown) => onError(error instanceof Error ? error.message : "Could not update this account."))}>{account.isActive ? "Deactivate" : "Activate"}</button></article>)}</div> : <div className="admin-empty-state">No team accounts yet. Create one to enable coordinator or employee sign-in.</div>}
      </section>
    </div>
  );
}

function TasksSection({ tasks, employees, onCreate, onError }: {
  tasks: WorkTask[];
  employees: TeamAccount[];
  onCreate: (input: { title: string; description: string; assigneeId: string; dueDate?: string }) => Promise<void>;
  onError: (error: string) => void;
}) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [assigneeId, setAssigneeId] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true); onError("");
    try {
      await onCreate({ title: title.trim(), description: description.trim(), assigneeId, dueDate: dueDate ? new Date(`${dueDate}T23:59:59`).toISOString() : "" });
      setTitle(""); setDescription(""); setDueDate("");
    } catch (error) { onError(error instanceof Error ? error.message : "Could not assign this task."); }
    finally { setBusy(false); }
  }

  return (
    <div className="portal-management-grid">
      <section className="admin-panel portal-form-panel">
        <div className="admin-panel-heading"><div><h2>Assign work</h2><p>Tasks appear in the employee's workspace.</p></div><ClipboardList size={20} /></div>
        <form className="portal-form" onSubmit={(event) => void submit(event)}>
          <label className="admin-field"><span>Task title</span><input value={title} onChange={(event) => setTitle(event.target.value)} required minLength={3} maxLength={160} /></label>
          <label className="admin-field"><span>Instructions</span><textarea value={description} onChange={(event) => setDescription(event.target.value)} rows={4} maxLength={2000} /></label>
          <label className="admin-field"><span>Assign to</span><select value={assigneeId} onChange={(event) => setAssigneeId(event.target.value)} required><option value="">Select an active employee</option>{employees.map((employee) => <option value={employee.id} key={employee.id}>{employee.name} · {employee.email}</option>)}</select></label>
          <label className="admin-field"><span>Due date (optional)</span><input type="date" value={dueDate} onChange={(event) => setDueDate(event.target.value)} /></label>
          <button className="admin-primary-button" type="submit" disabled={busy || !employees.length}>{busy ? "Assigning…" : employees.length ? "Assign task" : "Create an employee account first"}<ArrowRight size={16} /></button>
        </form>
      </section>
      <section className="admin-panel">
        <div className="admin-panel-heading"><div><h2>Team work queue</h2><p>{tasks.length} recent assigned tasks</p></div></div>
        {tasks.length ? <div className="portal-task-list">{tasks.map((task) => <article className="portal-task-row" key={task.id}><div><strong>{task.title}</strong><p>{task.description || "No extra instructions."}</p><small>Assigned to {task.assignee.name}{task.dueDate ? ` · Due ${new Intl.DateTimeFormat("en-IN", { dateStyle: "medium" }).format(new Date(task.dueDate))}` : ""}</small></div><span className={`admin-status task-status-${task.status.toLowerCase().replace("_", "-")}`}>{task.status.replace("_", " ")}</span></article>)}</div> : <div className="admin-empty-state">No assigned work yet.</div>}
      </section>
    </div>
  );
}

type TeamPortalPage = "dashboard" | "members" | "events" | "tasks" | "updates";

function teamPageFromPath(allowed: TeamPortalPage[]): TeamPortalPage {
  const section = window.location.pathname.split("/")[2] as TeamPortalPage | undefined;
  return section && allowed.includes(section) ? section : "dashboard";
}

function RecruiterPortal({ user, onLogout }: { user: AdminUser; onLogout: () => Promise<void> }) {
  const allowed: TeamPortalPage[] = ["dashboard", "members", "events"];
  const [page, setPage] = useState<TeamPortalPage>(() => teamPageFromPath(allowed));
  const [dashboard, setDashboard] = useState<RecruiterDashboard | null>(null);
  const [members, setMembers] = useState<AdminMember[]>([]);
  const [events, setEvents] = useState<SocietyEvent[]>([]);
  const [statusFilter, setStatusFilter] = useState("PENDING");
  const [pageNumber, setPageNumber] = useState(1);
  const [total, setTotal] = useState(0);
  const [refreshKey, setRefreshKey] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [workingId, setWorkingId] = useState("");
  const pageNames: Record<TeamPortalPage, string> = { dashboard: "Dashboard", members: "Membership applications", events: "Community events", tasks: "My tasks", updates: "Updates" };

  useEffect(() => {
    let active = true;
    setLoading(true); setError("");
    const load = async () => {
      try {
        if (page === "members") {
          const result = await getAdminMembers(pageNumber, statusFilter);
          if (active) { setMembers(result.items); setTotal(result.total); }
        } else if (page === "events") {
          const result = await getAdminEvents();
          if (active) setEvents(result);
        } else {
          const result = await getRecruiterDashboard();
          if (active) setDashboard(result);
        }
      } catch (loadError) { if (active) setError(loadError instanceof Error ? loadError.message : "Could not load this workspace."); }
      finally { if (active) setLoading(false); }
    };
    void load();
    return () => { active = false; };
  }, [page, pageNumber, refreshKey, statusFilter]);

  useEffect(() => {
    const onPopState = () => { setPage(teamPageFromPath(allowed)); setPageNumber(1); };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  function navigate(next: TeamPortalPage) {
    setPage(next); setPageNumber(1); setError("");
    const path = `/recruiter/${next}`;
    if (window.location.pathname !== path) window.history.pushState({}, "", path);
  }

  async function updateStatus(member: AdminMember, status: AdminMember["status"]) {
    setWorkingId(member.id); setError("");
    try { await setAdminMemberStatus(member.id, status); setRefreshKey((value) => value + 1); }
    catch (actionError) { setError(actionError instanceof Error ? actionError.message : "Could not update this application."); }
    finally { setWorkingId(""); }
  }

  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: <LayoutDashboard size={18} /> },
    { id: "members", label: "Memberships", icon: <UsersRound size={18} /> },
    { id: "events", label: "Community events", icon: <CalendarDays size={18} /> },
  ];

  return <PortalFrame user={user} portalName="Membership Coordinator" active={page} items={navItems} onNavigate={(id) => navigate(id as TeamPortalPage)} onLogout={onLogout}>
    <PortalPageHeading title={pageNames[page]} description={page === "dashboard" ? "Review new membership requests and keep community activities moving." : page === "members" ? "Review and update membership applications." : "Manage events and community activities."} />
    {error && <p className="admin-alert admin-content-alert" role="alert">{error}</p>}
    {loading ? <div className="admin-section-loading" role="status"><LoaderCircle size={19} className="admin-spinner" /> Loading your workspace…</div> : <>
      {page === "dashboard" && dashboard && <>
        <section className="admin-stat-grid portal-stat-grid">
          <StatCard label="Total members" value={dashboard.totalMembers.toLocaleString("en-IN")} icon={<UsersRound size={20} />} tone="blue" />
          <StatCard label="Pending applications" value={dashboard.pendingMembers.toLocaleString("en-IN")} icon={<ClipboardList size={20} />} tone="gold" />
          <StatCard label="Approved members" value={dashboard.approvedMembers.toLocaleString("en-IN")} icon={<CheckCircle2 size={20} />} tone="green" />
          <StatCard label="Upcoming events" value={dashboard.upcomingEvents.toLocaleString("en-IN")} icon={<CalendarDays size={20} />} tone="red" />
        </section>
        <section className="admin-panel">
          <div className="admin-panel-heading"><div><h2>New membership applications</h2><p>Review the latest requests sent to the society.</p></div><button className="admin-text-button" type="button" onClick={() => navigate("members")}>All applications <ArrowRight size={16} /></button></div>
          {dashboard.recentApplications.length ? <div className="portal-application-list">{dashboard.recentApplications.map((member) => <article className="portal-application-row" key={member.id}><div className="admin-avatar">{member.fullName.slice(0, 1).toUpperCase()}</div><div className="portal-application-person"><strong>{member.fullName}</strong><small>{member.membershipType.nameEn} · {member.email} · {member.mobile}</small></div><small>{new Intl.DateTimeFormat("en-IN", { dateStyle: "medium" }).format(new Date(member.createdAt))}</small><button className="admin-action-button approve" type="button" disabled={workingId === member.id} onClick={() => void updateStatus(member, "APPROVED")}>Approve</button><button className="admin-action-button reject" type="button" disabled={workingId === member.id} onClick={() => void updateStatus(member, "REJECTED")}>Reject</button></article>)}</div> : <div className="admin-empty-state">No pending applications right now.</div>}
        </section>
      </>}
      {page === "members" && <MembersSection members={members} filter={statusFilter} page={pageNumber} pageCount={Math.max(1, Math.ceil(total / 10))} workingId={workingId} onFilter={(filter) => { setStatusFilter(filter); setPageNumber(1); }} onPage={setPageNumber} onStatus={(member, status) => void updateStatus(member, status)} />}
      {page === "events" && <EventsSection events={events} onChanged={() => setRefreshKey((value) => value + 1)} onError={setError} />}
    </>}
  </PortalFrame>;
}

function EmployeePortal({ user, onLogout }: { user: AdminUser; onLogout: () => Promise<void> }) {
  const allowed: TeamPortalPage[] = ["dashboard", "tasks", "events", "updates"];
  const [page, setPage] = useState<TeamPortalPage>(() => teamPageFromPath(allowed));
  const [dashboard, setDashboard] = useState<EmployeeDashboard | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [workingId, setWorkingId] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true); setError("");
    void getEmployeeDashboard().then((result) => { if (active) setDashboard(result); })
      .catch((loadError: unknown) => { if (active) setError(loadError instanceof Error ? loadError.message : "Could not load your workspace."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const onPopState = () => setPage(teamPageFromPath(allowed));
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  function navigate(next: TeamPortalPage) {
    setPage(next); setError("");
    const path = `/employee/${next}`;
    if (window.location.pathname !== path) window.history.pushState({}, "", path);
  }

  async function changeTaskStatus(task: WorkTask, status: WorkTask["status"]) {
    setWorkingId(task.id); setError("");
    try {
      const updated = await updateOwnTaskStatus(task.id, status);
      setDashboard((current) => current ? { ...current, tasks: current.tasks.map((item) => item.id === updated.id ? updated : item), todo: current.tasks.filter((item) => item.id === updated.id ? status === "TODO" : item.status === "TODO").length, inProgress: current.tasks.filter((item) => item.id === updated.id ? status === "IN_PROGRESS" : item.status === "IN_PROGRESS").length, completed: current.tasks.filter((item) => item.id === updated.id ? status === "COMPLETED" : item.status === "COMPLETED").length } : current);
    } catch (actionError) { setError(actionError instanceof Error ? actionError.message : "Could not update this task."); }
    finally { setWorkingId(""); }
  }

  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: <LayoutDashboard size={18} /> },
    { id: "tasks", label: "My tasks", icon: <ClipboardList size={18} /> },
    { id: "events", label: "Community events", icon: <CalendarDays size={18} /> },
    { id: "updates", label: "Announcements", icon: <BriefcaseBusiness size={18} /> },
  ];

  return <PortalFrame user={user} portalName="Team Member" active={page} items={navItems} onNavigate={(id) => navigate(id as TeamPortalPage)} onLogout={onLogout}>
    <PortalPageHeading title={page === "dashboard" ? `Welcome, ${user.name}` : page === "tasks" ? "My assigned tasks" : page === "events" ? "Community events" : "Announcements"} description={page === "dashboard" ? "Your society work, upcoming events, and important updates in one place." : "Stay up to date with your HSD team workspace."} />
    {error && <p className="admin-alert admin-content-alert" role="alert">{error}</p>}
    {loading ? <div className="admin-section-loading" role="status"><LoaderCircle size={19} className="admin-spinner" /> Loading your workspace…</div> : dashboard && <>
      {page === "dashboard" && <>
        <section className="admin-stat-grid portal-stat-grid"><StatCard label="To do" value={dashboard.todo.toLocaleString("en-IN")} icon={<ClipboardList size={20} />} tone="blue" /><StatCard label="In progress" value={dashboard.inProgress.toLocaleString("en-IN")} icon={<LoaderCircle size={20} />} tone="gold" /><StatCard label="Completed" value={dashboard.completed.toLocaleString("en-IN")} icon={<CheckCircle2 size={20} />} tone="green" /><StatCard label="Upcoming events" value={dashboard.upcomingEvents.length.toLocaleString("en-IN")} icon={<CalendarDays size={20} />} tone="red" /></section>
        <section className="admin-panel"><div className="admin-panel-heading"><div><h2>My assigned work</h2><p>Update each task as you make progress.</p></div><button className="admin-text-button" type="button" onClick={() => navigate("tasks")}>View all <ArrowRight size={16} /></button></div><EmployeeTaskList tasks={dashboard.tasks.slice(0, 5)} workingId={workingId} onStatus={changeTaskStatus} /></section>
        <PortalEvents events={dashboard.upcomingEvents.slice(0, 3)} onViewAll={() => navigate("events")} />
      </>}
      {page === "tasks" && <EmployeeTaskList tasks={dashboard.tasks} workingId={workingId} onStatus={changeTaskStatus} />}
      {page === "events" && <PortalEvents events={dashboard.upcomingEvents} />}
      {page === "updates" && <PortalAnnouncements announcements={dashboard.announcements} />}
    </>}
  </PortalFrame>;
}

function PortalPageHeading({ title, description }: { title: string; description: string }) {
  return <div className="admin-page-heading"><div><p className="admin-eyebrow">HEMOPHILIA SOCIETY DINDIGUL</p><h1>{title}</h1><p>{description}</p></div><span className="admin-date-chip"><CalendarDays size={16} /> {new Intl.DateTimeFormat("en-IN", { dateStyle: "medium" }).format(new Date())}</span></div>;
}

function EmployeeTaskList({ tasks, workingId, onStatus }: { tasks: WorkTask[]; workingId: string; onStatus: (task: WorkTask, status: WorkTask["status"]) => void }) {
  return <section className="admin-panel portal-task-panel"><div className="admin-panel-heading"><div><h2>Assigned tasks</h2><p>Work assigned by your society administrator.</p></div></div>{tasks.length ? <div className="portal-task-list">{tasks.map((task) => <article className="portal-task-row" key={task.id}><div><strong>{task.title}</strong><p>{task.description || "No extra instructions."}</p><small>{task.dueDate ? `Due ${new Intl.DateTimeFormat("en-IN", { dateStyle: "medium" }).format(new Date(task.dueDate))}` : "No due date"} · Assigned by {task.creator.name}</small></div><select aria-label={`Update status for ${task.title}`} value={task.status} disabled={workingId === task.id} onChange={(event) => onStatus(task, event.target.value as WorkTask["status"])}><option value="TODO">To do</option><option value="IN_PROGRESS">In progress</option><option value="COMPLETED">Completed</option></select></article>)}</div> : <div className="admin-empty-state">No assigned tasks. Your administrator can add work to this page.</div>}</section>;
}

function PortalEvents({ events, onViewAll }: { events: SocietyEvent[]; onViewAll?: () => void }) {
  return <section className="admin-panel"><div className="admin-panel-heading"><div><h2>Upcoming community events</h2><p>Published events from the HSD website.</p></div>{onViewAll && <button className="admin-text-button" type="button" onClick={onViewAll}>View all <ArrowRight size={16} /></button>}</div>{events.length ? <div className="portal-update-list">{events.map((event) => <article key={event.id}><span className="portal-update-date">{new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short" }).format(new Date(event.eventDate))}</span><div><strong>{event.titleEn}</strong><p>{event.descriptionEn}</p><small>{event.locationEn}</small></div></article>)}</div> : <div className="admin-empty-state">No upcoming events are published.</div>}</section>;
}

function PortalAnnouncements({ announcements }: { announcements: EmployeeDashboard["announcements"] }) {
  return <section className="admin-panel"><div className="admin-panel-heading"><div><h2>Latest announcements</h2><p>Updates shared by the HSD administration.</p></div></div>{announcements.length ? <div className="portal-update-list">{announcements.map((item) => <article key={item.id}><span className="portal-announcement-mark"><BriefcaseBusiness size={17} /></span><div><strong>{item.titleEn}</strong><p>{item.bodyEn}</p>{item.publishedAt && <small>{new Intl.DateTimeFormat("en-IN", { dateStyle: "medium" }).format(new Date(item.publishedAt))}</small>}</div></article>)}</div> : <div className="admin-empty-state">No announcements have been posted.</div>}</section>;
}

function NavItem({
  active,
  icon,
  onClick,
  children,
}: {
  active: boolean;
  icon: ReactNode;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button type="button" className={`admin-nav-item${active ? " is-active" : ""}`} onClick={onClick}>
      {icon}<span>{children}</span>{active && <span className="admin-nav-active-mark" />}
    </button>
  );
}

function Overview({ dashboard, onNavigate }: { dashboard: AdminDashboard; onNavigate: (page: AdminPage) => void }) {
  return (
    <div className="admin-overview">
      <section className="admin-stat-grid" aria-label="Society summary">
        <StatCard label="Total members" value={dashboard.totalMembers.toLocaleString("en-IN")} icon={<UsersRound size={20} />} tone="blue" />
        <StatCard label="Pending memberships" value={dashboard.pendingMembers.toLocaleString("en-IN")} icon={<ClipboardList size={20} />} tone="gold" />
        <StatCard label="Total donations" value={dashboard.totalDonations.toLocaleString("en-IN")} icon={<CircleDollarSign size={20} />} tone="green" />
        <StatCard label="Successful donations" value={dashboard.successfulDonations.toLocaleString("en-IN")} icon={<CheckCircle2 size={20} />} tone="green" />
        <StatCard label="Pending donations" value={dashboard.pendingDonations.toLocaleString("en-IN")} icon={<LoaderCircle size={20} />} tone="gold" />
        <StatCard label="Funds raised" value={formatMoney(dashboard.raisedPaise)} icon={<HeartPulse size={20} />} tone="red" />
        <StatCard label="Upcoming events" value={dashboard.upcomingEvents.toLocaleString("en-IN")} icon={<CalendarDays size={20} />} tone="gold" />
        <StatCard label="Completed events" value={dashboard.completedEvents.toLocaleString("en-IN")} icon={<CheckCircle2 size={20} />} tone="green" />
        <StatCard label="Unread messages" value={dashboard.unreadContacts.toLocaleString("en-IN")} icon={<BriefcaseBusiness size={20} />} tone="blue" />
        <StatCard label="Gallery photos" value={dashboard.galleryImages.toLocaleString("en-IN")} icon={<Pencil size={20} />} tone="red" />
        <StatCard label="Published announcements" value={dashboard.publishedAnnouncements.toLocaleString("en-IN")} icon={<BriefcaseBusiness size={20} />} tone="blue" />
      </section>

      <section className="admin-panel">
        <div className="admin-panel-heading">
          <div><h2>Recent membership applications</h2><p>Latest requests sent to the society.</p></div>
          <button className="admin-text-button" type="button" onClick={() => onNavigate("members")}>View all <ArrowRight size={16} /></button>
        </div>
        <MemberTable members={dashboard.recentMembers} compact />
      </section>

      <section className="admin-panel">
        <div className="admin-panel-heading">
          <div><h2>Recent donations</h2><p>Latest contribution activity.</p></div>
          <button className="admin-text-button" type="button" onClick={() => onNavigate("donations")}>View all <ArrowRight size={16} /></button>
        </div>
        <DonationTable donations={dashboard.recentDonations} compact />
      </section>
    </div>
  );
}

function StatCard({ label, value, icon, tone }: { label: string; value: string; icon: ReactNode; tone: string }) {
  return (
    <article className="admin-stat-card">
      <span className={`admin-stat-icon tone-${tone}`}>{icon}</span>
      <span className="admin-stat-label">{label}</span>
      <strong>{value}</strong>
    </article>
  );
}

function MembersSection({
  members,
  filter,
  page,
  pageCount,
  workingId,
  onFilter,
  onPage,
  onStatus,
}: {
  members: AdminMember[];
  filter: string;
  page: number;
  pageCount: number;
  workingId: string;
  onFilter: (filter: string) => void;
  onPage: (page: number) => void;
  onStatus: (member: AdminMember, status: AdminMember["status"]) => void;
}) {
  return (
    <section className="admin-panel">
      <div className="admin-panel-heading admin-panel-heading-wrap">
        <div><h2>Member applications</h2><p>Approve or reject pending requests.</p></div>
        <label className="admin-filter"><span>Status</span>
          <select value={filter} onChange={(event) => onFilter(event.target.value)}>
            <option value="">All statuses</option><option value="PENDING">Pending</option><option value="APPROVED">Approved</option><option value="REJECTED">Rejected</option>
          </select>
        </label>
      </div>
      <MemberTable members={members} workingId={workingId} onStatus={onStatus} />
      <Pagination page={page} pageCount={pageCount} onPage={onPage} />
    </section>
  );
}

function DonationsSection({
  donations,
  filter,
  page,
  pageCount,
  onFilter,
  onPage,
}: {
  donations: AdminDonation[];
  filter: string;
  page: number;
  pageCount: number;
  onFilter: (filter: string) => void;
  onPage: (page: number) => void;
}) {
  return (
    <section className="admin-panel">
      <div className="admin-panel-heading admin-panel-heading-wrap">
        <div><h2>Donation records</h2><p>View donations received through UPI.</p></div>
        <label className="admin-filter"><span>Status</span>
          <select value={filter} onChange={(event) => onFilter(event.target.value)}>
            <option value="">All statuses</option><option value="PENDING">Pending</option><option value="PENDING_VERIFICATION">Needs verification</option><option value="SUCCESS">Successful</option><option value="FAILED">Failed</option><option value="REFUNDED">Refunded</option>
          </select>
        </label>
      </div>
      <DonationTable donations={donations} />
      <Pagination page={page} pageCount={pageCount} onPage={onPage} />
    </section>
  );
}

function GallerySection({
  gallery,
  onCreated,
  onDeleted,
  onError,
}: {
  gallery: AdminGallery;
  onCreated: (image: AdminGallery["images"][number]) => void;
  onDeleted: (id: string) => void;
  onError: (message: string) => void;
}) {
  const [uploading, setUploading] = useState(false);

  async function uploadPhoto(file: File) {
    setUploading(true);
    onError("");
    try {
      const { url } = await uploadAdminImage(file);
      const categoryId = gallery.categories[0]?.id;
      if (!categoryId) throw new Error("No gallery category is available. Ask an administrator to seed the gallery categories.");
      const fileTitle = file.name
        .replace(/\.[^.]+$/, "")
        .replace(/[_-]+/g, " ")
        .replace(/\s+/g, " ")
        .trim()
        .replace(/\b\w/g, (letter) => letter.toUpperCase())
        .slice(0, 180) || "Community moments";
      const image = await createAdminGalleryImage({
        categoryId,
        titleEn: fileTitle,
        titleTa: "சங்க நிகழ்வு",
        descriptionEn: "",
        descriptionTa: "",
        imageUrl: url,
      });
      onCreated(image);
    } catch (error) {
      onError(error instanceof Error ? error.message : "Could not add this gallery photo.");
    } finally {
      setUploading(false);
    }
  }

  async function removePhoto(image: AdminGallery["images"][number]) {
    if (!window.confirm(`Delete "${image.titleEn}" from the public gallery?`)) return;
    try {
      await deleteAdminGalleryImage(image.id);
      onDeleted(image.id);
    } catch (error) {
      onError(error instanceof Error ? error.message : "Could not delete this gallery photo.");
    }
  }

  return (
    <div className="admin-events-layout">
      <section className="admin-panel">
        <div className="admin-panel-heading">
          <div><h2>Moments of Impact</h2><p>Choose a photo to add it to the public gallery.</p></div>
        </div>
        <div className="admin-event-form">
          <label className="admin-upload-control">
            <input type="file" accept="image/jpeg,image/png,image/webp" disabled={uploading} onChange={(event) => { const file = event.target.files?.[0]; if (file) void uploadPhoto(file); event.target.value = ""; }} />
            {uploading ? "Uploading photo…" : "Choose gallery photo"}
          </label>
        </div>
      </section>

      <section className="admin-panel">
        <div className="admin-panel-heading"><div><h2>Gallery photos</h2><p>{gallery.images.length} photo(s); newest photos show first.</p></div></div>
        <div className="admin-event-list">
          {gallery.images.map((image) => (
            <article className="admin-event-card" key={image.id}>
              <img src={image.imageUrl} alt="" />
              <div><strong>{image.titleEn}</strong><p>{image.titleTa}</p><small>{image.category.nameEn}</small></div>
              <div className="admin-event-actions"><button type="button" aria-label={`Delete ${image.titleEn}`} onClick={() => void removePhoto(image)}><Trash2 size={15} /> Delete</button></div>
            </article>
          ))}
          {gallery.images.length === 0 && <p className="admin-empty-state">No gallery photos yet. Add one above to show it in Moments of Impact.</p>}
        </div>
      </section>
    </div>
  );
}

function EventsSection({
  events,
  onChanged,
  onError,
}: {
  events: SocietyEvent[];
  onChanged: () => void;
  onError: (message: string) => void;
}) {
  const emptyEvent: SocietyEvent = {
    id: "",
    titleEn: "",
    titleTa: "",
    descriptionEn: "",
    descriptionTa: "",
    locationEn: "",
    locationTa: "",
    eventDate: new Date().toISOString().slice(0, 10),
    imageUrl: null,
    status: "UPCOMING",
    isPublished: true,
  };
  const [draft, setDraft] = useState<SocietyEvent>(emptyEvent);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  function editEvent(event: SocietyEvent) {
    setDraft({
      ...event,
      eventDate: event.eventDate.slice(0, 10),
      imageUrl: event.imageUrl || null,
    });
    setEditing(true);
  }

  async function uploadEventImage(file: File) {
    setUploading(true);
    onError("");
    try {
      const { url } = await uploadAdminImage(file);
      setDraft((current) => ({ ...current, imageUrl: url }));
    } catch (error) {
      onError(error instanceof Error ? error.message : "Could not upload the event image.");
    } finally {
      setUploading(false);
    }
  }

  async function saveEvent(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    onError("");
    try {
      await saveAdminEvent(draft);
      setEditing(false);
      setDraft(emptyEvent);
      onChanged();
    } catch (error) {
      onError(error instanceof Error ? error.message : "Could not save this event.");
    } finally {
      setSaving(false);
    }
  }

  async function deleteEvent(event: SocietyEvent) {
    if (!window.confirm(`Delete "${event.titleEn}"?`)) return;
    try {
      await deleteAdminEvent(event.id);
      onChanged();
    } catch (error) {
      onError(error instanceof Error ? error.message : "Could not delete this event.");
    }
  }

  return (
    <div className="admin-events-layout">
      <section className="admin-panel">
        <div className="admin-panel-heading">
          <div><h2>{editing ? "Edit event" : "Add event"}</h2><p>Publish event title, date, location and picture.</p></div>
          {editing && <button className="admin-secondary-button" type="button" onClick={() => { setEditing(false); setDraft(emptyEvent); }}>Cancel edit</button>}
        </div>
        <form className="admin-event-form" onSubmit={saveEvent}>
          <div className="admin-event-grid">
            <label className="admin-field"><span>English title</span><input value={draft.titleEn} onChange={(event) => setDraft({ ...draft, titleEn: event.target.value })} required maxLength={180} /></label>
            <label className="admin-field"><span>Tamil title</span><input value={draft.titleTa} onChange={(event) => setDraft({ ...draft, titleTa: event.target.value })} required maxLength={180} /></label>
            <label className="admin-field"><span>English description</span><textarea value={draft.descriptionEn} onChange={(event) => setDraft({ ...draft, descriptionEn: event.target.value })} required maxLength={5000} /></label>
            <label className="admin-field"><span>Tamil description</span><textarea value={draft.descriptionTa} onChange={(event) => setDraft({ ...draft, descriptionTa: event.target.value })} required maxLength={5000} /></label>
            <label className="admin-field"><span>English location</span><input value={draft.locationEn} onChange={(event) => setDraft({ ...draft, locationEn: event.target.value })} required maxLength={180} /></label>
            <label className="admin-field"><span>Tamil location</span><input value={draft.locationTa} onChange={(event) => setDraft({ ...draft, locationTa: event.target.value })} required maxLength={180} /></label>
            <label className="admin-field"><span>Event date</span><input type="date" value={draft.eventDate} onChange={(event) => setDraft({ ...draft, eventDate: event.target.value })} required /></label>
            <label className="admin-field"><span>Status</span><select value={draft.status} onChange={(event) => setDraft({ ...draft, status: event.target.value as SocietyEvent["status"] })}><option value="UPCOMING">Upcoming</option><option value="COMPLETED">Completed</option></select></label>
          </div>
          <div className="admin-field">
            <span>Event picture</span>
            <label className="admin-upload-control">
              <input type="file" accept="image/jpeg,image/png,image/webp" disabled={uploading} onChange={(event) => { const file = event.target.files?.[0]; if (file) void uploadEventImage(file); event.target.value = ""; }} />
              {uploading ? "Uploading…" : "Choose event picture"}
            </label>
            {draft.imageUrl && <img className="admin-event-preview" src={draft.imageUrl} alt="Event preview" />}
          </div>
          <label className="admin-checkbox"><input type="checkbox" checked={draft.isPublished} onChange={(event) => setDraft({ ...draft, isPublished: event.target.checked })} /> Published on public website</label>
          <button className="admin-primary-button" type="submit" disabled={saving || uploading}>{saving ? "Saving…" : editing ? "Save event" : "Add event"}</button>
        </form>
      </section>

      <section className="admin-panel">
        <div className="admin-panel-heading"><div><h2>All events</h2><p>{events.length} event(s)</p></div></div>
        <div className="admin-event-list">
          {events.map((event) => (
            <article className="admin-event-card" key={event.id}>
              {event.imageUrl && <img src={event.imageUrl} alt="" />}
              <div>
                <strong>{event.titleEn}</strong>
                <p>{new Date(event.eventDate).toLocaleDateString("en-IN", { dateStyle: "medium" })} · {event.locationEn}</p>
                <small>{event.status} · {event.isPublished ? "Published" : "Draft"}</small>
              </div>
              <div className="admin-event-actions">
                <button type="button" aria-label={`Edit ${event.titleEn}`} onClick={() => editEvent(event)}><Pencil size={15} /> Edit</button>
                <button type="button" aria-label={`Delete ${event.titleEn}`} onClick={() => void deleteEvent(event)}><Trash2 size={15} /> Delete</button>
              </div>
            </article>
          ))}
          {events.length === 0 && <p className="admin-empty-state">No events added yet.</p>}
        </div>
      </section>
    </div>
  );
}

function DonationSettings({
  settings,
  saving,
  uploading,
  saved,
  onChange,
  onUpload,
  onSave,
}: {
  settings: AdminSettings;
  saving: boolean;
  uploading: boolean;
  saved: boolean;
  onChange: (settings: AdminSettings) => void;
  onUpload: (file: File) => Promise<void>;
  onSave: () => void;
}) {
  return (
    <section className="admin-panel admin-settings-panel">
      <div className="admin-panel-heading">
        <div><h2>Customer donation QR</h2><p>These details are shown on the public donation page.</p></div>
      </div>
      <div className="admin-settings-form">
        <label className="admin-field">
          <span>UPI ID</span>
          <input
            type="text"
            autoComplete="off"
            maxLength={80}
            placeholder="name@bank"
            value={settings.upiId}
            onChange={(event) => onChange({ ...settings, upiId: event.target.value })}
          />
        </label>

        <div className="admin-field">
          <span>Payment QR image</span>
          <label className="admin-upload-control">
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              disabled={uploading}
              onChange={(event) => {
                const file = event.currentTarget.files?.[0];
                if (file) void onUpload(file);
                event.currentTarget.value = "";
              }}
            />
            {uploading ? <><LoaderCircle size={16} className="admin-spinner" /> Uploading QR…</> : "Choose a QR image"}
          </label>
          <small>JPG, PNG or WebP; maximum 5 MB.</small>
        </div>

        {settings.staticQrImageUrl && (
          <div className="admin-qr-preview">
            <img src={settings.staticQrImageUrl} alt="Current customer UPI payment QR" />
            <div><strong>Current customer QR</strong><small>{settings.upiId || "Add the matching UPI ID above."}</small></div>
          </div>
        )}

        <div className="admin-settings-hint">
          Check that the QR belongs to this UPI ID before publishing. The public page uses this QR and ID for manual UPI donations.
        </div>
        {saved && <p className="admin-settings-success" role="status"><Check size={15} /> Donation settings saved and published.</p>}
        <button className="admin-primary-button admin-settings-save" type="button" disabled={saving || uploading} onClick={onSave}>
          {saving ? <><LoaderCircle size={17} className="admin-spinner" /> Saving…</> : <>Save donation settings <Check size={16} /></>}
        </button>
      </div>
    </section>
  );
}

function MemberTable({
  members,
  compact = false,
  workingId = "",
  onStatus,
}: {
  members: AdminMember[];
  compact?: boolean;
  workingId?: string;
  onStatus?: (member: AdminMember, status: AdminMember["status"]) => void;
}) {
  if (!members.length) return <EmptyState>There are no membership applications to show.</EmptyState>;

  return (
    <div className="admin-table-wrap">
      <table className="admin-table">
        <thead><tr><th>Applicant</th><th>Membership type</th><th>Applied</th><th>Status</th>{!compact && <th>Review</th>}</tr></thead>
        <tbody>
          {members.map((member) => (
            <tr key={member.id}>
              <td><strong>{member.fullName}</strong><small>{member.email}</small></td>
              <td>{member.membershipType.nameEn}</td>
              <td>{formatDate(member.createdAt)}</td>
              <td><StatusBadge status={member.status} /></td>
              {!compact && <td>
                {member.status === "PENDING" && onStatus ? (
                  <div className="admin-row-actions">
                    <button className="admin-action-approve" type="button" disabled={workingId === member.id} onClick={() => onStatus(member, "APPROVED")}><Check size={14} /> Approve</button>
                    <button className="admin-action-reject" type="button" disabled={workingId === member.id} onClick={() => onStatus(member, "REJECTED")}>Reject</button>
                  </div>
                ) : <span className="admin-muted">—</span>}
              </td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function DonationTable({
  donations,
  compact = false,
}: {
  donations: AdminDonation[];
  compact?: boolean;
}) {
  const [expandedId, setExpandedId] = useState("");
  if (!donations.length) return <EmptyState>There are no donations to show.</EmptyState>;

  return (
    <div className="admin-table-wrap">
      <table className="admin-table">
        <thead><tr><th>Donor</th><th>Reference</th><th>Amount</th><th>Received</th><th>Status</th>{!compact && <th>Details</th>}</tr></thead>
        <tbody>
          {donations.map((donation) => (
            <Fragment key={donation.id}>
              <tr>
                <td><strong>{donation.donorName}</strong><small>{donation.email}</small></td>
                <td className="admin-reference">{donation.referenceNumber}</td>
                <td>{donation.amountPaise > 0 ? formatMoney(donation.amountPaise) : "Awaiting amount"}</td>
                <td>{formatDate(donation.createdAt)}</td>
                <td><StatusBadge status={donation.status} /></td>
                {!compact && <td><button className="admin-text-button" type="button" aria-expanded={expandedId === donation.id} onClick={() => setExpandedId((current) => current === donation.id ? "" : donation.id)}>{expandedId === donation.id ? "Hide" : "Full details"}</button></td>}
              </tr>
              {!compact && expandedId === donation.id && (
                <tr className="admin-donation-detail-row">
                  <td colSpan={7}>
                    <dl className="admin-donation-details">
                      <div><dt>Mobile</dt><dd>{donation.mobile || "—"}</dd></div>
                      <div><dt>Payment method</dt><dd>{donation.paymentMethod.replace(/_/g, " ")}</dd></div>
                      <div><dt>UPI transaction reference</dt><dd>{donation.upiTransactionRef || "Not provided"}</dd></div>
                      <div><dt>Receipt number</dt><dd>{donation.receiptNumber || "Not issued"}</dd></div>
                      <div><dt>Anonymous on public records</dt><dd>{donation.isAnonymous ? "Yes" : "No"}</dd></div>
                      <div className="admin-donation-message"><dt>Donor message</dt><dd>{donation.message || "No message"}</dd></div>
                    </dl>
                  </td>
                </tr>
              )}
            </Fragment>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  return <span className={`admin-status status-${status.toLowerCase().replace(/_/g, "-")}`}>{status.replace(/_/g, " ")}</span>;
}

function Pagination({ page, pageCount, onPage }: { page: number; pageCount: number; onPage: (page: number) => void }) {
  return (
    <div className="admin-pagination">
      <span>Page {page} of {pageCount}</span>
      <div>
        <button type="button" disabled={page <= 1} onClick={() => onPage(page - 1)}>Previous</button>
        <button type="button" disabled={page >= pageCount} onClick={() => onPage(page + 1)}>Next</button>
      </div>
    </div>
  );
}

function EmptyState({ children }: { children: ReactNode }) {
  return <div className="admin-empty-state"><span><UsersRound size={21} /></span><p>{children}</p></div>;
}

function formatMoney(amountPaise: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(amountPaise / 100);
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" }).format(new Date(value));
}
