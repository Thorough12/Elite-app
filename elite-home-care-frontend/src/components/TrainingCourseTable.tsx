import Schedul, { Patient } from "../components/Schedul";
const patientColumns = [
    { key: "name", label: "Caregivers Name" },
    { key: "course", label: "Course Name" },
    { key: "date", label: "Start Date" },
    { key: "completion", label: "Completion Date" },
    { key: "status", label: "Certificate Status" },

];

const patientData: Patient[] = [
    {
        name: "Gretchen Dorwart",
        course: "Safe Lifting Techniques",
        date: "23rd Jan, 2025",
        completion: "21st Mar, 2025",
        status: "Certified",

    },
    {
        name: "Gretchen Dorwart",
        course: "Safe Lifting Techniques",
        date: "23rd Jan, 2025",
        completion: "21st Mar, 2025",
        status: "Certified",

    },

    {
        name: "Gretchen Dorwart",
        course: "Safe Lifting Techniques",
        date: "23rd Jan, 2025",
        completion: "21st Mar, 2025",
        status: "Certified",

    },

    {
        name: "Gretchen Dorwart",
        course: "Safe Lifting Techniques",
        date: "23rd Jan, 2025",
        completion: "21st Mar, 2025",
        status: "Certified",

    },

    {
        name: "Gretchen Dorwart",
        course: "Safe Lifting Techniques",
        date: "23rd Jan, 2025",
        completion: "21st Mar, 2025",
        status: "Certified",

    },

    {
        name: "Gretchen Dorwart",
        course: "Safe Lifting Techniques",
        date: "23rd Jan, 2025",
        completion: "21st Mar, 2025",
        status: "Certified",

    },

    {
        name: "Gretchen Dorwart",
        course: "Safe Lifting Techniques",
        date: "23rd Jan, 2025",
        completion: "21st Mar, 2025",
        status: "Certified",

    },

];
function TrainingCourseTable() {
    return (
        <Schedul
            data={patientData}
            columns={patientColumns}
            onEdit={(patient) => console.log("Edit clicked", patient)}
            onView={(patient) => console.log("View clicked", patient)}
            onDelete={(patient) => console.log("Delete clicked", patient)}

        />
    )
}

export default TrainingCourseTable