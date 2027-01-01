"use client";

import { useState, type ChangeEvent } from "react";
import { useSeller } from "@/context/SellerContext";
import {
  INDIAN_STATES,
  SELLER_BUSINESS_TYPES,
} from "@/data/seller";
import { validateOnboardingStep } from "@/lib/sellerValidation";
import type {
  SellerBusinessType,
  SellerDocumentPlaceholder,
  SellerOnboardingTaxMemory,
  StoreCategoryScope,
  VerificationStatus,
} from "@/types/seller";

const STEPS = [
  { step: 1 as const, label: "Personal Info" },
  { step: 2 as const, label: "Business Info" },
  { step: 3 as const, label: "Business Address" },
  { step: 4 as const, label: "Tax & GST" },
  { step: 5 as const, label: "Verification" },
];

const VERIFICATION_STATUSES: readonly VerificationStatus[] = [
  "Not Submitted",
  "Pending Review",
  "Approved",
  "Rejected",
  "Additional Information Required",
];

const DOC_TYPES: readonly SellerDocumentPlaceholder["docType"][] = [
  "GST Certificate",
  "Business PAN",
  "Address Proof",
  "Brand Authorization",
];

export function SellerOnboardingView() {
  const {
    onboardingStepData,
    verificationStatus,
    verificationNote,
    updateOnboardingData,
    setVerificationStatus,
  } = useSeller();

  const [currentStep, setCurrentStep] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [formData, setFormData] = useState(onboardingStepData);

  // Ephemeral React memory ONLY for tax identifiers & upload metadata — NEVER written to localStorage.
  const [taxMemory, setTaxMemory] = useState<SellerOnboardingTaxMemory>({
    gstRegistered: true,
    gstin: "",
    panNumber: "",
    businessRegNumber: "",
    documents: [],
  });
  const [selectedDocType, setSelectedDocType] =
    useState<SellerDocumentPlaceholder["docType"]>("GST Certificate");
  const [stepErrors, setStepErrors] = useState<Partial<Record<string, string>>>({});
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleNext = () => {
    setFeedback(null);
    const validation = validateOnboardingStep(currentStep, formData, taxMemory);
    if (!validation.isValid) {
      setStepErrors(validation.fieldErrors);
      return;
    }
    setStepErrors({});
    updateOnboardingData(formData);
    if (currentStep < 5) {
      setCurrentStep((prev) => (prev + 1) as 1 | 2 | 3 | 4 | 5);
    }
  };

  const handleFileInput = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const sizeKb = Math.max(1, Math.round(file.size / 1024));
    const entry: SellerDocumentPlaceholder = {
      id: `doc-${Date.now().toString(36)}`,
      docType: selectedDocType,
      fileName: file.name,
      fileSizeLabel: `${sizeKb} KB (In-memory metadata only)`,
      uploadedAt: "Session only",
    };
    setTaxMemory((prev) => ({
      ...prev,
      documents: [...prev.documents, entry],
    }));
    setStepErrors((prev) => ({ ...prev, documents: "" }));
    event.target.value = "";
  };

  const addSampleDocument = () => {
    const entry: SellerDocumentPlaceholder = {
      id: `doc-${Date.now().toString(36)}`,
      docType: selectedDocType,
      fileName: `${selectedDocType.toLowerCase().replace(/\s+/g, "-")}-sample-demo.pdf`,
      fileSizeLabel: "Placeholder Metadata (Not Stored)",
      uploadedAt: "Session only",
    };
    setTaxMemory((prev) => ({
      ...prev,
      documents: [...prev.documents, entry],
    }));
    setStepErrors((prev) => ({ ...prev, documents: "" }));
  };

  const handleSubmitVerification = () => {
    const validation = validateOnboardingStep(5, formData, taxMemory);
    if (!validation.isValid) {
      setStepErrors(validation.fieldErrors);
      return;
    }
    setStepErrors({});
    updateOnboardingData(
      formData,
      "Pending Review",
      "Onboarding verification dossier submitted in demo mode. Final approval requires backend admin & compliance review."
    );
    setFeedback(
      "Verification packet submitted for demo review. No tax IDs or documents were written to browser storage."
    );
  };

  return (
    <div className="space-y-8">
      {/* Status Banner + Security Guardrail Notice */}
      <div className="grid grid-cols-1 gap-4 border border-[#E5E5E5] bg-[#FAFAFA] p-5 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-8">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#666666]">
            Verification Workflow Status
          </p>
          <p className="mt-1.5 text-sm font-bold uppercase tracking-[0.12em] text-[#000000]">
            {verificationStatus}
          </p>
          <p className="mt-1.5 text-xs leading-relaxed text-[#666666]">
            {verificationNote}
          </p>
        </div>

        <div className="lg:col-span-4">
          <label
            htmlFor="demo-kyc-status"
            className="block text-[10px] font-medium uppercase tracking-[0.16em] text-[#666666]"
          >
            Preview Status State (Demo Only)
          </label>
          <select
            id="demo-kyc-status"
            value={verificationStatus}
            onChange={(e) => {
              const next = e.target.value as VerificationStatus;
              const notes: Record<VerificationStatus, string> = {
                "Not Submitted":
                  "Complete Steps 1–5 and attach verification files to submit for admin review.",
                "Pending Review":
                  "Queued for backend compliance review. No automated verification claim is made.",
                Approved:
                  "Previewing Approved state UI (requires live backend admin sign-off in production).",
                Rejected:
                  "Previewing Rejected state UI: mismatch noticed between PAN holder name and legal entity.",
                "Additional Information Required":
                  "Previewing Additional Info state: please re-upload clear GST certificate copy.",
              };
              setVerificationStatus(next, notes[next]);
            }}
            className="mt-1.5 w-full border border-[#D4D4D4] bg-[#FFFFFF] px-3 py-2 text-xs text-[#000000] focus:border-[#000000]"
          >
            {VERIFICATION_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* 5-Step Progress Indicator */}
      <nav aria-label="Seller onboarding steps">
        <ol className="grid grid-cols-2 gap-2 sm:grid-cols-5">
          {STEPS.map((item) => {
            const active = currentStep === item.step;
            const completed = currentStep > item.step;
            return (
              <li key={item.step}>
                <button
                  type="button"
                  onClick={() => {
                    setStepErrors({});
                    setCurrentStep(item.step);
                  }}
                  aria-current={active ? "step" : undefined}
                  className={`flex w-full cursor-pointer flex-col items-start border p-3 text-left transition-colors ${
                    active
                      ? "border-[#000000] bg-[#000000] text-[#FFFFFF]"
                      : completed
                        ? "border-[#000000] bg-[#FFFFFF] text-[#000000]"
                        : "border-[#E5E5E5] bg-[#FFFFFF] text-[#666666] hover:border-[#000000]"
                  }`}
                >
                  <span className="text-[10px] font-semibold uppercase tracking-[0.18em]">
                    Step {item.step}
                  </span>
                  <span className="mt-1 text-xs font-medium">{item.label}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      {/* Active Step Form Card */}
      <div className="border border-[#E5E5E5] bg-[#FFFFFF] p-5 sm:p-8">
        {currentStep === 1 ? (
          <div className="space-y-5">
            <h2 className="text-sm font-bold uppercase tracking-[0.16em] text-[#000000]">
              Step 1: Personal &amp; Authorized Contact Information
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5 sm:col-span-2">
                <label
                  htmlFor="onb-owner-name"
                  className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#000000]"
                >
                  Authorized Signatory Full Name
                </label>
                <input
                  id="onb-owner-name"
                  type="text"
                  value={formData.ownerFullName}
                  onChange={(e) =>
                    setFormData((p) => ({ ...p, ownerFullName: e.target.value }))
                  }
                  className="w-full border border-[#D4D4D4] px-3.5 py-2.5 text-xs text-[#000000] focus:border-[#000000]"
                />
                {stepErrors.ownerFullName ? (
                  <p role="alert" className="text-xs text-[#000000]">
                    {stepErrors.ownerFullName}
                  </p>
                ) : null}
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="onb-owner-email"
                  className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#000000]"
                >
                  Contact Email
                </label>
                <input
                  id="onb-owner-email"
                  type="email"
                  value={formData.ownerEmail}
                  onChange={(e) =>
                    setFormData((p) => ({ ...p, ownerEmail: e.target.value }))
                  }
                  className="w-full border border-[#D4D4D4] px-3.5 py-2.5 text-xs text-[#000000] focus:border-[#000000]"
                />
                {stepErrors.ownerEmail ? (
                  <p role="alert" className="text-xs text-[#000000]">
                    {stepErrors.ownerEmail}
                  </p>
                ) : null}
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="onb-owner-mobile"
                  className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#000000]"
                >
                  10-Digit Mobile Number
                </label>
                <input
                  id="onb-owner-mobile"
                  type="tel"
                  value={formData.ownerMobile}
                  onChange={(e) =>
                    setFormData((p) => ({ ...p, ownerMobile: e.target.value }))
                  }
                  className="w-full border border-[#D4D4D4] px-3.5 py-2.5 text-xs text-[#000000] focus:border-[#000000]"
                />
                {stepErrors.ownerMobile ? (
                  <p role="alert" className="text-xs text-[#000000]">
                    {stepErrors.ownerMobile}
                  </p>
                ) : null}
              </div>
            </div>
          </div>
        ) : null}

        {currentStep === 2 ? (
          <div className="space-y-5">
            <h2 className="text-sm font-bold uppercase tracking-[0.16em] text-[#000000]">
              Step 2: Business Entity Information
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5 sm:col-span-2">
                <label
                  htmlFor="onb-biz-name"
                  className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#000000]"
                >
                  Legal Business Name
                </label>
                <input
                  id="onb-biz-name"
                  type="text"
                  value={formData.businessName}
                  onChange={(e) =>
                    setFormData((p) => ({ ...p, businessName: e.target.value }))
                  }
                  className="w-full border border-[#D4D4D4] px-3.5 py-2.5 text-xs text-[#000000] focus:border-[#000000]"
                />
                {stepErrors.businessName ? (
                  <p role="alert" className="text-xs text-[#000000]">
                    {stepErrors.businessName}
                  </p>
                ) : null}
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="onb-biz-type"
                  className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#000000]"
                >
                  Business Constitution
                </label>
                <select
                  id="onb-biz-type"
                  value={formData.businessType}
                  onChange={(e) =>
                    setFormData((p) => ({
                      ...p,
                      businessType: e.target.value as SellerBusinessType,
                    }))
                  }
                  className="w-full border border-[#D4D4D4] bg-[#FFFFFF] px-3.5 py-2.5 text-xs text-[#000000] focus:border-[#000000]"
                >
                  {SELLER_BUSINESS_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="onb-biz-cat"
                  className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#000000]"
                >
                  Primary Catalog Category
                </label>
                <select
                  id="onb-biz-cat"
                  value={formData.primaryCategory}
                  onChange={(e) =>
                    setFormData((p) => ({
                      ...p,
                      primaryCategory: e.target.value as StoreCategoryScope,
                    }))
                  }
                  className="w-full border border-[#D4D4D4] bg-[#FFFFFF] px-3.5 py-2.5 text-xs text-[#000000] focus:border-[#000000]"
                >
                  <option value="Fashion">Fashion</option>
                  <option value="Beauty">Beauty</option>
                  <option value="Fashion & Beauty">Fashion &amp; Beauty</option>
                </select>
              </div>
            </div>
          </div>
        ) : null}

        {currentStep === 3 ? (
          <div className="space-y-5">
            <h2 className="text-sm font-bold uppercase tracking-[0.16em] text-[#000000]">
              Step 3: Business &amp; Dispatch Address
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5 sm:col-span-2">
                <label
                  htmlFor="onb-addr-street"
                  className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#000000]"
                >
                  Registered Premises / Warehouse Address
                </label>
                <input
                  id="onb-addr-street"
                  type="text"
                  value={formData.businessAddress}
                  onChange={(e) =>
                    setFormData((p) => ({
                      ...p,
                      businessAddress: e.target.value,
                    }))
                  }
                  className="w-full border border-[#D4D4D4] px-3.5 py-2.5 text-xs text-[#000000] focus:border-[#000000]"
                />
                {stepErrors.businessAddress ? (
                  <p role="alert" className="text-xs text-[#000000]">
                    {stepErrors.businessAddress}
                  </p>
                ) : null}
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="onb-addr-city"
                  className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#000000]"
                >
                  City
                </label>
                <input
                  id="onb-addr-city"
                  type="text"
                  value={formData.city}
                  onChange={(e) =>
                    setFormData((p) => ({ ...p, city: e.target.value }))
                  }
                  className="w-full border border-[#D4D4D4] px-3.5 py-2.5 text-xs text-[#000000] focus:border-[#000000]"
                />
                {stepErrors.city ? (
                  <p role="alert" className="text-xs text-[#000000]">
                    {stepErrors.city}
                  </p>
                ) : null}
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="onb-addr-state"
                  className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#000000]"
                >
                  State
                </label>
                <select
                  id="onb-addr-state"
                  value={formData.state}
                  onChange={(e) =>
                    setFormData((p) => ({ ...p, state: e.target.value }))
                  }
                  className="w-full border border-[#D4D4D4] bg-[#FFFFFF] px-3.5 py-2.5 text-xs text-[#000000] focus:border-[#000000]"
                >
                  {INDIAN_STATES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="onb-addr-pin"
                  className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#000000]"
                >
                  6-Digit PIN Code
                </label>
                <input
                  id="onb-addr-pin"
                  type="text"
                  maxLength={6}
                  value={formData.pinCode}
                  onChange={(e) =>
                    setFormData((p) => ({ ...p, pinCode: e.target.value }))
                  }
                  className="w-full border border-[#D4D4D4] px-3.5 py-2.5 text-xs text-[#000000] focus:border-[#000000]"
                />
                {stepErrors.pinCode ? (
                  <p role="alert" className="text-xs text-[#000000]">
                    {stepErrors.pinCode}
                  </p>
                ) : null}
              </div>
            </div>
          </div>
        ) : null}

        {currentStep === 4 ? (
          <div className="space-y-5">
            <div>
              <h2 className="text-sm font-bold uppercase tracking-[0.16em] text-[#000000]">
                Step 4: Tax &amp; Business Registration Details
              </h2>
              <p className="mt-1.5 text-xs text-[#666666]">
                Security safeguard: Tax identifiers entered here remain in
                temporary component memory only and are never saved to
                localStorage.
              </p>
            </div>

            <label className="flex cursor-pointer items-center gap-2.5 text-xs text-[#000000]">
              <input
                type="checkbox"
                checked={taxMemory.gstRegistered}
                onChange={(e) =>
                  setTaxMemory((p) => ({
                    ...p,
                    gstRegistered: e.target.checked,
                  }))
                }
                className="h-4 w-4 accent-[#000000]"
              />
              <span>Business holds regular GST registration (GSTIN)</span>
            </label>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {taxMemory.gstRegistered ? (
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="onb-gstin"
                    className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#000000]"
                  >
                    15-Character GSTIN (Demo Validation)
                  </label>
                  <input
                    id="onb-gstin"
                    type="text"
                    maxLength={15}
                    value={taxMemory.gstin}
                    onChange={(e) =>
                      setTaxMemory((p) => ({
                        ...p,
                        gstin: e.target.value.toUpperCase(),
                      }))
                    }
                    placeholder="27AABCA1234D1Z5"
                    className="w-full border border-[#D4D4D4] px-3.5 py-2.5 text-xs uppercase text-[#000000] focus:border-[#000000]"
                  />
                  {stepErrors.gstin ? (
                    <p role="alert" className="text-xs text-[#000000]">
                      {stepErrors.gstin}
                    </p>
                  ) : null}
                </div>
              ) : null}

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="onb-pan"
                  className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#000000]"
                >
                  Business / Proprietor PAN (Demo Validation)
                </label>
                <input
                  id="onb-pan"
                  type="text"
                  maxLength={10}
                  value={taxMemory.panNumber}
                  onChange={(e) =>
                    setTaxMemory((p) => ({
                      ...p,
                      panNumber: e.target.value.toUpperCase(),
                    }))
                  }
                  placeholder="AABCA1234D"
                  className="w-full border border-[#D4D4D4] px-3.5 py-2.5 text-xs uppercase text-[#000000] focus:border-[#000000]"
                />
                {stepErrors.panNumber ? (
                  <p role="alert" className="text-xs text-[#000000]">
                    {stepErrors.panNumber}
                  </p>
                ) : null}
              </div>

              <div className="flex flex-col gap-1.5 sm:col-span-2">
                <label
                  htmlFor="onb-reg-ref"
                  className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#000000]"
                >
                  CIN / LLPIN / Udyam / Shop Act Reference
                </label>
                <input
                  id="onb-reg-ref"
                  type="text"
                  value={taxMemory.businessRegNumber}
                  onChange={(e) =>
                    setTaxMemory((p) => ({
                      ...p,
                      businessRegNumber: e.target.value,
                    }))
                  }
                  placeholder="UDYAM-MH-00-0000000"
                  className="w-full border border-[#D4D4D4] px-3.5 py-2.5 text-xs text-[#000000] focus:border-[#000000]"
                />
                {stepErrors.businessRegNumber ? (
                  <p role="alert" className="text-xs text-[#000000]">
                    {stepErrors.businessRegNumber}
                  </p>
                ) : null}
              </div>
            </div>
          </div>
        ) : null}

        {currentStep === 5 ? (
          <div className="space-y-5">
            <div>
              <h2 className="text-sm font-bold uppercase tracking-[0.16em] text-[#000000]">
                Step 5: Verification Document Upload &amp; Submission
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-[#666666]">
                Files selected here remain in temporary session memory to
                preview the KYC interface and are never stored in browser
                storage. Production document encryption requires backend upload
                URLs.
              </p>
            </div>

            <div className="flex flex-wrap items-end gap-3 border border-[#E5E5E5] bg-[#FAFAFA] p-4">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="onb-doc-type"
                  className="text-[10px] font-medium uppercase tracking-[0.16em] text-[#000000]"
                >
                  Document Type
                </label>
                <select
                  id="onb-doc-type"
                  value={selectedDocType}
                  onChange={(e) =>
                    setSelectedDocType(
                      e.target.value as SellerDocumentPlaceholder["docType"]
                    )
                  }
                  className="border border-[#D4D4D4] bg-[#FFFFFF] px-3 py-2 text-xs text-[#000000]"
                >
                  {DOC_TYPES.map((dt) => (
                    <option key={dt} value={dt}>
                      {dt}
                    </option>
                  ))}
                </select>
              </div>

              <label className="cursor-pointer border border-[#000000] bg-[#FFFFFF] px-4 py-2 text-[10px] font-medium uppercase tracking-[0.16em] text-[#000000] transition-colors hover:bg-[#000000] hover:text-[#FFFFFF]">
                Select File (Session Preview)
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={handleFileInput}
                  className="sr-only"
                />
              </label>

              <button
                type="button"
                onClick={addSampleDocument}
                className="cursor-pointer border border-[#E5E5E5] bg-[#FFFFFF] px-4 py-2 text-[10px] font-medium uppercase tracking-[0.16em] text-[#666666] hover:border-[#000000] hover:text-[#000000]"
              >
                + Attach Sample Placeholder
              </button>
            </div>

            {stepErrors.documents ? (
              <p role="alert" className="text-xs text-[#000000]">
                {stepErrors.documents}
              </p>
            ) : null}

            {taxMemory.documents.length > 0 ? (
              <ul className="divide-y divide-[#E5E5E5] border border-[#E5E5E5]">
                {taxMemory.documents.map((doc) => (
                  <li
                    key={doc.id}
                    className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-[#000000]">
                        {doc.docType} — {doc.fileName}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#666666]">
                        {doc.fileSizeLabel}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setTaxMemory((p) => ({
                          ...p,
                          documents: p.documents.filter((d) => d.id !== doc.id),
                        }))
                      }
                      className="cursor-pointer text-[10px] uppercase tracking-[0.14em] text-[#666666] underline underline-offset-4 hover:text-[#000000]"
                    >
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="border border-dashed border-[#D4D4D4] p-4 text-xs text-[#666666]">
                No verification documents attached in this session yet.
              </p>
            )}

            {feedback ? (
              <div
                role="status"
                className="border border-[#000000] bg-[#FAFAFA] p-4 text-xs text-[#000000]"
              >
                {feedback}
              </div>
            ) : null}
          </div>
        ) : null}

        {/* Step Navigation Buttons */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[#E5E5E5] pt-5">
          <button
            type="button"
            disabled={currentStep === 1}
            onClick={() => {
              setStepErrors({});
              setCurrentStep((prev) => Math.max(1, prev - 1) as 1 | 2 | 3 | 4 | 5);
            }}
            className="cursor-pointer border border-[#E5E5E5] px-5 py-2.5 text-[10px] font-medium uppercase tracking-[0.18em] text-[#000000] hover:border-[#000000] disabled:cursor-not-allowed disabled:opacity-40"
          >
            Previous Step
          </button>

          {currentStep < 5 ? (
            <button
              type="button"
              onClick={handleNext}
              className="cursor-pointer border border-[#000000] bg-[#000000] px-6 py-2.5 text-[10px] font-medium uppercase tracking-[0.18em] text-[#FFFFFF] transition-colors hover:bg-[#FFFFFF] hover:text-[#000000]"
            >
              Save &amp; Continue
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmitVerification}
              className="cursor-pointer border border-[#000000] bg-[#000000] px-6 py-2.5 text-[10px] font-medium uppercase tracking-[0.18em] text-[#FFFFFF] transition-colors hover:bg-[#FFFFFF] hover:text-[#000000]"
            >
              Submit for Verification Review (Demo)
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
