import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import { RootState } from '../../Adapter/Redux/Store/Store';
import { AllCoursesResponse, Course, CourseDetails, OngoingCoursesData, Video, Pagination } from '../../Types/TrainingType';


interface TrainingState {
    courses: Course[];
    courseDetails: CourseDetails | null;
    ongoingCourses: OngoingCoursesData | null;
    popularCourses: { courses: Course[] } | null;
    currentVideo: Video | null;
}



const initialState: TrainingState = {
    courses: [],
    courseDetails: null,
    ongoingCourses: null,
    popularCourses: null,
    currentVideo: null
};

export const TrainingSlice = createSlice({
    name: 'TrainingSlice',
    initialState,
    reducers: {
        setAllCourses: (state, action: PayloadAction<any>) => {
            state.courses = action.payload;
        },

        setCourseDetails: (state, action: PayloadAction<CourseDetails>) => {
            state.courseDetails = action.payload;
        },

        setOngoingCourses: (state, action: PayloadAction<OngoingCoursesData>) => {
            state.ongoingCourses = action.payload;
        },

        setPopularCourses: (state, action: PayloadAction<{ courses: Course[] }>) => {
            state.popularCourses = action.payload;
        },

        setCurrentVideo: (state, action: PayloadAction<Video>) => {
            state.currentVideo = action.payload;
        },

        updateVideoStatus: (state, action: PayloadAction<{ videoId: string, status: string }>) => {
            if (state.courseDetails?.videos) {
                const videoIndex = state.courseDetails.videos.findIndex(video => video.id === action.payload.videoId);
                if (videoIndex !== -1) {
                    state.courseDetails.videos[videoIndex].video_status = action.payload.status as any;
                }
            }
        },
    },
});



export const { setAllCourses, setCourseDetails, setCurrentVideo, updateVideoStatus, setOngoingCourses, setPopularCourses } = TrainingSlice.actions;
export default TrainingSlice.reducer; 
