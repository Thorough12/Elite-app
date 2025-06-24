import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import { RootState } from '../../Adapter/Redux/Store/Store';
import { AllCoursesResponse, Course, CourseDetails, Video } from '../../Types/TrainingType';


interface TrainingState {
    courses: Course[];
    courseDetails: CourseDetails | null;
    currentVideo: Video | null;
}



const initialState: TrainingState = {
    courses: [],
    courseDetails: null,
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

        setCurrentVideo: (state, action: PayloadAction<Video>) => {
            state.currentVideo = action.payload;
        },

    },
});



export const { setAllCourses, setCourseDetails, setCurrentVideo } = TrainingSlice.actions;
export default TrainingSlice.reducer; 
