import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import App from "./App";

afterEach(() => {
  vi.unstubAllGlobals();
  window.history.replaceState({}, "", "/");
});

describe("public website", () => {
  it("opens the dedicated About route with the full page content", async () => {
    window.history.replaceState({}, "", "/about");
    const bootstrap = {
      settings: {
        orgNameEn: "Hemophilia Society Dindigul",
        orgNameTa: "ஹீமோபிலியா சங்கம் திண்டுக்கல்",
        taglineEn: "Together for a better life",
        taglineTa: "ஒன்றிணைந்து சிறந்த வாழ்க்கை",
        phone: "",
        email: "",
        addressEn: "",
        addressTa: "",
        upiId: "",
        staticQrImageUrl: "",
        facebookUrl: "",
        instagramUrl: "",
        youtubeUrl: "",
      },
      services: [],
      events: [],
      announcements: [],
      gallery: [],
      pages: [{
        slug: "about",
        titleEn: "About us",
        titleTa: "எங்களைப் பற்றி",
        bodyEn: "ABOUT US\n\nHEMOPHILIA SOCIETY DINDIGUL (HSD)\n\nWho We Are\n\nFull society content.",
        bodyTa: "ABOUT US\n\nHEMOPHILIA SOCIETY DINDIGUL (HSD)\n\nWho We Are\n\nFull society content.",
        extra: null,
      }],
    };
    vi.stubGlobal("fetch", vi.fn((input: RequestInfo | URL) => {
      const path = String(input);
      if (path.includes("/api/membership-types")) {
        return Promise.resolve({
          ok: true,
          json: async () => ({ data: [] }),
        });
      }
      return Promise.resolve({
        ok: true,
        json: async () => ({ data: bootstrap }),
      });
    }));
    render(<App />);

    expect(await screen.findByRole("heading", { name: "HEMOPHILIA SOCIETY DINDIGUL (HSD)" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Our Leadership – Committee Members" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Join Hands With Us" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /முகப்புக்கு திரும்ப/i })).toHaveAttribute("href", "/");
    expect(document.querySelector("main")).toHaveClass("is-about-route");
    expect(screen.queryByRole("heading", { name: /வாழ்க்கையை வலுப்படுத்துவோம்/i })).not.toBeInTheDocument();
  });

  it("renders the home page and primary navigation", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("Backend unavailable.")));
    render(<App />);

    expect(screen.getByRole("heading", { name: /வாழ்க்கையை வலுப்படுத்துவோம்/i })).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Main navigation" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /எங்கள் சேவைகள்/i })).toBeInTheDocument();
    expect(screen.getByRole("combobox")).toBeEnabled();
    expect(screen.getByRole("option", { name: "ஹீமோபிலியா உள்ளவர்" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /உறுப்பினர் கோரிக்கையை அனுப்பு/i })).toBeEnabled();
    expect(await screen.findByText(/backend மற்றும் database/i)).toBeInTheDocument();
  });

  it("shows the donation QR only after creating a donor record", async () => {
    const bootstrap = {
      settings: {
        orgNameEn: "Hemophilia Society Dindigul",
        orgNameTa: "ஹீமோபிலியா சங்கம் திண்டுக்கல்",
        taglineEn: "Together for a better life",
        taglineTa: "ஒன்றிணைந்து சிறந்த வாழ்க்கை",
        phone: "",
        email: "",
        addressEn: "",
        addressTa: "",
        upiId: "donations@example",
        staticQrImageUrl: "/uploads/donation-qr.png",
        facebookUrl: "",
        instagramUrl: "",
        youtubeUrl: "",
      },
      services: [],
      events: [],
      announcements: [],
      gallery: [],
      pages: [{
        slug: "about",
        titleEn: "About us",
        titleTa: "எங்களைப் பற்றி",
        bodyEn: "ABOUT US\n\nHEMOPHILIA SOCIETY DINDIGUL (HSD)\n\nWho We Are\n\nSociety content test.",
        bodyTa: "ABOUT US\n\nHEMOPHILIA SOCIETY DINDIGUL (HSD)\n\nWho We Are\n\nSociety content test.",
        extra: null,
      }],
    };
    let donationRequestBody = "";
    const fetchMock = vi.fn((input: RequestInfo | URL, init?: RequestInit) => {
      const path = String(input);
      if (path.includes("/api/membership-types")) {
        return Promise.resolve({ ok: true, json: async () => ({ data: [] }) });
      }
      if (path.includes("/refresh-status")) {
        return Promise.resolve({
          ok: true,
          json: async () => ({ data: { status: "PENDING", amountPaise: 0 } }),
        });
      }
      if (path.includes("/api/donations")) {
        donationRequestBody = String(init?.body || "");
        return Promise.resolve({
          ok: true,
          json: async () => ({
            data: {
              id: "donation-test",
              referenceNumber: "D-TEST-1",
              status: "PENDING_VERIFICATION",
              accessToken: "test-access-token-1234567890",
              amountPaise: 0,
              upi: {
                upiId: "donations@example",
                upiIntent: "upi://pay?pa=donations%40example&cu=INR",
                qrImageUrl: "/uploads/donation-qr.png",
                generatedQr: "data:image/png;base64,test",
              },
            },
          }),
        });
      }
      return Promise.resolve({ ok: true, json: async () => ({ data: bootstrap }) });
    });
    vi.stubGlobal("fetch", fetchMock);
    render(<App />);

    expect(screen.queryByRole("img", { name: "UPI donation QR code" })).not.toBeInTheDocument();
    const donationForm = document.querySelector<HTMLFormElement>(".donation-form");
    if (!donationForm) throw new Error("Donation form was not rendered.");
    const form = within(donationForm);
    const continueButton = form.getByRole("button", { name: /பணம் செலுத்த தொடரவும்/i });
    expect(donationForm.querySelectorAll("input")).toHaveLength(3);
    await waitFor(() => expect(continueButton).toBeEnabled());
    fireEvent.change(form.getByRole("textbox", { name: "உங்கள் பெயர்" }), { target: { value: "Asha Kumar" } });
    fireEvent.change(form.getByRole("textbox", { name: "மின்னஞ்சல் முகவரி" }), { target: { value: "asha@example.com" } });
    fireEvent.change(form.getByRole("textbox", { name: "கைபேசி எண்" }), { target: { value: "9876543210" } });
    fireEvent.click(continueButton);

    expect(await screen.findByRole("img", { name: "UPI donation QR code" })).toHaveAttribute("src", "/uploads/donation-qr.png");
    expect(screen.queryByText(/ABOUT US/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Society content test/i)).not.toBeInTheDocument();
    expect(JSON.parse(donationRequestBody)).toMatchObject({
      donorName: "Asha Kumar",
      email: "asha@example.com",
      mobile: "9876543210",
      amountPaise: 0,
      paymentMethod: "STATIC_UPI",
    });

    expect(document.querySelector(".donation-reference-form")).not.toBeInTheDocument();
    expect(screen.getByText(/UPI பரிவர்த்தனை எண்ணை உள்ளிட தேவையில்லை/i)).toBeInTheDocument();
  });
});
