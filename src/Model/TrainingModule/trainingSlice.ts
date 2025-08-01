import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import { RootState } from '../../Adapter/Redux/Store/Store';
import { AllCoursesResponse, Course, CourseDetails, OngoingCoursesData, Video, Pagination } from '../../Types/TrainingType';
import { CourseCategory } from '../../Utils/apiTrainingMethods';

interface TrainingState {
    courses: Course[];
    searchResults: Course[];
    courseDetails: CourseDetails | null;
    ongoingCourses: OngoingCoursesData | null;
    popularCourses: { courses: Course[]; pagination?: Pagination } | null;
    courseCategories: CourseCategory[] | null;
    currentVideo: Video | null;
}

const initialState: TrainingState = {
    courses: [],
    searchResults: [],
    courseDetails: null,
    ongoingCourses: null,
    popularCourses: null,
    courseCategories: null,
    currentVideo: null
};

export const TrainingSlice = createSlice({
    name: 'TrainingSlice',
    initialState,
    reducers: {
        setAllCourses: (state, action: PayloadAction<any>) => {
            state.courses = action.payload;
        },
        appendAllCourses: (state, action: PayloadAction<any>) => {
            state.courses = [...state.courses, ...action.payload];
        },
        setSearchResults: (state, action: PayloadAction<Course[]>) => {
            state.searchResults = action.payload;
        },

        appendSearchResults: (state, action: PayloadAction<Course[]>) => {
            state.searchResults = [...state.searchResults, ...action.payload];
        },

        clearSearchResults: (state) => {
            state.searchResults = [];
        },

        setCourseDetails: (state, action: PayloadAction<CourseDetails>) => {
            state.courseDetails = action.payload;
        },

        setOngoingCourses: (state, action: PayloadAction<OngoingCoursesData>) => {
            state.ongoingCourses = action.payload;
        },

        setPopularCourses: (state, action: PayloadAction<{ courses: Course[]; pagination?: Pagination }>) => {
            state.popularCourses = action.payload;
        },

        appendPopularCourses: (state, action: PayloadAction<Course[]>) => {
            if (state.popularCourses) {
                state.popularCourses.courses = [...state.popularCourses.courses, ...action.payload];
            } else {
                state.popularCourses = { courses: action.payload };
            }
        },

        setCourseCategories: (state, action: PayloadAction<CourseCategory[]>) => {
            state.courseCategories = action.payload;
        },

        setCurrentVideo: (state, action: PayloadAction<Video>) => {
            state.currentVideo = action.payload;
        },

        clearCourses: (state) => {
            state.courses = [];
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

export const { setAllCourses, appendAllCourses,setCourseDetails, setCurrentVideo, updateVideoStatus, setOngoingCourses, setPopularCourses, setCourseCategories, clearCourses, setSearchResults, clearSearchResults, appendSearchResults, appendPopularCourses } = TrainingSlice.actions;
export default TrainingSlice.reducer; 
