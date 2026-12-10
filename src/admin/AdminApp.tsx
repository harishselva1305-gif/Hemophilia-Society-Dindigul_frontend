import { Fragment, useEffect, useState, type FormEvent, type ReactNode } from "react";
import {
  ArrowDownRight,
  ArrowRight,
  CalendarDays,
  Check,
  CircleDollarSign,
  HeartPulse,
  LayoutDashboard,
  LoaderCircle,
  LogOut,
  Menu,
  Pencil,
  Settings2,
  ShieldCheck,
  Trash2,
  UsersRound,
  X,
} from "lucide-react";
import {
  ApiError,
  adminLogin,
  adminLogout,
  getAdminDashboard,
  getAdminDonations,
  getAdminEvents,
  getAdminMembers,
  getAdminSettings,
  getAdminUser,
  deleteAdminEvent,
  saveAdminEvent,
  saveAdminSettings,
  setAdminMemberStatus,
  uploadAdminImage,
  type AdminDashboard,
  type AdminDonation,
  type AdminMember,
  type AdminSettings,
  type AdminUser,
  type SocietyEvent,
} from "../api";
import "./admin.css";

type AdminPage = "overview" | "members" | "donations" | "events" | "settings";

const pageDetails: Record<AdminPage, { title: string; description: string }> = {
  overview: { title: "Dashboard", description: "A quick view of your society's activity." },
  members: { title: "Membership applications", description: "Review and update member applications." },
  donations: { title: "Donations", description: "Review donations and verify manual UPI payments." },
  events: { title: "Events", description: "Create and update public events with pictures and descriptions." },
  settings: { title: "Donation settings", description: "Manage the UPI ID and QR code shown to donors." },
};

export default function AdminApp() {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState("");

  useEffect(() => {
    const previousTitle = document.title;
    document.title = "Admin Portal | Hemophilia Society Dindigul";
    return () => {
      document.title = previousTitle;
    };
  }, []);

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
    setUser(response.user);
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
          <span className="admin-eyebrow"><span /> ADMINISTRATION</span>
          <h1>Care, community<br />and a little more<br /><em>organized.</em></h1>
          <p>Manage membership requests, donations, and society updates from one secure place.</p>
        </div>
        <div className="admin-login-foot"><ShieldCheck size={17} /> Secure access for authorized society administrators</div>
      </section>

      <section className="admin-login-panel">
        <form className="admin-login-card" onSubmit={submit}>
          <a className="admin-back-link" href="/">← Back to website</a>
          <div className="admin-login-icon"><ShieldCheck size={23} /></div>
          <p className="admin-eyebrow">WELCOME BACK</p>
          <h2>Admin sign in</h2>
          <p className="admin-login-description">Use your administrator account to continue.</p>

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
  const [page, setPage] = useState<AdminPage>("overview");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dashboard, setDashboard] = useState<AdminDashboard | null>(null);
  const [members, setMembers] = useState<AdminMember[]>([]);
  const [donations, setDonations] = useState<AdminDonation[]>([]);
  const [events, setEvents] = useState<SocietyEvent[]>([]);
  const [adminSettings, setAdminSettings] = useState<AdminSettings | null>(null);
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

  function navigate(nextPage: AdminPage) {
    setPage(nextPage);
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
        </main>
      </div>
    </div>
  );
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
        <StatCard label="Total donations" value={dashboard.totalDonations.toLocaleString("en-IN")} icon={<CircleDollarSign size={20} />} tone="green" />
        <StatCard label="Funds raised" value={formatMoney(dashboard.raisedPaise)} icon={<HeartPulse size={20} />} tone="red" />
        <StatCard label="Upcoming events" value={dashboard.upcomingEvents.toLocaleString("en-IN")} icon={<CalendarDays size={20} />} tone="gold" />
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
