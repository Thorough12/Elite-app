export enum VideoStatus {
    COMPLETED = 'completed',
    NOT_STARTED = 'notstarted',
    Started = 'started',
    ONGOING = 'ongoing'
}


export interface AllCoursesResponse {
    courses: Course[]
    pagination: Pagination
}

export interface Course {
    course_id: string
    course_name: string
    course_description: any
    banner_url: any
    total_videos: number
    total_duration: string
}



export interface Pagination {
    page: number
    page_size: number
    total_pages: number
    total_items: number
}

export interface AllCourseData {
    sucess: boolean
    message: string
    data: AllCoursesResponse
}

export interface Data {
    courses: Course[]
    pagination: Pagination
}



export interface CourseDetailsResponse {
    sucess: boolean
    message: string
    data: CourseDetails
}

export interface CourseDetails {
    course: Course
    videos: Video[]
    agency_name: string
    agency_id: string
}

export interface Video {
    id: string
    title: string
    description: string
    video_url: string
    duration: string
    video_status: VideoStatus
    watched: boolean
    watched_at?: string
}




export interface OngoingCoursesResponse {
    sucess: boolean
    message: string
    data: OngoingCoursesData
}

export interface OngoingCoursesData {
    courses: OngoingCourseDetails[]
    pagination: Pagination
}

export interface OngoingCourseDetails {
    course: Course
    total_videos: number
    watched_videos: number
}







