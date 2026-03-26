export interface Root {
    sucess: boolean
    message: string
    data: CertificateData
}

export interface CertificateData {
    certificates: Certificate[]
    pagination: Pagination
}

export interface Certificate {
    id: string
    course: Course
    caregiver: string
    certificate_url_pdf: string
    certificate_url_image: string

}

export interface Course {
    course_id: string
    course_name: string
    course_description: string
    banner_url: string
    total_videos: number
    total_duration: string
}

export interface Pagination {
    page: number
    page_size: number
    total_pages: number
    total_items: number
}
