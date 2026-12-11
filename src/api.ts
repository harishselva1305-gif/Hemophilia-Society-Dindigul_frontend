export interface Service {
  id: string;
  slug: string;
  titleEn: string;
  titleTa: string;
  descriptionEn: string;
  descriptionTa: string;
  icon: string;
}

export interface SocietyEvent {
  id: string;
  titleEn: string;
  titleTa: string;
  descriptionEn: string;
  descriptionTa: string;
  locationEn: string;
  locationTa: string;
  eventDate: string;
  imageUrl: string | null;
  status: "UPCOMING" | "COMPLETED";
  isPublished: boolean;
}

export interface Announcement {
  id: string;
  titleEn: string;
  titleTa: string;
  bodyEn: string;
  bodyTa: string;
  publishedAt: string | null;
}

export interface GalleryImage {
  id: string;
  titleEn: string;
  titleTa: string;
  descriptionEn?: string | null;
  descriptionTa?: string | null;
  imageUrl: string;
  category: { nameEn: string; nameTa: string };
}

export interface MembershipType {
  id: string;
  nameEn: string;
  nameTa: string;
  descriptionEn: string | null;
  descriptionTa: string | null;
}

export interface PublicBootstrap {
  settings: {
    orgNameEn: string;
    orgNameTa: string;
    taglineEn: string;
    taglineTa: string;
    phone: string;
    email: string;
    addressEn: string;
    addressTa: string;
    upiId: string;
    staticQrImageUrl: string;
    facebookUrl: string;
    instagramUrl: string;
    youtubeUrl: string;
  } | null;
  services: Service[];
  events: SocietyEvent[];
  announcements: Announcement[];
  gallery: GalleryImage[];
  pages: Array<{
    slug: string;
    titleEn: string;
    titleTa: string;
    bodyEn: string;
    bodyTa: string;
    extra: {
      heroTitleEn?: string;
      heroTitleTa?: string;
      heroTextEn?: string;
      heroTextTa?: string;
      missionEn?: string;
      missionTa?: string;
      visionEn?: string;
      visionTa?: string;
    } | null;
  }>;
  impact?: {
    approvedMembers: number;
    completedEvents: number;
    upcomingEvents: number;
    galleryImages: number;
  };
}

interface ApiResponse<T> {
  data?: T;
  meta?: { total?: number };
  error?: { message?: string };
}

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function requestResult<T>(path: string, init?: RequestInit): Promise<ApiResponse<T> & { data: T }> {
  const response = await fetch(path, {
    ...init,
    credentials: "same-origin",
    headers: {
      ...(init?.body ? { "Content-Type": "application/json" } : {}),
      ...init?.headers,
    },
  });
  const responseText = await response.text();
  let result: ApiResponse<T>;

  try {
    result = responseText ? (JSON.parse(responseText) as ApiResponse<T>) : {};
  } catch {
    throw new ApiError(
      responseText
        ? `The server returned an invalid response (${response.status}). Please try again.`
        : `The server returned an empty response (${response.status}). Please make sure the API server is running.`,
      response.status,
    );
  }

  if (!response.ok) {
    throw new ApiError(result.error?.message || `Request failed (${response.status}).`, response.status);
  }
  if (result.data === undefined) {
    throw new ApiError("The server returned an unexpected response.", response.status);
  }

  return result as ApiResponse<T> & { data: T };
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const result = await requestResult<T>(path, init);
  return result.data;
}

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: "ADMIN" | "SUPER_ADMIN";
}

export interface AdminMember {
  id: string;
  fullName: string;
  email: string;
  mobile: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  createdAt: string;
  membershipType: { nameEn: string; nameTa: string };
}

export interface AdminDonation {
  id: string;
  referenceNumber: string;
  receiptNumber: string | null;
  amountPaise: number;
  donorName: string;
  email: string;
  mobile: string;
  message: string | null;
  isAnonymous: boolean;
  status: "PENDING" | "SUCCESS" | "FAILED" | "PENDING_VERIFICATION" | "REFUNDED";
  paymentMethod: "RAZORPAY" | "UPI_INTENT" | "STATIC_UPI";
  upiTransactionRef: string | null;
  verifiedAt: string | null;
  createdAt: string;
}

export interface AdminSettings {
  orgNameEn: string;
  orgNameTa: string;
  taglineEn: string;
  taglineTa: string;
  phone: string;
  email: string;
  addressEn: string;
  addressTa: string;
  mapEmbedUrl: string;
  upiId: string;
  staticQrImageUrl: string;
  facebookUrl: string;
  instagramUrl: string;
  youtubeUrl: string;
  twitterUrl: string;
}

export interface AdminDashboard {
  totalMembers: number;
  totalDonations: number;
  successfulDonations: number;
  pendingDonations: number;
  upcomingEvents: number;
  galleryImages: number;
  raisedPaise: number;
  recentMembers: AdminMember[];
  recentDonations: AdminDonation[];
}

interface Paginated<T> {
  items: T[];
  total: number;
}

export function adminLogin(email: string, password: string) {
  return request<{ token: string; user: AdminUser }>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export function getAdminUser() {
  return request<AdminUser>("/api/auth/me");
}

export function adminLogout() {
  return request<{ ok: boolean }>("/api/auth/logout", { method: "POST" });
}

export function getAdminDashboard() {
  return request<AdminDashboard>("/api/admin/dashboard");
}

export function getAdminEvents() {
  return request<SocietyEvent[]>("/api/events?manage=1");
}

export function saveAdminEvent(event: SocietyEvent) {
  const payload = {
    titleEn: event.titleEn,
    titleTa: event.titleTa,
    descriptionEn: event.descriptionEn,
    descriptionTa: event.descriptionTa,
    locationEn: event.locationEn,
    locationTa: event.locationTa,
    eventDate: event.eventDate,
    imageUrl: event.imageUrl || "",
    status: event.status,
    isPublished: event.isPublished,
  };
  return request<SocietyEvent>(event.id ? `/api/events/${encodeURIComponent(event.id)}` : "/api/events", {
    method: event.id ? "PUT" : "POST",
    body: JSON.stringify(payload),
  });
}

export function deleteAdminEvent(id: string) {
  return request<{ ok: boolean }>(`/api/events/${encodeURIComponent(id)}`, { method: "DELETE" });
}

export async function getAdminMembers(page: number, status: string) {
  const query = new URLSearchParams({ page: String(page), pageSize: "10", status });
  const result = await requestResult<AdminMember[]>(`/api/members?${query}`);
  return { items: result.data, total: result.meta?.total ?? result.data.length } satisfies Paginated<AdminMember>;
}

export async function getAdminDonations(page: number, status: string) {
  const query = new URLSearchParams({ page: String(page), pageSize: "10", status });
  const result = await requestResult<AdminDonation[]>(`/api/donations?${query}`);
  return { items: result.data, total: result.meta?.total ?? result.data.length } satisfies Paginated<AdminDonation>;
}

export function setAdminMemberStatus(id: string, status: AdminMember["status"]) {
  return request<AdminMember>(`/api/members/${encodeURIComponent(id)}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}

export function verifyAdminDonation(id: string, action: "approve" | "reject") {
  return request<AdminDonation>(`/api/donations/${encodeURIComponent(id)}/verify`, {
    method: "PATCH",
    body: JSON.stringify({ action }),
  });
}

export function getAdminSettings() {
  return request<AdminSettings>("/api/admin/settings");
}

export function saveAdminSettings(settings: AdminSettings) {
  const {
    orgNameEn,
    orgNameTa,
    taglineEn,
    taglineTa,
    phone,
    email,
    addressEn,
    addressTa,
    mapEmbedUrl,
    upiId,
    staticQrImageUrl,
    facebookUrl,
    instagramUrl,
    youtubeUrl,
    twitterUrl,
  } = settings;
  return request<AdminSettings>("/api/admin/settings", {
    method: "PUT",
    body: JSON.stringify({
      orgNameEn,
      orgNameTa,
      taglineEn,
      taglineTa,
      phone,
      email,
      addressEn,
      addressTa,
      mapEmbedUrl,
      upiId,
      staticQrImageUrl,
      facebookUrl,
      instagramUrl,
      youtubeUrl,
      twitterUrl,
    }),
  });
}

export async function uploadAdminImage(file: File) {
  const form = new FormData();
  form.append("image", file);
  const response = await fetch("/api/uploads", {
    method: "POST",
    credentials: "same-origin",
    body: form,
  });
  const result = (await response.json()) as ApiResponse<{ url: string }>;
  if (!response.ok) {
    throw new ApiError(result.error?.message || `Upload failed (${response.status}).`, response.status);
  }
  if (!result.data) {
    throw new ApiError("The server returned an unexpected upload response.", response.status);
  }
  return result.data;
}

export interface DonationPayment {
  id: string;
  referenceNumber: string;
  status: string;
  accessToken: string;
  amountPaise: number;
  upi: {
    upiId: string;
    upiIntent: string;
    qrImageUrl: string;
    generatedQr: string;
  } | null;
}

export function submitDonation(payload: {
  amountPaise: number;
  donorName: string;
  email: string;
  mobile: string;
  message?: string;
  isAnonymous: boolean;
  paymentMethod: "STATIC_UPI";
}) {
  return request<DonationPayment>("/api/donations", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function refreshDonationStatus(id: string, accessToken: string) {
  return request<{ status: string; amountPaise: number }>(`/api/donations/${encodeURIComponent(id)}/refresh-status`, {
    method: "POST",
    body: JSON.stringify({ accessToken }),
  });
}

export function submitDonationUpiReference(id: string, accessToken: string, amountPaise: number, upiTransactionRef: string) {
  return request<{ status: string }>(`/api/donations/${encodeURIComponent(id)}/upi-reference`, {
    method: "POST",
    body: JSON.stringify({ accessToken, amountPaise, upiTransactionRef }),
  });
}

export function getPublicBootstrap() {
  return request<PublicBootstrap>("/api/public/bootstrap");
}

export function getMembershipTypes() {
  return request<MembershipType[]>("/api/membership-types");
}

export function submitMembership(payload: {
  fullName: string;
  email: string;
  mobile: string;
  address: string;
  dateOfBirth?: string;
  membershipTypeId: string;
  additionalInfo?: string;
  consent: true;
}) {
  return request<{ referenceNumber: string }>("/api/members", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function submitContact(payload: {
  name: string;
  email: string;
  mobile: string;
  subject: string;
  message: string;
}) {
  return request<{ id: string }>("/api/contact", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
