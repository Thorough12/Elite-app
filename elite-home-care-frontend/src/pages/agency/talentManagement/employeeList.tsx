/* eslint-disable @typescript-eslint/no-explicit-any */
import Header from "../../../components/layouts/Header";
import Sidebar from "../../../components/layouts/Sidebar";
import Footer from "../../../components/layouts/Footer";
import TableSkeleton from "../../../components/common/Tables/TableSkeleton";
import TableError from "../../../components/common/Tables/TableError";
import CustomButton from "../../../components/common/CustomButton";
import { getApiUrl, ENDPOINTS } from "../../../config/api";
import { post } from "../../../utils/apiUtils";
import { taskSchema } from "../../../validations/task";
import { useFormik } from "formik";
import AddWorkModal from "../../../components/common/AddWorkModal";
import EditWorkModal from "../../../components/common/employeeList/EditWorkModal";

const defaultAvatar = "/assets/images/user_.png";

const employeeColumns = [
  {
    key: "employee_name",
    header: "Employee Name",
    render: (value: unknown, row: any) => (
      <span className="td-name-wrap">
        <img
          src={row.profile_picture_url || defaultAvatar}
          alt="avatar"
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            if (target.src !== window.location.origin + defaultAvatar) {
              target.src = defaultAvatar;
            }
          }}
        />
        {String(value)}
      </span>
    ),
  },
  { key: "role", header: "Role" },
  { key: "contact", header: "Contact No." },
  { key: "email", header: "Email Address" },
  { key: "task_name", header: "Task Name" },
  { key: "status", header: "Status" },
  { key: "description", header: "Job Description" },
  { key: "note", header: "Notes" },
];

interface Employee {
  id: string;
  name: string;
  role: string;
  rating: number;
  phone: string;
  email: string;
  address: string;
  employeeId: string;
  avatarUrl: string;
  [key: string]: unknown;
}

import { useEmployeeTasks } from "../../../hooks/useEmployeeTasks";
import { useEmployees } from "../../../hooks/useEmployees";
import { useState } from "react";
import Pagination from "../../../components/common/Tables/Pagination";
import Table from "../../../components/common/Tables/Table";
import RenderActions from "../../../components/common/employeeList/RenderActions";

const TalentEmployeeList: React.FC = () => {
  const [showModal, setShowModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editData, setEditData] = useState<any>(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const handleClose = () => setShowModal(false);
  const handleEditClose = () => {
    setShowEditModal(false);
    setEditData(null);
  };
  const { tasks, pagination, isLoading, isError, mutate } = useEmployeeTasks({
    page,
    pageSize,
  });
  const { data: allEmployee } = useEmployees();

  // Handle row edit button click
  const handleEdit = (row: any) => {
    setEditData(row);
    setShowEditModal(true);
  };

  // Formik for Add Work modal
  const formik = useFormik({
    initialValues: {
      title: "",
      description: "",
      assigned_to: "",
      due_date: "",
      priority: "Low",
    },
    validationSchema: taskSchema,
    onSubmit: async (values, helpers) => {
      const url = getApiUrl(ENDPOINTS.AGENCY.ADD_TASK);
      const res = await post(url, values);
      if (res.isSuccess) {
        mutate();
        helpers.resetForm();
        setShowModal(false);
      }
      helpers.setSubmitting(false);
    },
    enableReinitialize: false,
  });

  return (
    <div className="wrapper">
      <Sidebar />
      <div className="main">
        <Header />
        <main className="content">
          <div className="container-fluid">
            <div className="dashboard-left">
              <div className="scheduling-part table-slime">
                <div className="dashboard-title has-button">
                  <h2>List of Works</h2>
                  <CustomButton
                    lable="Add Work"
                    onClick={() => setShowModal(true)}
                  />
                </div>
                <div className="schedul-wrapper p-0">
                  <div className="pr-table-head pr-for-flex">
                    <h5>Listing</h5>
                  </div>
                  <div className="table-responsive">
                    {isLoading ? (
                      <TableSkeleton
                        columns={employeeColumns.length + 1}
                        rows={6}
                      />
                    ) : isError ? (
                      <TableError
                        message="We couldn't load the employee tasks. Please try again."
                        onRetry={() => mutate()}
                        illustration="/assets/images/emp.svg"
                        height={300}
                      />
                    ) : (
                      <Table<Employee>
                        columns={employeeColumns}
                        data={tasks}
                        actions={(row) => (
                          <RenderActions
                            row={row}
                            mutate={mutate}
                            onEdit={handleEdit}
                          />
                        )}
                        className="table"
                      />
                    )}
                    <Pagination
                      currentPage={pagination?.page || 1}
                      totalPages={pagination?.total_pages || 1}
                      pageSize={pagination?.page_size || 5}
                      totalItems={pagination?.total_items || 0}
                      onPageChange={setPage}
                      onPageSizeChange={(size: number) => {
                        setPageSize(size);
                        setPage(1);
                      }}
                    />
                  </div>
                </div>
                <AddWorkModal
                  show={showModal}
                  onHide={handleClose}
                  formik={formik}
                  allEmployee={(allEmployee || [])?.map((e: any) => ({
                    name: e.name || "",
                    id: e.id,
                  }))}
                />
                <EditWorkModal
                  showModal={showEditModal}
                  handleClose={handleEditClose}
                  data={editData}
                  mutate={mutate}
                  allEmployee={(allEmployee || [])?.map((e: any) => ({
                    name: e.name || "",
                    id: e.id,
                  }))}
                />
              </div>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    </div>
  );
};

export default TalentEmployeeList;
