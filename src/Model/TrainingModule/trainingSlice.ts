import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import { RootState } from '../../Adapter/Redux/Store/Store';
import { AllCoursesResponse, Course, CourseDetails } from '../../Types/TrainingType';


interface TrainingState {
    courses: Course[];
    courseDetails: CourseDetails | null;
}



const initialState: TrainingState = {
    courses: [],
    courseDetails: null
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

    },
});



export const { setAllCourses, setCourseDetails } = TrainingSlice.actions;
export default TrainingSlice.reducer; 
