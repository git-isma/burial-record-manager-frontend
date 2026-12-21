import { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { apiService } from "../utils/api";
import { uploadMultipleToS3 } from "../utils/uploadToS3";
import styled from "styled-components";
import {
  Card,
  Button,
  FormGroup,
  FormGrid,
  PageHeader,
} from "../styles/CommonStyles";
import { theme } from "../styles/theme";
import ModernDatePicker from "./ModernDatePicker";
import { Modal } from "./Modal";
import { useToast } from "../contexts/ToastContext";
import { useSettings } from "../contexts/SettingsContext";
import {
  MdArrowBack,
  MdSave,
  MdAssignment,
  MdPerson,
  MdAttachFile,
  MdInfoOutline,
  MdFolder,
  MdCheckCircle,
  MdSchedule,
  MdVerified,
  MdRefresh,
  MdWarning,
  MdCheckCircleOutline,
  MdCancel,
  MdAdd,
  MdDelete,
  MdList,
  MdQrCode2,
} from "react-icons/md";
import { InlineSpinner } from "./Spinner";
import Tooltip from "./Tooltip";
import { countries } from "../utils/countries";
import paymentQrUrl from "../assets/payment-qr.jpeg";

const SectionTitle = styled.h3`
  margin-top: ${(props) => (props.$first ? "0" : theme.spacing.xl)};
  margin-bottom: ${theme.spacing.lg};
  color: ${theme.colors.textPrimary};
  font-size: ${theme.fontSizes.xl};
  font-weight: 700;
  display: flex;
  align-items: center;
  gap: ${theme.spacing.sm};
  padding-bottom: ${theme.spacing.sm};
  border-bottom: 2px solid ${theme.colors.gray200};

  body.dark-theme & {
    color: #e5e5e5;
    border-bottom-color: #3d3d3d;
  }

  span {
    font-size: 24px;
  }
`;

const RadioGroup = styled.div`
  display: flex;
  gap: ${theme.spacing.md};
  flex-wrap: wrap;
  flex-direction: column;

  @media (min-width: 640px) {
    flex-direction: row;
    gap: ${theme.spacing.lg};
  }

  label {
    display: flex;
    align-items: center;
    gap: ${theme.spacing.sm};
    padding: ${theme.spacing.md} ${theme.spacing.lg};
    border: 2px solid ${theme.colors.gray200};
    border-radius: ${theme.borderRadius.lg};
    cursor: pointer;
    transition: all ${theme.transitions.base};
    font-weight: 500;
    background: white;
    flex: 1;
    min-width: 0;
    min-height: 44px;
    touch-action: manipulation;

    @media (min-width: 640px) {
      flex: auto;
    }

    body.dark-theme & {
      background: #2d2d2d;
      border-color: #3d3d3d;
      color: #e5e5e5;
    }

    input {
      width: auto;
      margin: 0;
      cursor: pointer;
      flex-shrink: 0;
      min-width: 20px;
      min-height: 20px;
    }

    &:hover {
      border-color: ${theme.colors.primarySolid};
      background: linear-gradient(135deg, #fafbff 0%, #ffffff 100%);

      body.dark-theme & {
        background: #353535;
        border-color: #7c3aed;
      }
    }

    input:checked + & {
      border-color: ${theme.colors.primarySolid};
      background: linear-gradient(135deg, #f0f4ff 0%, #e8eeff 100%);

      body.dark-theme & {
        background: #3d2d5d;
        border-color: #7c3aed;
      }
    }
  }
`;

const FileUploadArea = styled.div`
  border: 3px dashed ${theme.colors.gray300};
  border-radius: ${theme.borderRadius.xl};
  padding: ${theme.spacing.lg};
  text-align: center;
  transition: all ${theme.transitions.base};
  background: ${theme.colors.gray50};
  cursor: pointer;
  min-height: 120px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  touch-action: manipulation;

  @media (min-width: 768px) {
    padding: ${theme.spacing.xl};
    min-height: 140px;
  }

  body.dark-theme & {
    background: #2d2d2d;
    border-color: #3d3d3d;
  }

  &:hover {
    border-color: ${theme.colors.primarySolid};
    background: linear-gradient(135deg, #fafbff 0%, #ffffff 100%);

    body.dark-theme & {
      background: #353535;
      border-color: #7c3aed;
    }
  }

  .icon {
    font-size: 40px;
    margin-bottom: ${theme.spacing.md};
    flex-shrink: 0;

    @media (min-width: 768px) {
      font-size: 48px;
    }
  }

  p {
    color: ${theme.colors.gray600};
    font-size: 13px;
    margin: ${theme.spacing.sm} 0;
    word-break: break-word;

    body.dark-theme & {
      color: #b0b0b0;
    }

    @media (min-width: 768px) {
      font-size: 14px;
    }
  }

  input[type="file"] {
    display: none;
  }
`;

const FileInfo = styled.div`
  margin-top: ${theme.spacing.md};
  padding: ${theme.spacing.md};
  background: linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%);
  border-radius: ${theme.borderRadius.lg};
  color: ${theme.colors.success};
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: ${theme.spacing.sm};

  body.dark-theme & {
    background: linear-gradient(135deg, #064e3b 0%, #065f46 100%);
    color: #6ee7b7;
  }

  svg {
    margin-right: 8px;
  }
`;

const ExistingAttachmentsSection = styled.div`
  margin-top: ${theme.spacing.lg};
  padding: ${theme.spacing.lg};
  background: ${theme.colors.gray50};
  border-radius: ${theme.borderRadius.lg};
  border: 1px solid ${theme.colors.gray200};

  body.dark-theme & {
    background: #1f1f1f;
    border-color: #3d3d3d;
  }

  h4 {
    margin: 0 0 ${theme.spacing.md} 0;
    font-size: 14px;
    font-weight: 600;
    color: ${theme.colors.gray900};
    display: flex;
    align-items: center;
    gap: ${theme.spacing.sm};

    body.dark-theme & {
      color: #e5e5e5;
    }
  }
`;

const AttachmentsList = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  gap: ${theme.spacing.md};

  @media (min-width: 640px) {
    grid-template-columns: repeat(2, 1fr);
  }

  @media (min-width: 1024px) {
    grid-template-columns: repeat(3, 1fr);
  }
`;

const AttachmentItem = styled.a`
  display: flex;
  align-items: center;
  gap: ${theme.spacing.md};
  padding: ${theme.spacing.md};
  background: white;
  border: 1px solid ${theme.colors.gray200};
  border-radius: ${theme.borderRadius.lg};
  text-decoration: none;
  transition: all ${theme.transitions.base};
  cursor: pointer;
  min-height: 60px;

  body.dark-theme & {
    background: #2d2d2d;
    border-color: #3d3d3d;
  }

  &:hover {
    border-color: ${theme.colors.primarySolid};
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    transform: translateY(-2px);

    body.dark-theme & {
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
      border-color: #7c3aed;
    }
  }

  .file-icon {
    font-size: 24px;
    flex-shrink: 0;
  }

  .file-info {
    flex: 1;
    min-width: 0;

    .file-name {
      font-size: 13px;
      font-weight: 600;
      color: ${theme.colors.gray900};
      margin: 0 0 4px 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;

      body.dark-theme & {
        color: #e5e5e5;
      }
    }

    .file-date {
      font-size: 11px;
      color: ${theme.colors.gray500};
      margin: 0;

      body.dark-theme & {
        color: #a0a0a0;
      }
    }
  }

  .download-icon {
    font-size: 18px;
    color: ${theme.colors.primarySolid};
    flex-shrink: 0;
    transition: all ${theme.transitions.fast};

    body.dark-theme & {
      color: #a78bfa;
    }
  }

  &:hover .download-icon {
    transform: scale(1.2);
  }
`;

const InfoIcon = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin-left: ${theme.spacing.xs};
  color: #6b7280;
  cursor: help;
  transition: all ${theme.transitions.base};
  opacity: 0.7;

  body.dark-theme & {
    color: #9ca3af;
  }

  &:hover {
    color: #3b82f6;
    opacity: 1;
    transform: scale(1.15);

    body.dark-theme & {
      color: #60a5fa;
    }
  }
`;

const HelperText = styled.p`
  margin-top: 6px;
  font-size: 12px;
  color: #6b7280;
  line-height: 1.4;
  display: flex;
  align-items: center;

  body.dark-theme & {
    color: #9ca3af;
  }

  svg {
    flex-shrink: 0;
  }
`;

const AttachmentNote = styled.div`
  margin-bottom: ${theme.spacing.lg};
  padding: ${theme.spacing.md};
  background: #fef3c7;
  border-left: 4px solid #f59e0b;
  border-radius: ${theme.borderRadius.md};
  display: flex;
  gap: ${theme.spacing.md};

  body.dark-theme & {
    background: #78350f;
    border-left-color: #f59e0b;
  }

  .icon {
    flex-shrink: 0;
    color: #d97706;
    font-size: 20px;

    body.dark-theme & {
      color: #fbbf24;
    }
  }

  .content {
    flex: 1;

    h4 {
      margin: 0 0 6px 0;
      font-size: 13px;
      font-weight: 600;
      color: #92400e;

      body.dark-theme & {
        color: #fcd34d;
      }
    }

    p {
      margin: 0;
      font-size: 12px;
      color: #b45309;
      line-height: 1.5;

      body.dark-theme & {
        color: #fde68a;
      }
    }

    ul {
      margin: 6px 0 0 0;
      padding-left: 20px;
      font-size: 12px;
      color: #b45309;

      body.dark-theme & {
        color: #fde68a;
      }

      li {
        margin: 4px 0;
      }
    }
  }
`;

const ExemptionNote = styled.div`
  margin-bottom: ${theme.spacing.lg};
  padding: ${theme.spacing.md};
  background: #d1fae5;
  border-left: 4px solid #10b981;
  border-radius: ${theme.borderRadius.md};
  display: flex;
  gap: ${theme.spacing.md};

  body.dark-theme & {
    background: #064e3b;
    border-left-color: #10b981;
  }

  .icon {
    flex-shrink: 0;
    color: #059669;
    font-size: 20px;

    body.dark-theme & {
      color: #6ee7b7;
    }
  }

  .content {
    flex: 1;

    h4 {
      margin: 0 0 6px 0;
      font-size: 13px;
      font-weight: 600;
      color: #065f46;

      body.dark-theme & {
        color: #a7f3d0;
      }
    }

    p {
      margin: 0;
      font-size: 12px;
      color: #047857;
      line-height: 1.5;

      body.dark-theme & {
        color: #86efac;
      }
    }
  }
`;

const SubmitSection = styled.div`
  margin-top: ${theme.spacing["2xl"]};
  padding-top: ${theme.spacing.xl};
  border-top: 2px solid ${theme.colors.gray200};
  display: flex;
  gap: ${theme.spacing.md};
  align-items: center;
  flex-direction: column;

  @media (min-width: 640px) {
    flex-direction: row;
  }

  body.dark-theme & {
    border-top-color: #3d3d3d;
  }

  button {
    width: 100%;

    @media (min-width: 640px) {
      width: auto;
    }
  }
`;

const TermsContainer = styled.div`
  margin: ${theme.spacing.xl} 0;
  padding: ${theme.spacing.lg};
  background: #f8fafc;
  border: 1px solid ${theme.colors.gray200};
  border-radius: ${theme.borderRadius.lg};
  display: flex;
  align-items: flex-start;
  gap: ${theme.spacing.md};
  transition: all ${theme.transitions.base};

  body.dark-theme & {
    background: #1e1e1e;
    border-color: #333;
  }

  &:hover {
    border-color: ${theme.colors.primaryLight};
  }

  input[type="checkbox"] {
    width: 20px;
    height: 20px;
    margin-top: 2px;
    cursor: pointer;
    accent-color: ${theme.colors.primarySolid};
  }

  label {
    font-size: 14px;
    line-height: 1.5;
    color: ${theme.colors.gray700};
    cursor: pointer;

    body.dark-theme & {
      color: #ccc;
    }

    strong {
      color: ${theme.colors.textPrimary};
      body.dark-theme & {
        color: #fff;
      }
    }
  }
`;

const AutoSaveIndicator = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: ${theme.colors.gray500};
  margin-left: auto;

  body.dark-theme & {
    color: #a0a0a0;
  }

  &.saving {
    color: ${theme.colors.warning};
  }

  &.saved {
    color: ${theme.colors.success};
  }

  svg {
    animation: ${(props) =>
    props.$saving ? "spin 1s linear infinite" : "none"};
  }

  @keyframes spin {
    from {
      transform: rotate(0deg);
    }
    to {
      transform: rotate(360deg);
    }
  }
`;


function DataCapture() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const editId = searchParams.get("edit");
  const isPublic = searchParams.get("type") === "public";
  const { success, error } = useToast();
  const { settings } = useSettings();

  // Helper function to get current date in YYYY-MM-DD format
  const getCurrentDate = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  const generateNextApplicantId = (latestId) => {
    const currentYear = new Date().getFullYear();

    if (!latestId) {
      return `APP-${currentYear}-00001`;
    }

    const parts = latestId.split("-");
    const latestYear = parseInt(parts[1], 10);
    const latestNumber = parseInt(parts[2], 10);

    if (latestYear === currentYear) {
      const nextNumber = latestNumber + 1;
      return `APP-${currentYear}-${String(nextNumber).padStart(5, "0")}`;
    } else {
      return `APP-${currentYear}-00001`;
    }
  };

  const refreshApplicantId = async () => {
    try {
      const res = await apiService.getLatestApplicantId();
      const nextId = res.data?.applicantId || res.data?.data?.applicantId;

      if (nextId) {
        setFormData((prev) => ({ ...prev, applicantId: nextId }));
        success("Applicant ID refreshed");
      } else {
        const fallbackId = generateNextApplicantId(null);
        setFormData((prev) => ({ ...prev, applicantId: fallbackId }));
        success("New Applicant ID generated");
      }
    } catch (err) {
      console.error("Error refreshing Applicant ID:", err);
      const fallbackId = generateNextApplicantId(null);
      setFormData((prev) => ({ ...prev, applicantId: fallbackId }));
      success("New Applicant ID generated");
    }
  };

  const [formData, setFormData] = useState({
    recordNumber: "",
    firstName: "",
    middleName: "",
    lastName: "",
    idPassportNo: "",
    gender: "",
    age: "",
    ageCategory: "",
    nationality: "",
    dateOfDeath: getCurrentDate(),
    nextOfKinName: "",
    nextOfKinContact: "",
    nextOfKinIdPassport: "",
    burialLocation: "",
    burialTime: "",
    primaryService: "Burial",
    amountPayableBurial: "",
    amountToPayNow: "",
    secondaryService: "None",
    amountPayableSecondary: 0,
    tertiaryService: "None",
    amountPayableTertiary: 0,
    mpesaRefNo: "",
    paymentMode: "self",
    sponsor: "",
    waiverReason: "",
    receiptNo: "",
    status: "Verification Pending",
    rejectionReason: "",
    dateOfBurial: getCurrentDate(),
    nextOfKinRelationship: "",
    burialPermitNumber: "",
    burialPermitDate: getCurrentDate(),
    burialPermitIssuedBy: "",
    burialPermitIssuedByContact: "",
    burialPermitIssuedTo: "",
    burialPermitIssuedToContact: "",
    applicantId: "",
    applicantName: "",
    applicantIdPassportNo: "",
    applicantEmail: "",
    applicantPhone: "",
  });
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [autoSaveStatus, setAutoSaveStatus] = useState(""); // '', 'saving', 'saved'
  const [existingAttachments, setExistingAttachments] = useState([]);
  const [user, setUser] = useState(null);
  const [locationOptions, setLocationOptions] = useState([]);
  const [showNewLocationInput, setShowNewLocationInput] = useState(false);
  const [newLocationName, setNewLocationName] = useState("");
  const [showManageModal, setShowManageModal] = useState(false);
  const [showQRPreview, setShowQRPreview] = useState(false);
  const [locationData, setLocationData] = useState([]);
  const [newLocationDaytimePrice, setNewLocationDaytimePrice] = useState(16000);
  const [newLocationNighttimePrice, setNewLocationNighttimePrice] = useState(22000);
  const [editingLocation, setEditingLocation] = useState(null);
  // Array of objects {id, name}


  // Payment gating: returns labels of required details still missing (payment is locked until empty)
  const getMissingDetails = () => {
    const isExempt = formData.ageCategory === "Stillborn" || formData.ageCategory === "Infant";
    const checks = [
      ["Age category", formData.ageCategory],
      ["Date of death", formData.dateOfDeath],
      ["Date of burial", formData.dateOfBurial],
      ["Next of kin name", formData.nextOfKinName],
      ["Next of kin relationship", formData.nextOfKinRelationship],
      ["Next of kin contact", formData.nextOfKinContact],
      ["Burial location", formData.burialLocation],
      ["Burial time", formData.burialTime],
      ["Gender", formData.gender],
      ["Age", formData.age],
      ["Nationality", formData.nationality],
    ];
    if (!isExempt) {
      checks.push(
        ["First name", formData.firstName],
        ["Last name", formData.lastName],
        ["Burial permit number", formData.burialPermitNumber],
        ["Burial permit date", formData.burialPermitDate],
        ["Permit issued by", formData.burialPermitIssuedBy],
        ["Permit issued-by contact", formData.burialPermitIssuedByContact],
        ["Permit issued to", formData.burialPermitIssuedTo],
        ["Permit issued-to contact", formData.burialPermitIssuedToContact]
      );
    }
    const missing = checks.filter(([, v]) => v === undefined || v === null || String(v).trim() === "").map(([l]) => l);
    if (files.length + (existingAttachments?.length || 0) < 1) missing.push("Attachments");
    return missing;
  };
  const detailsMissing = getMissingDetails();
  const paymentLocked = formData.paymentMode === "self" && detailsMissing.length > 0;

  const isFormValid = () => {
    // If status is Verification Pending, we only require declaration to be checked (matching public frontend behavior)
    if (formData.status === "Verification Pending") {
      return termsAccepted;
    }

    const isExempt = formData.ageCategory === "Stillborn" || formData.ageCategory === "Infant";

    const baseRequired = [
      formData.ageCategory,
      formData.dateOfDeath,
      formData.dateOfBurial,
      formData.nextOfKinName,
      formData.nextOfKinRelationship,
      formData.nextOfKinContact,
      formData.burialLocation,
      formData.burialTime,
      formData.receiptNo,
    ];

    baseRequired.push(formData.gender, formData.age, formData.nationality);

    if (!isExempt) {
      baseRequired.push(formData.firstName, formData.lastName);
      // Burial permit fields are only required for non-Stillborn/Infant
      baseRequired.push(
        formData.burialPermitNumber,
        formData.burialPermitDate,
        formData.burialPermitIssuedBy,
        formData.burialPermitIssuedByContact,
        formData.burialPermitIssuedTo,
        formData.burialPermitIssuedToContact
      );
    }

    if (formData.status === "Rejected") {
      baseRequired.push(formData.rejectionReason);
    }

    const allFieldsFilled = baseRequired.every(field => field && String(field).trim() !== "");

    // Check if attachments are required
    // Now required for ALL categories (Stillborn, Infant, Adult, Child)
    // Check if exempt from other fields? reusing isExempt for that purpose (firstName/lastName) is fine.

    // Attachments valid logic:
    // Must have at least one attachment if new record (not editId), or if editId but we want to ensure they exist (though usually we trust existing records).
    // Let's assume validation is: if (!editId && total < 1) -> invalid.

    const hasAttachments = files.length > 0 || (existingAttachments && existingAttachments.length > 0);
    const attachmentsValid = editId || hasAttachments;

    return allFieldsFilled && attachmentsValid && termsAccepted;
  };

  // Load locations and user from backend on mount
  useEffect(() => {
    fetchUser();
    fetchLocations();
  }, []);

  const fetchUser = async () => {
    try {
      const res = await apiService.getCurrentUser();
      setUser(res.data);
    } catch (err) {
      console.error("Error fetching user:", err);
    }
  };

  const fetchLocations = async () => {
    try {
      const response = await apiService.getLocations();
      if (response.data && Array.isArray(response.data)) {
        setLocationData(response.data);
        const fetchedNames = response.data.map(loc => typeof loc === 'string' ? loc : loc.name);
        setLocationOptions(fetchedNames);
      }
    } catch (err) {
      console.error("Error fetching locations:", err);
    }
  };

  const handleDeleteLocation = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete "${name}"?`)) return;

    try {
      await apiService.deleteLocation(id);
      success("Location deleted successfully");
      fetchLocations(); // Refresh list
    } catch (err) {
      console.error("Error deleting location:", err);
      error("Failed to delete location");
    }
  };

  const handleAddNewLocation = async () => {
    if (!newLocationName.trim()) return;

    try {
      // Save to backend collection with prices
      await apiService.createLocation({
        name: newLocationName.trim(),
        daytimePrice: newLocationDaytimePrice,
        nighttimePrice: newLocationNighttimePrice
      });

      setNewLocationName("");
      setNewLocationDaytimePrice(16000);
      setNewLocationNighttimePrice(22000);
      setShowNewLocationInput(false);
      success("New location saved with pricing");
      fetchLocations();
    } catch (err) {
      console.error("Error adding location:", err);
      error(err.response?.data?.message || err.response?.data?.msg || "Failed to save new location");
    }
  };

  const handleUpdateLocation = async () => {
    if (!editingLocation) return;
    try {
      await apiService.updateLocation(editingLocation._id, {
        daytimePrice: editingLocation.daytimePrice,
        nighttimePrice: editingLocation.nighttimePrice
      });
      setEditingLocation(null);
      success("Location prices updated");
      fetchLocations();
    } catch (err) {
      console.error("Error updating location:", err);
      error("Failed to update location pricing");
    }
  };

  // Load draft from localStorage on mount (only for new records and if auto-save is enabled)
  useEffect(() => {
    if (!editId) {
      if (settings.autoSave) {
        const savedDraft = localStorage.getItem("recordDraft");
        if (savedDraft) {
          try {
            const draft = JSON.parse(savedDraft);
            // If draft doesn't have dateOfDeath, set it to current date
            if (!draft.dateOfDeath) {
              draft.dateOfDeath = getCurrentDate();
            }
            setFormData(draft);
            success("Draft restored from previous session");
          } catch (err) {
            console.error("Error loading draft:", err);
          }
        }
      }
      generateRecordNumberPreview();
      generateReceiptNumber();
    } else {
      fetchRecordData(editId);
    }
  }, [editId, settings.autoSave]);

  // Auto-save to localStorage when form data changes
  useEffect(() => {
    if (
      !editId &&
      settings.autoSave &&
      (formData.firstName || formData.lastName)
    ) {
      setAutoSaveStatus("saving");

      const timer = setTimeout(() => {
        try {
          localStorage.setItem("recordDraft", JSON.stringify(formData));
          setAutoSaveStatus("saved");

          // Clear saved status after 2 seconds
          setTimeout(() => setAutoSaveStatus(""), 2000);
        } catch (err) {
          console.error("Error saving draft:", err);
          setAutoSaveStatus("");
        }
      }, 1500); // Save after 1.5 seconds of no typing

      return () => clearTimeout(timer);
    }
  }, [formData, editId, settings.autoSave]);


  const generateRecordNumberPreview = async () => {
    try {
      console.log('🔄 Fetching latest record number from server...');
      const response = await apiService.getLatestRecordNumber();

      if (response.data && response.data.recordNumber) {
        console.log(`✅ Generated record number: ${response.data.recordNumber}`);
        setFormData((prev) => ({ ...prev, recordNumber: response.data.recordNumber }));
      } else {
        throw new Error('Invalid response from server');
      }
    } catch (err) {
      console.error("❌ Error generating record number:", err);
      // Fallback: generate with timestamp to ensure uniqueness only as last resort
      const year = new Date().getFullYear();
      const timestamp = Date.now().toString().slice(-5);
      const fallbackNumber = `BR-${year}-${timestamp}`;
      console.log(`⚠️ Using fallback record number: ${fallbackNumber}`);
      setFormData((prev) => ({ ...prev, recordNumber: fallbackNumber }));
    }
  };

  const generateReceiptNumber = async () => {
    try {
      console.log('🔄 Fetching latest receipt number from server...');
      const response = await apiService.getLatestReceiptNumber();

      if (response.data && response.data.receiptNo) {
        console.log(`✅ Generated receipt number: ${response.data.receiptNo}`);
        setFormData((prev) => ({ ...prev, receiptNo: response.data.receiptNo }));
      } else {
        throw new Error('Invalid response from server');
      }
    } catch (err) {
      console.error("❌ Error generating receipt number:", err);
      // Fallback: start from RCP-YYYY-0001
      const year = new Date().getFullYear();
      setFormData((prev) => ({ ...prev, receiptNo: `RCP-${year}-0001` }));
    }
  };

  const fetchRecordData = async (id) => {
    try {
      let record;
      if (isPublic) {
        const res = await apiService.getPublicRecord(id);
        record = res.data.success ? res.data.data[0] : res.data[0] || res.data;
      } else {
        const res = await apiService.getRecord(id);
        record = res.data;
      }

      console.log("Fetched record for edit (staff):", record);

      // Normalize nationality for dropdown matching
      let normalizedNationality = record.nationality || "";
      const nLower = normalizedNationality.toLowerCase().trim();
      if (nLower === "kenyan") normalizedNationality = "Kenya";
      else if (nLower === "ugandan") normalizedNationality = "Uganda";
      else if (nLower === "tanzanian") normalizedNationality = "Tanzania";
      else if (nLower === "ethiopian") normalizedNationality = "Ethiopia";
      else if (nLower === "somali") normalizedNationality = "Somalia";

      setFormData({
        recordNumber: record.recordNumber || "",
        firstName: record.firstName || "",
        middleName: record.middleName || "",
        lastName: record.lastName || "",
        idPassportNo: record.idPassportNo || "",
        gender: record.gender || "Male",
        age: (record.age !== undefined && record.age !== null) ? record.age : (record.ageCategory === 'Stillborn' ? 0 : record.ageCategory === 'Infant' ? 1 : ""),
        ageCategory: record.ageCategory || "",
        nationality: normalizedNationality,
        dateOfDeath: record.dateOfDeath ? record.dateOfDeath.split("T")[0] : "",
        nextOfKinName: record.nextOfKinName || "",
        nextOfKinContact: record.nextOfKinContact || "",
        nextOfKinIdPassport: record.nextOfKinIdPassport || "",
        burialLocation: record.burialLocation || "",
        burialTime: record.burialTime || "",
        primaryService: record.primaryService || "Burial",
        amountPayableBurial: (record.amountPayableBurial !== undefined && record.amountPayableBurial !== null) ? record.amountPayableBurial : "",
        amountToPayNow: (record.amountToPayNow !== undefined && record.amountToPayNow !== null) ? record.amountToPayNow : ((record.amountPayableBurial !== undefined && record.amountPayableBurial !== null) ? record.amountPayableBurial : ""),
        secondaryService: record.secondaryService || "None",
        amountPayableSecondary: (record.amountPayableSecondary !== undefined && record.amountPayableSecondary !== null) ? record.amountPayableSecondary : 0,
        tertiaryService: record.tertiaryService || "None",
        amountPayableTertiary: (record.amountPayableTertiary !== undefined && record.amountPayableTertiary !== null) ? record.amountPayableTertiary : 0,
        mpesaRefNo: record.mpesaRefNo || "",
        paymentMode: record.paymentMode || "self",
        sponsor: record.sponsor || "",
        waiverReason: record.waiverReason || "",
        voidReason: record.voidReason || "",
        receiptNo: record.receiptNo || "",

        status: "Verification Pending",
        rejectionReason: record.rejectionReason || "",
        dateOfBurial: record.dateOfBurial ? record.dateOfBurial.split("T")[0] : "",
        nextOfKinRelationship: record.nextOfKinRelationship || "",
        burialPermitNumber: record.burialPermitNumber || "",
        burialPermitDate: record.burialPermitDate ? record.burialPermitDate.split("T")[0] : "",
        burialPermitIssuedBy: record.burialPermitIssuedBy || "",
        burialPermitIssuedByContact: record.burialPermitIssuedByContact || "",
        burialPermitIssuedTo: record.burialPermitIssuedTo || "",
        burialPermitIssuedToContact: record.burialPermitIssuedToContact || "",
        applicantId: record.applicantId || (isPublic ? generateNextApplicantId(null) : ""),
        applicantName: record.applicantName || "",
        applicantIdPassportNo: record.applicantIdPassportNo || "",
        applicantEmail: record.applicantEmail || "",
        applicantPhone: record.applicantPhone || "",
      });

      // Load existing attachments
      if (record.attachments && Array.isArray(record.attachments)) {
        setExistingAttachments(record.attachments);
        console.log("📎 Loaded existing attachments:", record.attachments);
      }
    } catch (err) {
      error("Error loading record data");
      console.error(err);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    // Clear rejectionReason when status changes away from "Rejected"
    if (name === "status" && value !== "Rejected") {
      setFormData({ ...formData, [name]: value, rejectionReason: "" });
    } else if (name === "ageCategory") {
      if (value === "Infant") {
        setFormData({
          ...formData,
          [name]: value,
          age: "1",
          amountPayableBurial: 4000,
          amountToPayNow: 4000
        });
      } else if (value === "Stillborn") {
        setFormData({
          ...formData,
          [name]: value,
          age: "0",
          amountPayableBurial: 4000,
          amountToPayNow: 4000
        });
      } else {
        setFormData({ ...formData, [name]: value });
      }
    } else if (name === "burialLocation" || name === "burialTime") {
      const locationName = name === "burialLocation" ? value : formData.burialLocation;
      const time = name === "burialTime" ? value : formData.burialTime;

      let amount = formData.amountPayableBurial;
      if (locationName && time) {
        if (formData.ageCategory === "Stillborn" || formData.ageCategory === "Infant") {
          amount = 4000;
        } else {
          // Find location in dynamic data
          const loc = locationData.find(l => (typeof l === 'string' ? l === locationName : l.name === locationName));
          if (loc && typeof loc === 'object') {
            amount = time === "Daytime" ? (loc.daytimePrice || 0) : (loc.nighttimePrice || 0);
          } else {
            amount = 0;
          }
        }
      }
      setFormData({ ...formData, [name]: value, amountPayableBurial: amount, amountToPayNow: amount });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      const selectedFiles = Array.from(e.target.files);
      setFiles((prevFiles) => [...prevFiles, ...selectedFiles]);
    }
  };

  const handleRemoveFile = (indexToRemove) => {
    setFiles((prevFiles) => prevFiles.filter((_, index) => index !== indexToRemove));
  };

  const handleRemoveExistingAttachment = (indexToRemove) => {
    setExistingAttachments((prev) => prev.filter((_, index) => index !== indexToRemove));
  };

  // Validation functions
  const validateMobileNumber = (phone) => {
    // Allow at least 10 digits
    const phoneRegex = /^[0-9]{10,}$/;
    return phoneRegex.test(phone.replace(/\D/g, ""));
  };

  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validateMpesaRefNo = (refNo) => {
    // Alphanumeric, exactly 10 characters
    const mpesaRegex = /^[A-Z0-9]{10}$/i;
    return mpesaRegex.test(refNo);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate Date of Death is not in the future
    if (formData.dateOfDeath) {
      const dod = new Date(formData.dateOfDeath);
      const today = new Date();
      today.setHours(23, 59, 59, 999);

      if (dod > today) {
        error("Date of Death cannot be in the future");
        return;
      }

      // Check date of burial vs date of death
      if (formData.dateOfBurial) {
        const dob = new Date(formData.dateOfBurial);
        // Compare at date level (midnight)
        const dodOnly = new Date(dod);
        dodOnly.setHours(0, 0, 0, 0);
        const dobOnly = new Date(dob);
        dobOnly.setHours(0, 0, 0, 0);

        if (dobOnly < dodOnly) {
          error("Date of Burial cannot be earlier than Date of Death");
          return;
        }
      }
    }

    // Validate Burial Permit Date logic
    if (formData.burialPermitDate && formData.dateOfBurial) {
      const permitDate = new Date(formData.burialPermitDate);
      const burialDate = new Date(formData.dateOfBurial);

      // Set to midnight for date-only comparison
      permitDate.setHours(0, 0, 0, 0);
      burialDate.setHours(0, 0, 0, 0);

      if (permitDate > burialDate) {
        error("Date of Burial Permit cannot be after the Date of Burial");
        return;
      }
    }

    // Validate mobile number
    if (formData.nextOfKinContact && !validateMobileNumber(formData.nextOfKinContact)) {
      error("Next of Kin Contact must be a valid mobile number (10 digits)");
      return;
    }

    // Validate burial permit issued to contact
    if (formData.burialPermitIssuedToContact && !validateMobileNumber(formData.burialPermitIssuedToContact)) {
      error("Recipient Contact must be a valid mobile number (10 digits)");
      return;
    }

    // Validate Mpesa ref no if provided
    if (formData.mpesaRefNo && !validateMpesaRefNo(formData.mpesaRefNo)) {
      error("M-Pesa Reference No must be exactly 10 alphanumeric characters");
      return;
    }

    // Validate payment mode (sponsored / waived)
    if (formData.paymentMode === "sponsored" && !formData.sponsor) {
      error("Select the mosque covering this payment");
      return;
    }
    if (formData.paymentMode === "waived" && !String(formData.waiverReason || "").trim()) {
      error("Enter the reason this burial is free (waived)");
      return;
    }

    // Validate amount to pay now
    const amountToPay = parseFloat(formData.amountToPayNow || 0);
    const amountPayable = parseFloat(formData.amountPayableBurial || 0);
    if (amountToPay > amountPayable) {
      error("Amount to Pay Now cannot exceed Amount Payable for Burial");
      return;
    }

    // Validate age based on age category
    if (formData.ageCategory && formData.age !== "") {
      const age = parseInt(formData.age, 10);

      if (isNaN(age) || age < 0) {
        error("Age must be a valid positive number");
        return;
      }

      switch (formData.ageCategory) {
        case "Stillborn":
          // Stillborn typically has age 0 or no age
          if (age > 0) {
            error("Stillborn age should be 0");
            return;
          }
          break;
        case "Infant":
          // Infant: 0-1 years (inclusive)
          if (age > 1) {
            error("Infant age must be between 0 and 1 year");
            return;
          }
          break;
        case "Child":
          // Child: 1-12 years (inclusive)
          if (age < 1 || age > 12) {
            error("Child age must be between 1 and 12 years");
            return;
          }
          break;
        case "Adult":
          // Adult: Above 12 years (12+)
          if (age <= 12) {
            error("Adult age must be above 12 years");
            return;
          }
          break;
        default:
          break;
      }
    }

    // Validate rejection reason is required when status is Rejected
    if (formData.status === "Rejected" && !formData.rejectionReason.trim()) {
      error("Rejection reason is required when status is Rejected");
      return;
    }

    // Validate attachments are required
    const totalAttachments = files.length + existingAttachments.length;

    if (!editId) {
      if (formData.ageCategory === "Stillborn" && totalAttachments < 1) {
        error("Medical Certificate of Stillbirth is required for Stillborn category. Please upload it.");
        return;
      }
      if (formData.ageCategory === "Infant" && totalAttachments < 1) {
        error("Birth Certificate is required for Infant category. Please upload it.");
        return;
      }
      if (["Adult", "Child"].includes(formData.ageCategory) && totalAttachments < 1) {
        error("Attachments are required for this age category. Please upload at least one document.");
        return;
      }
    }

    if (!termsAccepted) {
      error("Please accept the terms and conditions declaration before saving.");
      return;
    }

    setLoading(true);

    try {
      // Upload files to S3 if any
      let attachments = [];
      if (files.length > 0) {
        try {
          const uploadedUrls = await uploadMultipleToS3(files, "records", null, formData.recordNumber);
          console.log("✅ Files uploaded to S3:", uploadedUrls);

          // Format attachments as array of objects with filename and path
          attachments = files.map((file, index) => ({
            filename: file.name,
            path: uploadedUrls[index],
          }));
          console.log("📎 Formatted attachments:", attachments);
        } catch (uploadErr) {
          console.error("❌ Error uploading files:", uploadErr);
          error("Failed to upload attachments. Please try again.");
          setLoading(false);
          return;
        }
      }

      // Prepare record data with formatted attachments
      // Filter out empty optional fields to avoid enum validation errors
      const recordData = {};
      const optionalFields = [
        "middleName",
        "idPassportNo",
        "nextOfKinIdPassport",
        "amountPayableBurial",
        "amountToPayNow",
        "amountPayableSecondary",
        "amountPayableTertiary",
        "mpesaRefNo",
        "sponsor",
        "waiverReason",
        "voidReason",

        "secondaryService",
        "tertiaryService",
        "rejectionReason",
        "nationality",
      ];

      Object.keys(formData).forEach((key) => {
        const value = formData[key];
        // Include field if it's not optional, or if it's optional and has a value
        // For rejectionReason, include it if status is Rejected or if it has a value
        if (
          !optionalFields.includes(key) ||
          (value && value !== "") ||
          (key === "rejectionReason" && formData.status === "Rejected")
        ) {
          // Map "Verification Pending" to "Pending" for API
          if (key === "status" && value === "Verification Pending") {
            recordData[key] = "Pending";
          } else {
            recordData[key] = value;
          }
        }
      });

      recordData.attachments = [...existingAttachments, ...attachments];

      if (editId) {
        // Update existing record
        if (isPublic) {
          await apiService.updatePublicRecord(editId, recordData);
          success("Public burial record updated successfully!");
          navigate("/verify-records");
        } else {
          await apiService.updateRecord(editId, recordData);
          success("Burial record updated successfully!");
          navigate("/records");
        }
      } else {
        // Create new record
        const res = await apiService.createRecord(recordData);
        success(`Record ${res.data.recordNumber} created successfully!`);
        // Clear draft from localStorage after successful submission
        localStorage.removeItem("recordDraft");
        setFormData({
          recordNumber: "",
          firstName: "",
          middleName: "",
          lastName: "",
          idPassportNo: "",
          gender: "Male",
          age: "",
          ageCategory: "",
          dateOfDeath: getCurrentDate(),
          nextOfKinName: "",
          nextOfKinContact: "",
          nextOfKinIdPassport: "",
          burialLocation: "Block A",
          burialTime: "",
          primaryService: "Burial",
          amountPayableBurial: "",
          amountToPayNow: "",
          secondaryService: "None",
          amountPayableSecondary: "",
          tertiaryService: "None",
          amountPayableTertiary: "",
          mpesaRefNo: "",
          paymentMode: "self",
          sponsor: "",
          waiverReason: "",
          receiptNo: "",

          status: "Verification Pending",
          rejectionReason: "",
        });
        setFiles([]);
        setTermsAccepted(false);
        setAutoSaveStatus("");
        generateRecordNumberPreview();
        generateReceiptNumber();
      }
    } catch (err) {
      error(err.response?.data?.msg || "Error saving record");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    // Clear draft from localStorage
    localStorage.removeItem("recordDraft");
    setFormData({
      recordNumber: "",
      firstName: "",
      middleName: "",
      lastName: "",
      idPassportNo: "",
      gender: "Male",
      age: "",
      ageCategory: "",
      nationality: "",
      dateOfDeath: getCurrentDate(),
      nextOfKinName: "",
      nextOfKinContact: "",
      nextOfKinIdPassport: "",
      burialLocation: "Block A",
      burialTime: "",
      primaryService: "Burial",
      amountPayableBurial: "",
      amountToPayNow: "",
      secondaryService: "None",
      amountPayableSecondary: "",
      tertiaryService: "None",
      amountPayableTertiary: "",
      mpesaRefNo: "",
      paymentMode: "self",
      sponsor: "",
      waiverReason: "",
      receiptNo: "",

      status: "Verification Pending",
      rejectionReason: "",
    });
    setFiles([]);
    setTermsAccepted(false);
    setAutoSaveStatus("");
    generateRecordNumberPreview();
  };

  return (
    <div>
      <PageHeader>
        <div>
          <h1>{editId ? (isPublic ? "Edit Public Record" : "Edit Record") : "New Record"}</h1>
          <p>{editId ? `Update details for record ${formData.recordNumber}` : "Create and register a new burial record"}</p>
        </div>
        {editId && (
          <Button $variant="secondary" onClick={() => navigate(isPublic ? "/verify-records" : "/records")}>
            <MdArrowBack size={18} /> Back to {isPublic ? "Verification" : "Records"}
          </Button>
        )}
      </PageHeader>

      {isPublic && (
        <div style={{ marginBottom: '20px', padding: '16px', backgroundColor: '#fff7ed', border: '1px solid #ffedd5', borderRadius: '12px', display: 'flex', gap: '12px', alignItems: 'center' }}>
          <div style={{ color: '#ea580c' }}><MdWarning size={24} /></div>
          <div>
            <h4 style={{ margin: '0', color: '#9a3412', fontSize: '14px' }}>Public Record Editing</h4>
            <p style={{ margin: '4px 0 0 0', color: '#c2410c', fontSize: '13px' }}>You are currently editing a record submitted by an applicant. Changes will be saved to the pending record.</p>
          </div>
        </div>
      )}

      <Card>
        <form onSubmit={handleSubmit}>
          <SectionTitle $first>
            <span className="section-icon">
              <MdAssignment />
            </span>
            Burial Record No.
          </SectionTitle>
          <FormGrid>
            <FormGroup>
              <label>
                Record Number *
                <Tooltip text="Auto-generated based on the last record number in the system. Click refresh to regenerate." />
              </label>
              <div
                style={{ display: "flex", gap: "8px", alignItems: "center" }}
              >
                <input
                  name="recordNumber"
                  value={formData.recordNumber}
                  readOnly
                  placeholder="Auto-generated"
                  required
                  style={{
                    fontWeight: 600,
                    fontSize: "16px",
                    color: "#667eea",
                    flex: 1,
                  }}
                />
                <Button
                  type="button"
                  onClick={generateRecordNumberPreview}
                  style={{
                    padding: "10px 16px",
                    display: "flex",
                    alignItems: "center",
                    gap: "6px",
                    whiteSpace: "nowrap",
                  }}
                  title="Regenerate record number"
                >
                  <MdRefresh size={18} />
                  Refresh
                </Button>
              </div>
            </FormGroup>
          </FormGrid>

          {(isPublic || (editId && formData.applicantId)) && (
            <>
              <SectionTitle>
                <span className="section-icon">
                  <MdPerson />
                </span>
                Applicant Information
              </SectionTitle>
              <FormGrid>
                <FormGroup>
                  <label>Applicant ID</label>
                  <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                    <input
                      type="text"
                      value={formData.applicantId}
                      readOnly
                      placeholder="Auto-generated"
                      style={{
                        backgroundColor: "#f3f4f6",
                        cursor: "not-allowed",
                        color: theme.colors.primarySolid,
                        fontWeight: "700",
                        fontSize: "16px",
                        flex: 1
                      }}
                    />
                    <Button
                      type="button"
                      onClick={refreshApplicantId}
                      style={{
                        padding: "10px 16px",
                        display: "flex",
                        alignItems: "center",
                        gap: "6px",
                        whiteSpace: "nowrap",
                      }}
                      title="Refresh Applicant ID"
                    >
                      <MdRefresh size={18} />
                    </Button>
                  </div>
                  <p style={{ fontSize: '12px', color: theme.colors.gray500, marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <MdInfoOutline size={14} /> Auto-generated unique identifier
                  </p>
                </FormGroup>
                <FormGroup>
                  <label>Applicant Name *</label>
                  <input
                    name="applicantName"
                    value={formData.applicantName}
                    onChange={handleChange}
                    placeholder="Enter applicant name"
                    required
                  />
                </FormGroup>
                <FormGroup>
                  <label>ID / Passport No *</label>
                  <input
                    name="applicantIdPassportNo"
                    value={formData.applicantIdPassportNo}
                    onChange={handleChange}
                    placeholder="Enter ID or Passport number"
                    required
                  />
                </FormGroup>
                <FormGroup>
                  <label>Applicant Email *</label>
                  <input
                    type="email"
                    name="applicantEmail"
                    value={formData.applicantEmail}
                    onChange={handleChange}
                    placeholder="Enter applicant email"
                    required
                  />
                </FormGroup>
                <FormGroup>
                  <label>Applicant Mobile No *</label>
                  <input
                    type="tel"
                    name="applicantPhone"
                    value={formData.applicantPhone}
                    onChange={handleChange}
                    placeholder="e.g., 0712345678"
                    required
                  />
                </FormGroup>
              </FormGrid>
            </>
          )}

          <SectionTitle>
            <span className="section-icon">
              <MdPerson />
            </span>
            Deceased Information
          </SectionTitle>
          <FormGrid>
            <FormGroup>
              <label htmlFor="ageCategory">Age Category *</label>
              <select
                id="ageCategory"
                name="ageCategory"
                value={formData.ageCategory}
                onChange={handleChange}
                required
                aria-required="true"
              >
                <option value="">Select Age Category</option>
                <option value="Stillborn">Stillborn</option>
                <option value="Infant">Infant (0–1 year)</option>
                <option value="Child">Child (1–12 years)</option>
                <option value="Adult">Adult (Above 12 years)</option>
              </select>
            </FormGroup>
            <FormGroup>
              <label htmlFor="firstName">
                First Name{" "}
                {formData.ageCategory !== "Stillborn" &&
                  formData.ageCategory !== "Infant"
                  ? "*"
                  : ""}
              </label>
              <input
                id="firstName"
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
                placeholder="Enter first name"
                required={
                  formData.ageCategory !== "Stillborn" &&
                  formData.ageCategory !== "Infant"
                }
                aria-required={
                  formData.ageCategory !== "Stillborn" &&
                  formData.ageCategory !== "Infant"
                }
              />
            </FormGroup>
            <FormGroup>
              <label htmlFor="middleName">Middle Name</label>
              <input
                id="middleName"
                name="middleName"
                value={formData.middleName}
                onChange={handleChange}
                placeholder="Enter middle name"
              />
            </FormGroup>
            <FormGroup>
              <label htmlFor="lastName">
                Last Name{" "}
                {formData.ageCategory !== "Stillborn" &&
                  formData.ageCategory !== "Infant"
                  ? "*"
                  : ""}
              </label>
              <input
                id="lastName"
                name="lastName"
                value={formData.lastName}
                onChange={handleChange}
                placeholder="Enter last name"
                required={
                  formData.ageCategory !== "Stillborn" &&
                  formData.ageCategory !== "Infant"
                }
                aria-required={
                  formData.ageCategory !== "Stillborn" &&
                  formData.ageCategory !== "Infant"
                }
              />
            </FormGroup>
            <FormGroup>
              <label htmlFor="idPassportNo">
                ID / Passport No
                {formData.ageCategory === "Adult"
                  ? " *"
                  : ""}
              </label>
              <input
                id="idPassportNo"
                name="idPassportNo"
                value={formData.idPassportNo}
                onChange={handleChange}
                placeholder={["Stillborn", "Infant", "Child"].includes(formData.ageCategory) ? "Not required" : "Enter ID or Passport number"}
                disabled={["Stillborn", "Infant", "Child"].includes(formData.ageCategory)}
                style={["Stillborn", "Infant", "Child"].includes(formData.ageCategory) ? { backgroundColor: "#f3f4f6", opacity: 0.6, cursor: "not-allowed" } : {}}
                required={formData.ageCategory === "Adult"}
                aria-required={formData.ageCategory === "Adult"}
              />
            </FormGroup>
            <FormGroup>
              <label htmlFor="gender">
                Gender *
              </label>
              <select
                id="gender"
                name="gender"
                value={formData.gender}
                onChange={handleChange}
                required
                aria-required="true"
              >
                <option value="">Select Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </select>
            </FormGroup>
            <FormGroup>
              <label htmlFor="nationality">Nationality *</label>
              <select
                id="nationality"
                name="nationality"
                value={formData.nationality}
                onChange={handleChange}
                required
                aria-required="true"
              >
                <option value="">Select Nationality</option>
                {countries.map((country) => (
                  <option key={country} value={country}>
                    {country}
                  </option>
                ))}
              </select>
            </FormGroup>
            <FormGroup>
              <label htmlFor="age">
                Age *
              </label>
              <input
                id="age"
                type="number"
                name="age"
                value={formData.age}
                onChange={handleChange}
                placeholder={
                  formData.ageCategory === "Stillborn"
                    ? "Enter age (typically 0)"
                    : formData.ageCategory === "Infant"
                      ? "Enter age (0-1 years)"
                      : formData.ageCategory === "Child"
                        ? "Enter age (1-12 years)"
                        : formData.ageCategory === "Adult"
                          ? "Enter age (12+ years)"
                          : "Enter age"
                }
                min="0"
                disabled={formData.ageCategory === "Stillborn"}
                style={formData.ageCategory === "Stillborn" ? { backgroundColor: "#f3f4f6", opacity: 0.6 } : {}}
                required={formData.ageCategory !== "Stillborn"}
                aria-required={formData.ageCategory !== "Stillborn"}
              />
              {formData.ageCategory && (
                <HelperText>
                  <MdInfoOutline size={14} style={{ marginRight: "4px" }} />
                  {formData.ageCategory === "Stillborn" &&
                    "Age field is disabled for Stillborn cases"}
                  {formData.ageCategory === "Infant" &&
                    "Age is automatically set to 1 year"}
                  {formData.ageCategory === "Child" &&
                    "Age must be between 1 and 12 years"}
                  {formData.ageCategory === "Adult" &&
                    "Age must be above 12 years"}
                </HelperText>
              )}
            </FormGroup>
            <FormGroup>
              <label htmlFor="dateOfDeath">Date of Death *</label>
              <ModernDatePicker
                id="dateOfDeath"
                value={formData.dateOfDeath}
                onChange={handleChange}
                name="dateOfDeath"
                placeholder="Pick date of death"
                maxDate={new Date()}
                required
                aria-required="true"
              />
              <HelperText>
                <MdInfoOutline size={14} style={{ marginRight: "4px" }} />
                Future dates cannot be selected
              </HelperText>
            </FormGroup>
            <FormGroup>
              <label htmlFor="dateOfBurial">Date of Burial *</label>
              <ModernDatePicker
                id="dateOfBurial"
                value={formData.dateOfBurial}
                onChange={handleChange}
                name="dateOfBurial"
                placeholder="Pick date of burial"
                maxDate={null}
                required
                aria-required="true"
              />
            </FormGroup>
          </FormGrid>

          <SectionTitle>
            <span className="section-icon">
              <MdPerson />
            </span>
            Next of Kin Information
            <Tooltip
              content="Closest relative to contact in emergency (spouse, parent, sibling, or adult child)"
              position="right"
              multiline={true}
              width="400px"
            >
              <InfoIcon>
                <MdInfoOutline size={18} />
              </InfoIcon>
            </Tooltip>
          </SectionTitle>
          <FormGrid>
            <FormGroup>
              <label htmlFor="nextOfKinName">Name of Next of Kin *</label>
              <input
                id="nextOfKinName"
                name="nextOfKinName"
                value={formData.nextOfKinName}
                onChange={handleChange}
                placeholder="Enter next of kin name"
                required
                aria-required="true"
              />
            </FormGroup>
            <FormGroup>
              <label htmlFor="nextOfKinRelationship">Relationship with Deceased *</label>
              <select
                id="nextOfKinRelationship"
                name="nextOfKinRelationship"
                value={formData.nextOfKinRelationship}
                onChange={handleChange}
                required
                aria-required="true"
              >
                <option value="">Select Relationship</option>
                <option value="Spouse">Spouse</option>
                <option value="Child">Child</option>
                <option value="Parent">Parent</option>
                <option value="Sibling">Sibling</option>
                <option value="Relative">Relative</option>
                <option value="Friend">Friend</option>
                <option value="Other">Other</option>
              </select>
            </FormGroup>
            <FormGroup>
              <label htmlFor="nextOfKinContact">Next of Kin Contact *</label>
              <input
                id="nextOfKinContact"
                type="tel"
                name="nextOfKinContact"
                value={formData.nextOfKinContact}
                onChange={handleChange}
                placeholder="e.g., 0712345678"
                required
                aria-required="true"
              />
              {formData.nextOfKinContact && (
                <HelperText>
                  <MdInfoOutline size={14} style={{ marginRight: "4px" }} />
                  {validateMobileNumber(formData.nextOfKinContact) ? (
                    <span style={{ color: "#10b981" }}>✓ Valid mobile number</span>
                  ) : (
                    <span style={{ color: "#ef4444" }}>✗ Must be at least 10 digits</span>
                  )}
                </HelperText>
              )}
            </FormGroup>
            <FormGroup>
              <label htmlFor="nextOfKinIdPassport">Next of Kin ID / Passport No *</label>
              <input
                id="nextOfKinIdPassport"
                name="nextOfKinIdPassport"
                value={formData.nextOfKinIdPassport}
                onChange={handleChange}
                placeholder="Enter ID or Passport number"
                required
                aria-required="true"
              />
            </FormGroup>
          </FormGrid>

          <SectionTitle>
            <span className="section-icon">
              <MdAssignment />
            </span>
            Burial Permit Details (Government Issued)
          </SectionTitle>
          {(formData.ageCategory === "Stillborn" || formData.ageCategory === "Infant") && (
            <HelperText style={{ marginBottom: "16px", padding: "12px", backgroundColor: "#fef3c7", borderRadius: "6px", color: "#92400e" }}>
              <MdInfoOutline size={14} style={{ marginRight: "4px", flexShrink: 0 }} />
              Burial permit details are not required for Stillborn and Infant cases. These fields are disabled.
            </HelperText>
          )}
          <FormGrid>
            <FormGroup>
              <label htmlFor="burialPermitNumber">
                Burial Permit Number
                {formData.ageCategory !== "Stillborn" && formData.ageCategory !== "Infant" ? " *" : ""}
              </label>
              <input
                id="burialPermitNumber"
                name="burialPermitNumber"
                value={formData.burialPermitNumber}
                onChange={handleChange}
                placeholder="Enter permit number"
                disabled={formData.ageCategory === "Stillborn" || formData.ageCategory === "Infant"}
                style={formData.ageCategory === "Stillborn" || formData.ageCategory === "Infant" ? { backgroundColor: "#f3f4f6", opacity: 0.6 } : {}}
                required={formData.ageCategory !== "Stillborn" && formData.ageCategory !== "Infant"}
                aria-required={formData.ageCategory !== "Stillborn" && formData.ageCategory !== "Infant"}
              />
            </FormGroup>
            <FormGroup>
              <label htmlFor="burialPermitDate">
                Date of Burial Permit
                {formData.ageCategory !== "Stillborn" && formData.ageCategory !== "Infant" ? " *" : ""}
              </label>
              <ModernDatePicker
                id="burialPermitDate"
                value={formData.burialPermitDate}
                onChange={handleChange}
                name="burialPermitDate"
                placeholder="Pick permit date"
                disabled={formData.ageCategory === "Stillborn" || formData.ageCategory === "Infant"}
                required={formData.ageCategory !== "Stillborn" && formData.ageCategory !== "Infant"}
                aria-required={formData.ageCategory !== "Stillborn" && formData.ageCategory !== "Infant"}
              />
            </FormGroup>
            <FormGroup>
              <label htmlFor="burialPermitIssuedBy">
                Permit Issued By
                {formData.ageCategory !== "Stillborn" && formData.ageCategory !== "Infant" ? " *" : ""}
              </label>
              <input
                id="burialPermitIssuedBy"
                name="burialPermitIssuedBy"
                value={formData.burialPermitIssuedBy}
                onChange={handleChange}
                placeholder="Enter issuer name/authority"
                disabled={formData.ageCategory === "Stillborn" || formData.ageCategory === "Infant"}
                style={formData.ageCategory === "Stillborn" || formData.ageCategory === "Infant" ? { backgroundColor: "#f3f4f6", opacity: 0.6 } : {}}
                required={formData.ageCategory !== "Stillborn" && formData.ageCategory !== "Infant"}
                aria-required={formData.ageCategory !== "Stillborn" && formData.ageCategory !== "Infant"}
              />
            </FormGroup>
            <FormGroup>
              <label htmlFor="burialPermitIssuedByContact">
                Issuer Contact Address
                {formData.ageCategory !== "Stillborn" && formData.ageCategory !== "Infant" ? " *" : ""}
              </label>
              <input
                id="burialPermitIssuedByContact"
                name="burialPermitIssuedByContact"
                value={formData.burialPermitIssuedByContact}
                onChange={handleChange}
                placeholder="Enter issuer contact details"
                disabled={formData.ageCategory === "Stillborn" || formData.ageCategory === "Infant"}
                style={formData.ageCategory === "Stillborn" || formData.ageCategory === "Infant" ? { backgroundColor: "#f3f4f6", opacity: 0.6 } : {}}
                required={formData.ageCategory !== "Stillborn" && formData.ageCategory !== "Infant"}
                aria-required={formData.ageCategory !== "Stillborn" && formData.ageCategory !== "Infant"}
              />
            </FormGroup>
            <FormGroup>
              <label htmlFor="burialPermitIssuedTo">
                Permit Issued To
                {formData.ageCategory !== "Stillborn" && formData.ageCategory !== "Infant" ? " *" : ""}
              </label>
              <input
                id="burialPermitIssuedTo"
                name="burialPermitIssuedTo"
                value={formData.burialPermitIssuedTo}
                onChange={handleChange}
                placeholder="Enter recipient name"
                disabled={formData.ageCategory === "Stillborn" || formData.ageCategory === "Infant"}
                style={formData.ageCategory === "Stillborn" || formData.ageCategory === "Infant" ? { backgroundColor: "#f3f4f6", opacity: 0.6 } : {}}
                required={formData.ageCategory !== "Stillborn" && formData.ageCategory !== "Infant"}
                aria-required={formData.ageCategory !== "Stillborn" && formData.ageCategory !== "Infant"}
              />
            </FormGroup>
            <FormGroup>
              <label htmlFor="burialPermitIssuedToContact">
                Recipient Contact Number
                {formData.ageCategory !== "Stillborn" && formData.ageCategory !== "Infant" ? " *" : ""}
              </label>
              <input
                id="burialPermitIssuedToContact"
                type="tel"
                name="burialPermitIssuedToContact"
                value={formData.burialPermitIssuedToContact}
                onChange={handleChange}
                placeholder="Enter recipient contact"
                disabled={formData.ageCategory === "Stillborn" || formData.ageCategory === "Infant"}
                style={formData.ageCategory === "Stillborn" || formData.ageCategory === "Infant" ? { backgroundColor: "#f3f4f6", opacity: 0.6 } : {}}
                required={formData.ageCategory !== "Stillborn" && formData.ageCategory !== "Infant"}
                aria-required={formData.ageCategory !== "Stillborn" && formData.ageCategory !== "Infant"}
              />
              {formData.burialPermitIssuedToContact && formData.ageCategory !== "Stillborn" && formData.ageCategory !== "Infant" && (
                <HelperText>
                  <MdInfoOutline size={14} style={{ marginRight: "4px" }} />
                  {validateMobileNumber(formData.burialPermitIssuedToContact) ? (
                    <span style={{ color: "#10b981" }}>✓ Valid mobile number</span>
                  ) : (
                    <span style={{ color: "#ef4444" }}>✗ Must be at least 10 digits</span>
                  )}
                </HelperText>
              )}
            </FormGroup>
          </FormGrid>

          <SectionTitle>
            <span className="section-icon">
              <MdAttachFile />
            </span>
            Burial Location & Services
          </SectionTitle>
          <FormGrid>
            <FormGroup>
              <label htmlFor="burialLocation">Location of Burial *</label>
              <div style={{ display: "flex", gap: "8px", flexDirection: "column" }}>
                {!showNewLocationInput ? (
                  <div style={{ display: "flex", gap: "8px" }}>
                    <select
                      id="burialLocation"
                      name="burialLocation"
                      value={formData.burialLocation}
                      onChange={handleChange}
                      required
                      style={{ flex: 1 }}
                      aria-required="true"
                    >
                      <option value="">Select Location</option>
                      {locationOptions.map((loc) => (
                        <option key={loc} value={loc}>
                          {loc}
                        </option>
                      ))}
                    </select>
                    {user?.role === "admin" && (
                      <div style={{ display: "flex", gap: "8px" }}>
                        <Button
                          type="button"
                          $variant="secondary"
                          onClick={() => setShowNewLocationInput(true)}
                          title="Add New Location"
                          style={{ padding: "0 12px", minHeight: "44px" }}
                        >
                          <MdAdd size={20} />
                        </Button>
                        <Button
                          type="button"
                          $variant="secondary"
                          onClick={() => setShowManageModal(true)}
                          title="Manage Locations"
                          style={{ padding: "0 12px", minHeight: "44px" }}
                        >
                          <MdList size={20} />
                        </Button>
                      </div>
                    )}
                  </div>
                ) : (
                  <div style={{ display: "flex", gap: "12px", flexDirection: "column", background: theme.colors.gray50, padding: "16px", borderRadius: theme.borderRadius.md, border: `1px solid ${theme.colors.gray200}` }}>
                    <div style={{ display: "flex", gap: "8px" }}>
                      <input
                        type="text"
                        value={newLocationName}
                        onChange={(e) => setNewLocationName(e.target.value)}
                        placeholder="Enter new location name"
                        style={{ flex: 1 }}
                        autoFocus
                      />
                    </div>
                    <div style={{ display: "flex", gap: "12px" }}>
                      <div style={{ flex: 1 }}>
                        <label style={{ fontSize: "12px", color: theme.colors.gray600, display: "block", marginBottom: "4px" }}>Daytime Price</label>
                        <input
                          type="number"
                          value={newLocationDaytimePrice}
                          onChange={(e) => setNewLocationDaytimePrice(parseInt(e.target.value) || 0)}
                          placeholder="Daytime Price"
                        />
                      </div>
                      <div style={{ flex: 1 }}>
                        <label style={{ fontSize: "12px", color: theme.colors.gray600, display: "block", marginBottom: "4px" }}>Nighttime Price</label>
                        <input
                          type="number"
                          value={newLocationNighttimePrice}
                          onChange={(e) => setNewLocationNighttimePrice(parseInt(e.target.value) || 0)}
                          placeholder="Nighttime Price"
                        />
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: "8px", justifyContent: "flex-end" }}>
                      <Button
                        type="button"
                        $variant="secondary"
                        onClick={() => setShowNewLocationInput(false)}
                      >
                        Cancel
                      </Button>
                      <Button
                        type="button"
                        $variant="primary"
                        onClick={handleAddNewLocation}
                        disabled={!newLocationName.trim()}
                      >
                        Save Location
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </FormGroup>
            <FormGroup>
              <label htmlFor="burialTime">Time of Burial *</label>
              <select
                id="burialTime"
                name="burialTime"
                value={formData.burialTime}
                onChange={handleChange}
                required
                aria-required="true"
              >
                <option value="">Select Time</option>
                <option value="Daytime">Daytime</option>
                <option value="Nighttime">Nighttime</option>
              </select>
            </FormGroup>
            <FormGroup>
              <label htmlFor="primaryService">Primary Service</label>
              <input
                id="primaryService"
                name="primaryService"
                value={formData.primaryService}
                onChange={handleChange}
                placeholder="Burial"
                readOnly
              />
            </FormGroup>
            <FormGroup>
              <label htmlFor="amountPayableBurial">Amount Payable for Burial</label>
              <input
                id="amountPayableBurial"
                type="number"
                name="amountPayableBurial"
                value={formData.amountPayableBurial}
                onChange={handleChange}
                placeholder="Auto-calculated"
                min="0"
                readOnly
                style={{ backgroundColor: "#f3f4f6", color: theme.colors.textPrimary, fontWeight: 600, width: "100%" }}
              />
              <HelperText style={{ marginTop: "8px", alignItems: "flex-start" }}>
                <MdInfoOutline size={16} style={{ marginRight: "6px", flexShrink: 0, marginTop: "2px" }} />
                <span>Automatically calculated standard fee based on location and time.</span>
              </HelperText>
            </FormGroup>
            <FormGroup>
              <label htmlFor="paymentMode">Payment Mode</label>
              {user?.role === "admin" ? (
                <select id="paymentMode" name="paymentMode" value={formData.paymentMode} onChange={handleChange}>
                  <option value="self">Applicant pays</option>
                  <option value="sponsored">Covered by Jamia / Pumwani Mosque (paid later)</option>
                  <option value="waived">Free burial (waived by management)</option>
                </select>
              ) : (
                <input
                  id="paymentMode"
                  readOnly
                  value={formData.paymentMode === "sponsored" ? "Covered by mosque (paid later)" : formData.paymentMode === "waived" ? "Free burial (waived)" : "Applicant pays"}
                />
              )}
              <HelperText style={{ marginTop: "8px", alignItems: "flex-start" }}>
                <MdInfoOutline size={16} style={{ marginRight: "6px", flexShrink: 0, marginTop: "2px" }} />
                <span>
                  {formData.paymentMode === "self"
                    ? "Sponsored and free burials can only be set by an admin."
                    : "No payment is required from the applicant. This record can proceed regardless of payment status."}
                </span>
              </HelperText>
            </FormGroup>
            {formData.paymentMode === "sponsored" && (
              <FormGroup>
                <label htmlFor="sponsor">Covered By *</label>
                <select id="sponsor" name="sponsor" value={formData.sponsor} onChange={handleChange} disabled={user?.role !== "admin"}>
                  <option value="">Select mosque</option>
                  <option value="Jamia Mosque">Jamia Mosque</option>
                  <option value="Pumwani Mosque">Pumwani Mosque</option>
                </select>
              </FormGroup>
            )}
            {formData.paymentMode === "waived" && (
              <FormGroup>
                <label htmlFor="waiverReason">Reason for Waiver *</label>
                <input
                  id="waiverReason"
                  name="waiverReason"
                  value={formData.waiverReason}
                  onChange={handleChange}
                  placeholder="Who approved and why"
                  readOnly={user?.role !== "admin"}
                />
              </FormGroup>
            )}
            {formData.paymentMode === "self" && paymentLocked && (
              <FormGroup style={{ gridColumn: "1 / -1" }}>
                <HelperText style={{ alignItems: "flex-start", color: "#b45309" }}>
                  <MdInfoOutline size={16} style={{ marginRight: "6px", flexShrink: 0, marginTop: "2px" }} />
                  <span>
                    <strong>Payment is locked.</strong> Complete these required details first: {detailsMissing.join(", ")}.
                  </span>
                </HelperText>
              </FormGroup>
            )}
            {formData.paymentMode === "self" && (
            <fieldset disabled={paymentLocked} style={{ display: "contents", border: 0, padding: 0, margin: 0, minWidth: 0 }}>
            <FormGroup>
              <label htmlFor="amountToPayNow">
                Actual Amount Paid *
                <Tooltip
                  content="Enter the actual amount being paid today. This defaults to the standard fee but can be lowered for committee-approved concessions or installments."
                  position="right"
                  multiline={true}
                  width="400px"
                >
                  <InfoIcon>
                    <MdInfoOutline size={18} />
                  </InfoIcon>
                </Tooltip>
              </label>
              <input
                id="amountToPayNow"
                type="number"
                name="amountToPayNow"
                value={formData.amountToPayNow}
                onChange={handleChange}
                placeholder="Enter actual amount paid"
                required
                aria-required="true"
              />
              <HelperText style={{ marginTop: "8px", alignItems: "flex-start" }}>
                <MdInfoOutline size={16} style={{ marginRight: "6px", flexShrink: 0, marginTop: "2px" }} />
                <span><strong>Please enter this exact amount manually</strong> upon redirection to Pesawise.</span>
              </HelperText>
            </FormGroup>

            <FormGroup>
              <div style={{ display: "flex", height: "100%", alignItems: "stretch", backgroundColor: "var(--bg-card)", padding: "16px", borderRadius: "8px", border: "1px solid var(--border-color, #e5e7eb)", boxSizing: "border-box" }}>
                <div style={{ display: "flex", flexDirection: "column", gap: "8px", flex: 1, paddingRight: "16px", justifyContent: "flex-start", alignItems: "center" }}>
                  <span style={{ fontSize: "14px", fontWeight: "600", color: "var(--text-primary)" }}>Pay via Link</span>
                  <div style={{ height: "80px", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <Button
                      as="a"
                      href="https://payments.pesawise.com/link/lmaiundtro"
                      onClick={(e) => paymentLocked && e.preventDefault()}
                      aria-disabled={paymentLocked}
                      target="_blank"
                      rel="noopener noreferrer"
                      $variant="primary"
                      style={{
                        opacity: paymentLocked ? 0.5 : 1,
                        pointerEvents: paymentLocked ? "none" : "auto",
                        padding: "8px 16px",
                        textDecoration: "none",
                        whiteSpace: "nowrap",
                        minHeight: "44px",
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        width: "max-content"
                      }}
                    >
                      PAY HERE
                    </Button>
                  </div>
                </div>

                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "8px", flex: 1, borderLeft: "2px dashed var(--border-color, #d1d5db)", paddingLeft: "16px" }}>
                  <span style={{ fontSize: "14px", fontWeight: "600", color: "var(--text-primary)" }}>Or Scan to Pay</span>
                  <div
                    onClick={() => !paymentLocked && setShowQRPreview(true)}
                    style={{
                      opacity: paymentLocked ? 0.5 : 1,
                      width: "80px",
                      height: "80px",
                      borderRadius: "12px",
                      boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      backgroundColor: "#f9fafb", // dim background
                      border: "1px dashed #e5e7eb",
                      color: "#6366f1", // PAY HERE button color in staff frontend
                    }}
                  >
                    <MdQrCode2 size={48} />
                  </div>
                  <span style={{ fontSize: "11px", color: "var(--text-secondary, #6b7280)", marginTop: "2px" }}>
                    Click to view QR Code
                  </span>
                </div>
              </div>
            </FormGroup>
            </fieldset>
            )}
            {/* 
            <FormGroup>
              <label>Secondary Service</label>
              <select
                name="secondaryService"
                value={formData.secondaryService}
                onChange={handleChange}
              >
                <option value="None">None</option>
                <option value="Head stone">Head stone</option>
                <option value="Permanent grave">Permanent grave</option>
                <option value="Grave construction">Grave construction</option>
                <option value="Headstone building">Headstone building</option>
                <option value="Maintenance">Maintenance</option>
              </select>
            </FormGroup>
            <FormGroup>
              <label>Amount Payable for Secondary Service</label>
              <input
                type="number"
                name="amountPayableSecondary"
                value={formData.amountPayableSecondary}
                onChange={handleChange}
                placeholder="Enter amount"
                min="0"
              />
            </FormGroup>
            <FormGroup>
              <label>Other Services</label>
              <select
                name="tertiaryService"
                value={formData.tertiaryService}
                onChange={handleChange}
              >
                <option value="None">None</option>
                <option value="Burial Record application">
                  Burial Record application
                </option>
                <option value="Donation">Donation</option>
                <option value="Others">Others</option>
              </select>
            </FormGroup>
            <FormGroup>
              <label>Amount Payable for Other Services</label>
              <input
                type="number"
                name="amountPayableTertiary"
                value={formData.amountPayableTertiary}
                onChange={handleChange}
                placeholder="Enter amount"
                min="0"
              />
            </FormGroup>
            */}
          </FormGrid>

          <SectionTitle>
            <span className="section-icon">
              <MdAttachFile />
            </span>
            Payment Information
          </SectionTitle>
          <FormGrid>
            {formData.paymentMode === "self" && (
            <FormGroup>
              <label htmlFor="mpesaRefNo">
                Mpesa Ref No.
                <Tooltip
                  content="M-Pesa is a mobile money service used mainly in Kenya and Tanzania that allows people to send, receive, and pay using their phones without a bank account. Must be exactly 10 alphanumeric characters."
                  position="right"
                  multiline={true}
                  width="450px"
                >
                  <InfoIcon>
                    <MdInfoOutline size={18} />
                  </InfoIcon>
                </Tooltip>
              </label>
              <input
                id="mpesaRefNo"
                name="mpesaRefNo"
                value={formData.mpesaRefNo}
                onChange={handleChange}
                placeholder="Enter M-Pesa reference number (10 characters)"
                maxLength="10"
                disabled={paymentLocked}
              />
              {formData.mpesaRefNo && (
                <HelperText>
                  <MdInfoOutline size={14} style={{ marginRight: "4px" }} />
                  {validateMpesaRefNo(formData.mpesaRefNo) ? (
                    <span style={{ color: "#10b981" }}>✓ Valid M-Pesa reference</span>
                  ) : (
                    <span style={{ color: "#ef4444" }}>✗ Must be exactly 10 alphanumeric characters</span>
                  )}
                </HelperText>
              )}
            </FormGroup>
            )}
            <FormGroup>
              <label htmlFor="receiptNo">Receipt No. *</label>
              <div
                style={{ display: "flex", gap: "8px", alignItems: "center" }}
              >
                <input
                  id="receiptNo"
                  name="receiptNo"
                  value={formData.receiptNo}
                  readOnly
                  placeholder="Auto-generated"
                  required
                  aria-required="true"
                  style={{
                    fontWeight: 600,
                    fontSize: "16px",
                    color: "#667eea",
                    flex: 1,
                  }}
                />
                <Button
                  type="button"
                  onClick={generateReceiptNumber}
                  style={{
                    padding: "10px 16px",
                    display: "flex",
                    alignItems: "center",
                    gap: "6px",
                    whiteSpace: "nowrap",
                  }}
                  title="Regenerate receipt number"
                >
                  <MdRefresh size={18} />
                  Refresh
                </Button>
              </div>
            </FormGroup>

          </FormGrid>

          <SectionTitle>
            <span className="section-icon">
              <MdAttachFile />
            </span>
            Attachments
          </SectionTitle>

          {formData.ageCategory === "Stillborn" ||
            formData.ageCategory === "Infant" ? (
            <AttachmentNote>
              <div className="icon">
                <MdWarning size={20} />
              </div>
              <div className="content">
                <h4>Required Documents *</h4>
                <p>
                  {formData.ageCategory === "Stillborn"
                    ? "Please upload the Medical Certificate of Stillbirth."
                    : "Please upload the Birth Certificate."}
                </p>
              </div>
            </AttachmentNote>
          ) : (
            <AttachmentNote>
              <div className="icon">
                <MdWarning size={20} />
              </div>
              <div className="content">
                <h4>Required Documents *</h4>
                <p>Please upload the following mandatory documents:</p>
                <ul>
                  <li>Burial Record Copy</li>
                  <li>ID Proof of Deceased Person</li>
                </ul>
              </div>
            </AttachmentNote>
          )}

          {/* Display existing attachments when editing */}
          {editId && existingAttachments.length > 0 && (
            <ExistingAttachmentsSection>
              <h4>
                <MdAttachFile size={18} />
                Existing Attachments ({existingAttachments.length})
              </h4>
              <AttachmentsList>
                {existingAttachments.map((attachment, index) => {
                  const uploadedDate = attachment.uploadedAt
                    ? new Date(attachment.uploadedAt).toLocaleDateString()
                    : "Unknown date";
                  const fileExtension = attachment.filename
                    .split(".")
                    .pop()
                    .toUpperCase();

                  // Determine file icon based on extension
                  let fileIcon = "📄";
                  if (fileExtension === "PDF") fileIcon = "📕";
                  else if (["JPG", "JPEG", "PNG"].includes(fileExtension))
                    fileIcon = "🖼️";

                  return (
                    <AttachmentItem
                      key={index}
                      href={attachment.path}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={`Download ${attachment.filename}`}
                    >
                      <div className="file-icon">{fileIcon}</div>
                      <div className="file-info">
                        <p className="file-name">{attachment.filename}</p>
                        <p className="file-date">Uploaded: {uploadedDate}</p>
                      </div>
                      <div className="download-icon">⬇️</div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          handleRemoveExistingAttachment(index);
                        }}
                        style={{
                          background: "none",
                          border: "none",
                          color: "#ef4444",
                          cursor: "pointer",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          padding: "4px",
                          marginLeft: "8px",
                          zIndex: 2
                        }}
                        title="Remove existing attachment"
                      >
                        <MdCancel size={24} />
                      </button>
                    </AttachmentItem>
                  );
                })}
              </AttachmentsList>
            </ExistingAttachmentsSection>
          )}

          <FormGroup>
            <FileUploadArea
              onClick={() => document.getElementById("fileInput").click()}
            >
              <div className="icon">
                <MdFolder size={48} />
              </div>
              <p>
                <strong>Click to upload</strong> or drag and drop
              </p>
              <p>PDF, JPG, PNG (Max 10MB)</p>
              <input
                id="fileInput"
                type="file"
                multiple
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={handleFileChange}
              />
            </FileUploadArea>
            {files.length > 0 && (
              <ExistingAttachmentsSection style={{ marginTop: "16px", background: "transparent", border: "1px dashed var(--border-color, #cbd5e1)" }}>
                <h4 style={{ margin: "0 0 16px 0", fontSize: "14px", fontWeight: "600", color: "var(--text-primary)", display: "flex", alignItems: "center", gap: "8px" }}>
                  <MdAttachFile size={18} /> Selected Files - Ready to Upload ({files.length})
                </h4>
                <AttachmentsList>
                  {files.map((file, index) => {
                    const fileExtension = file.name.split(".").pop().toUpperCase();
                    let fileIcon = "📄";
                    if (fileExtension === "PDF") fileIcon = "📕";
                    else if (["JPG", "JPEG", "PNG"].includes(fileExtension)) fileIcon = "🖼️";

                    // Create an object URL for preview
                    const fileUrl = URL.createObjectURL(file);

                    return (
                      <AttachmentItem
                        key={index}
                        href={fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => {
                          // Allow the click to go through to open the link, but manage the URL cleanup later if needed
                        }}
                        style={{ cursor: "pointer" }}
                        title={`Preview ${file.name}`}
                      >
                        <div className="file-icon">{fileIcon}</div>
                        <div className="file-info">
                          <p className="file-name" title={file.name}>{file.name}</p>
                          <p className="file-date">{(file.size / 1024 / 1024).toFixed(2)} MB • Ready</p>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.preventDefault(); // Prevent opening the link when clicking remove
                            e.stopPropagation();
                            handleRemoveFile(index);
                            URL.revokeObjectURL(fileUrl); // Clean up memory
                          }}
                          style={{ background: "none", border: "none", color: "#ef4444", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", padding: "4px" }}
                          title="Remove file"
                        >
                          <MdCancel size={24} />
                        </button>
                      </AttachmentItem>
                    );
                  })}
                </AttachmentsList>
              </ExistingAttachmentsSection>
            )}
          </FormGroup>

          <SectionTitle>
            <span className="section-icon">
              <MdCheckCircle />
            </span>
            Status
          </SectionTitle>
          <FormGroup>
            <RadioGroup>
              <label htmlFor="statusPending">
                <input
                  id="statusPending"
                  type="radio"
                  name="status"
                  value="Verification Pending"
                  checked={formData.status === "Verification Pending"}
                  onChange={handleChange}
                />
                <MdSchedule size={18} /> Verification Pending
              </label>
              <label htmlFor="statusVerified">
                <input
                  id="statusVerified"
                  type="radio"
                  name="status"
                  value="Verified"
                  checked={formData.status === "Verified"}
                  onChange={handleChange}
                />
                <MdVerified size={18} /> Verified
              </label>
              <label htmlFor="statusRejected">
                <input
                  id="statusRejected"
                  type="radio"
                  name="status"
                  value="Rejected"
                  checked={formData.status === "Rejected"}
                  onChange={handleChange}
                />
                <MdCancel size={18} /> Rejected
              </label>
              <label htmlFor="statusVoid">
                <input
                  id="statusVoid"
                  type="radio"
                  name="status"
                  value="Void"
                  checked={formData.status === "Void"}
                  onChange={handleChange}
                />
                <MdDelete size={18} /> Void
              </label>
            </RadioGroup>
          </FormGroup>

          {formData.status === "Void" && (
            <FormGroup>
              <label htmlFor="voidReason">Reason for Voiding *</label>
              <input
                id="voidReason"
                name="voidReason"
                value={formData.voidReason || ""}
                onChange={handleChange}
                placeholder="e.g. Duplicate entry, wrong deceased details"
              />
            </FormGroup>
          )}

          {formData.status === "Rejected" && (
            <FormGroup>
              <label htmlFor="rejectionReason">Rejection Reason *</label>
              <textarea
                id="rejectionReason"
                name="rejectionReason"
                value={formData.rejectionReason}
                onChange={handleChange}
                placeholder="Enter the reason for rejection..."
                required
                aria-required="true"
                rows={4}
                style={{
                  width: "100%",
                  padding: "12px",
                  border: `2px solid ${theme.colors.gray200}`,
                  borderRadius: theme.borderRadius.md,
                  fontSize: "14px",
                  fontFamily: "inherit",
                  resize: "vertical",
                  minHeight: "100px",
                }}
              />
              <HelperText>
                <MdInfoOutline size={14} style={{ marginRight: "4px" }} />
                This field is required when status is set to Rejected
              </HelperText>
            </FormGroup>
          )}

          <TermsContainer>
            <input
              type="checkbox"
              id="termsAccepted"
              checked={termsAccepted}
              onChange={(e) => setTermsAccepted(e.target.checked)}
            />
            <label htmlFor="termsAccepted">
              <strong>Declaration:</strong> I hereby declare that the information provided in this burial record application is true and accurate to the best of my knowledge. I understand that providing false information may lead to legal action and the cancellation of this record. I agree to the <strong>Terms and Conditions</strong> of the <strong>Islamia School & Mosque Association</strong> Burial Legacy Application.
            </label>
          </TermsContainer>

          <SubmitSection>
            <Button
              $variant="primary"
              type="submit"
              disabled={loading || !isFormValid()}
              title={!isFormValid() ? (formData.status === "Verification Pending" ? "Please accept the declaration to enable saving" : "Please fill all mandatory fields and accept the declaration to enable saving") : ""}
            >
              {loading ? (
                <>
                  <InlineSpinner size="16px" thickness="2px" /> {editId ? "Updating..." : "Saving..."}
                </>
              ) : (
                <>
                  <MdSave size={18} /> {editId ? (isPublic ? "Update Public Record" : "Update Record") : "Save Record"}
                </>
              )}
            </Button>
            <Button $variant="secondary" type="button" onClick={handleReset}>
              <MdRefresh size={18} /> Reset Form
            </Button>

            {!editId && settings.autoSave && (
              <AutoSaveIndicator
                className={autoSaveStatus}
                $saving={autoSaveStatus === "saving"}
              >
                <MdSave size={16} />
                {autoSaveStatus === "saving" && "Saving draft..."}
                {autoSaveStatus === "saved" && "Draft saved"}
                {!autoSaveStatus && "Auto-save enabled"}
              </AutoSaveIndicator>
            )}
          </SubmitSection>
        </form>
      </Card>

      <Modal
        isOpen={showQRPreview}
        onClose={() => setShowQRPreview(false)}
        title="Scan to Pay"
        maxWidth="400px"
      >
        <div style={{ display: 'flex', justifyContent: 'center', padding: '16px' }}>
          <img
            src={paymentQrUrl}
            alt="Payment QR Code"
            style={{
              width: '100%',
              height: 'auto',
              borderRadius: '12px',
              border: '1px solid #e5e7eb'
            }}
          />
        </div>
      </Modal>

      {/* Location Management Modal */}
      {showManageModal && (
        <Modal
          isOpen={showManageModal}
          onClose={() => setShowManageModal(false)}
          title="Manage Burial Locations"
          icon={<MdList size={28} />}
        >
          <div style={{ maxHeight: "400px", overflowY: "auto" }}>
            <p style={{ fontSize: "14px", color: theme.colors.gray600, marginBottom: "16px" }}>
              Only custom locations can be deleted. System locations are fetched from the live database.
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              {locationData.map((loc) => (
                <div
                  key={loc._id || loc.id}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "8px",
                    padding: "16px",
                    background: theme.colors.gray50,
                    borderRadius: theme.borderRadius.md,
                    border: `1px solid ${theme.colors.gray200}`
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ fontWeight: 600, fontSize: "16px" }}>{loc.name}</span>
                    <div style={{ display: "flex", gap: "8px" }}>
                      {editingLocation?._id === loc._id ? (
                        <Button $variant="primary" $size="small" onClick={handleUpdateLocation}>Save</Button>
                      ) : (
                        <Button $variant="secondary" $size="small" onClick={() => setEditingLocation({ ...loc })}>Edit Prices</Button>
                      )}
                      <Button
                        $variant="danger"
                        $size="small"
                        onClick={() => handleDeleteLocation(loc._id || loc.id, loc.name)}
                        style={{ padding: "6px" }}
                      >
                        <MdDelete size={18} />
                      </Button>
                    </div>
                  </div>

                  {editingLocation?._id === loc._id ? (
                    <div style={{ display: "flex", gap: "12px" }}>
                      <div style={{ flex: 1 }}>
                        <label style={{ fontSize: "12px", color: theme.colors.gray600 }}>Daytime Price</label>
                        <input
                          type="number"
                          value={editingLocation.daytimePrice}
                          onChange={(e) => setEditingLocation({ ...editingLocation, daytimePrice: parseInt(e.target.value) || 0 })}
                        />
                      </div>
                      <div style={{ flex: 1 }}>
                        <label style={{ fontSize: "12px", color: theme.colors.gray600 }}>Nighttime Price</label>
                        <input
                          type="number"
                          value={editingLocation.nighttimePrice}
                          onChange={(e) => setEditingLocation({ ...editingLocation, nighttimePrice: parseInt(e.target.value) || 0 })}
                        />
                      </div>
                    </div>
                  ) : (
                    <div style={{ display: "flex", gap: "24px", fontSize: "14px", color: theme.colors.gray700 }}>
                      <span><strong>Daytime:</strong> KES {loc.daytimePrice?.toLocaleString()}</span>
                      <span><strong>Nighttime:</strong> KES {loc.nighttimePrice?.toLocaleString()}</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
          <div style={{ marginTop: "24px", display: "flex", justifyContent: "flex-end" }}>
            <Button $variant="secondary" onClick={() => setShowManageModal(false)}>
              Close
            </Button>
          </div>
        </Modal>
      )}
    </div>
  );
}

export default DataCapture;
