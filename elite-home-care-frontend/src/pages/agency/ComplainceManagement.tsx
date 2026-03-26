/* eslint-disable @typescript-eslint/no-explicit-any */
import Header from "../../components/layouts/Header";
import Sidebar from "../../components/layouts/Sidebar";
import Footer from "../../components/layouts/Footer";
import CustomButton from "../../components/common/CustomButton";
import Modal from "react-bootstrap/Modal";
import { useState, useRef, useEffect } from "react";
import Tab from "react-bootstrap/Tab";
import Tabs from "react-bootstrap/Tabs";
import ComplainceManagementBox from "../../components/common/ComplainceManagementBox";
import { ImagePath } from "../../theme/ImagePath";
import InputField from "../../components/common/InputField";
import Form from "react-bootstrap/Form";
import toast from "react-hot-toast";
import { ENDPOINTS, getApiUrl } from "../../config/api";
import { get, post } from "../../utils/apiUtils";
import { format } from "date-fns";

import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import useAuthStore from "../../stores/useAuthStore";

interface FileInfo {
  url: string;
  name: string;
  size: number;
}

const ComplainceManagement: React.FC = () => {
  const [modalFormShow, setFormModalShow] = useState(false);
  const [startDate, setStartDate] = useState<Date | null>(new Date());
  const [uploading, setUploading] = useState(false);
  const [frequency, setFrequency] = useState("");
  const [forms, setForms] = useState<any[]>([]); // Adjust type as needed
  const [formTitle, setFormTitle] = useState("");
  const [loading, setLoading] = useState(false);
  const [scheduleEnabled, setScheduleEnabled] = useState(false);
  const [fileInfo, setFileInfo] = useState<FileInfo | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [activeTab, setActiveTab] = useState<string>("caregiver");

  const getDocs = async () => {
    setLoading(true);
    const url = getApiUrl("/agency/upload-form?page=1&limit=1000000");
    const data = await get(url);
    setForms(data?.data?.data?.compliance_forms);
    setLoading(false);
  };

  useEffect(() => {
    getDocs();
  }, []);

  const user = useAuthStore((state) => state.user);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (file.type !== "application/pdf") {
      toast.error("Please select a PDF file");
      e.target.value = "";
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error("File is too large. Maximum size is 5MB.");
      e.target.value = "";
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const uploadRes = await post(getApiUrl(ENDPOINTS.FILE.UPLOAD), formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      if (!uploadRes.isSuccess) {
        throw new Error(uploadRes.error || "Upload failed");
      }

      const url = uploadRes.data?.image_url || uploadRes.data?.data?.image_url;
      if (!url) {
        throw new Error("No URL returned from upload");
      }

      const nameWithExt = file.name;
      const name = nameWithExt.replace(/\.[^/.]+$/, "");
      const size = +(file.size / (1024 * 1024)).toFixed(2); // MB

      setFileInfo({ url, name, size });
    } catch (err: unknown) {
      console.error("Upload error:", err);
      e.target.value = "";
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async () => {
    if (!fileInfo) {
      toast.error("Please upload a PDF file first");
      return;
    }

    if (!frequency) {
      toast.error("Please enter frequency");
      return;
    }

    // Validate that frequency is a number
    if (isNaN(Number(frequency))) {
      toast.error("Frequency must be a number");
      return;
    }

    if (!formTitle.trim()) {
      toast.error("Please enter a form title");
      return;
    }

    try {
      // Format date to YYYY-MM-DD format if schedule is enabled
      const formattedDate = startDate ? format(startDate, "yyyy-MM-dd") : null;

      // Prepare payload according to the required format
      const payload = {
        title: formTitle,
        file_url: fileInfo.url,
        upload_for: activeTab, // 'caregiver' or 'patients'
        frequency: frequency,
        is_scheduled: scheduleEnabled,
        schedule_date: scheduleEnabled && formattedDate ? formattedDate : null,
      };

      // Send the API request to the compliance form endpoint
      const response = await post(getApiUrl("/agency/upload-form"), payload);

      if (response.isSuccess) {
        setFormModalShow(false);
        resetForm();
        getDocs(); // Refresh the list of forms
      }
    } catch (error: unknown) {
      console.error("Error saving form:", error);
      const errorMsg =
        error instanceof Error
          ? error.message
          : "An error occurred while saving the form";
      toast.error(errorMsg);
    }
  };

  // Function to reset form state
  const resetForm = () => {
    setFileInfo(null);
    setFormTitle("");
    setFrequency("");
    setScheduleEnabled(false);
    setStartDate(new Date());
    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Handle modal close event with reset
  const handleModalClose = () => {
    setFormModalShow(false);
    resetForm();
  };

  const renderBoxList = () => {
    if (loading) {
      return (
        <div style={{ textAlign: "center", padding: "20px" }}>Loading...</div>
      ); // Show loading state
    }
    return forms?.map((form, index) => {
      console.log(form);
      if (form.upload_for !== activeTab) return null; // Filter by active tab
      return (
        <div className="col-lg-4 col-md-6" key={index}>
          <ComplainceManagementBox
            role={user?.role}
            title={form.title}
            validity={form.frequency}
            submittedUsers={form.filled_users}
            showAvatarStack={form.filled_users.length > 0}
            showManageButton={form.filled_users.length > 0}
            formId={form.id}
            manageButtonLabel="View All"
            onEdit={() => console.log(`Edit clicked on box ${index + 1}`)}
            onDelete={() => console.log(`Delete clicked on box ${index + 1}`)}
            onManageButtonClick={() =>
              console.log(`Manage clicked on box ${index + 1}`)
            }
            onSuccess={getDocs}
            forUser={activeTab}
          />
        </div>
      );
    });
  };

  return (
    <div className="wrapper">
      <Sidebar />
      <div className="main">
        <Header />
        <main className="content">
          <div className="container-fluid">
            <div className="dashboard-title">
              <h1 className="h3">Compliance Management</h1>
            </div>
            <div className="com-management-tab ss-tab-style">
              {user?.role?.toLocaleLowerCase() === "agency" ? (
                <div className="ss-btn-abslt-right">
                  <CustomButton
                    lable="Add Form"
                    onClick={() => setFormModalShow(true)}
                  />
                </div>
              ) : null}
              <Tabs
                defaultActiveKey="caregiver"
                id="uncontrolled-tab-example"
                variant="pills"
                onSelect={(key) => setActiveTab(key || "caregiver")}
              >
                <Tab eventKey="caregiver" title="Caregiver">
                  <div className="row ss-cm-box-row">{renderBoxList()}</div>
                </Tab>
                <Tab eventKey="client" title="Clients">
                  <div className="row ss-cm-box-row">{renderBoxList()}</div>
                </Tab>
              </Tabs>
            </div>

            <Modal
              show={modalFormShow}
              onHide={handleModalClose}
              aria-labelledby="contained-modal-title-vcenter"
              centered
            >
              <Modal.Header closeButton>
                <h3>Upload new form</h3>
              </Modal.Header>
              <Modal.Body>
                <div className="modal-form-wrap">
                  <div className="form-group position-relative">
                    <label>Upload PDF File</label>
                    <div className="ss-upload-wrapper">
                      <input
                        type="file"
                        accept="application/pdf"
                        onChange={handleFileChange}
                        disabled={uploading}
                        ref={fileInputRef}
                      />
                      {fileInfo ? (
                        <div className="file-info">
                          <p>
                            <strong>File:</strong> {fileInfo.name}.pdf
                          </p>
                          <p>
                            <strong>Size:</strong> {fileInfo.size} MB
                          </p>
                        </div>
                      ) : (
                        <>
                          <img src={ImagePath.imageUpload} alt="videoUpload" />
                          <p>
                            {uploading
                              ? "Uploading..."
                              : "Click or drop a pdf here"}
                          </p>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="form-group position-relative">
                    <label>Form Title</label>
                    <InputField
                      type="text"
                      placeholder="Enter form title"
                      id="formTitle"
                      name="formTitle"
                      value={formTitle}
                      onChange={(e) => setFormTitle(e.target.value)}
                      className="form-control no-icon"
                    />
                  </div>
                  <InputField
                    type="text"
                    placeholder="Enter frequency in days"
                    id="frequency"
                    name="frequency"
                    label="Frequency Set (Days)"
                    value={frequency}
                    onChange={(e) => setFrequency(e.target.value)}
                    className="form-control no-icon"
                  />
                  <div className="form-group position-relative ss-toggle-btn mb-0 mahalo">
                    <Form.Check
                      type="switch"
                      id="schedule-switch"
                      label="Schedule Date:"
                      checked={scheduleEnabled}
                      onChange={(e) => setScheduleEnabled(e.target.checked)}
                    />
                  </div>
                  <div className="form-group position-relative">
                    <label>Schedule Date</label> <br />
                    <DatePicker
                      selected={startDate}
                      wrapperClassName="ss-date-picker"
                      onChange={(date: Date | null) => setStartDate(date)}
                      disabled={!scheduleEnabled}
                      className="lesspad"
                    />
                  </div>
                  <CustomButton
                    lable={uploading ? "Processing..." : "Upload"}
                    className="ss-btn-full"
                    onClick={handleSubmit}
                    disabled={uploading || !fileInfo}
                  />
                </div>
              </Modal.Body>
            </Modal>
          </div>
        </main>
        <Footer />
      </div>
    </div>
  );
};

export default ComplainceManagement;
