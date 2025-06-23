import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { RootState } from '../../Adapter/Redux/Store/Store';
import { AppointmentStateType, Schedule, ScheduleDetails, ScheduleDetailsResponse, ScheduleDetailsStateType } from '../../Types/AppointmentSchedule';




export const initialState: AppointmentStateType = {
    NEW_APPOINTMENT: [],
    UPCOMING_APPOINTMENT: [],
    ONGOING_APPOINTMENT: [],
    APPOINTMENT_DETAILS: {
        schedule: {} as ScheduleDetails,
        care_plan: [],
    },
    APPOINTMENT_ID: '',
};

export const AppointmentSlice = createSlice({
    name: 'AppointmentSlice',
    initialState,
    reducers: {
        setNewAppointment: (state, action: PayloadAction<any>) => {
            state.NEW_APPOINTMENT = action.payload;
        },
        addNewAppointment: (state, action: PayloadAction<any>) => {
            state.NEW_APPOINTMENT.push(...action.payload);
        },
        setUpcomingAppointment: (state, action: PayloadAction<any>) => {
            state.UPCOMING_APPOINTMENT = action.payload;
        },
        filterNewAppointment: (state, action: PayloadAction<any>) => {
            // add the appointment to the upcoming appointment list
            const upcomingAppointment = state.NEW_APPOINTMENT.filter((item) => item.id === action.payload);
            console.log('upcomingAppointment', upcomingAppointment);
            const newAppointment = {
                ...upcomingAppointment[0],
                status: 'Accept'
            }
            state.UPCOMING_APPOINTMENT.push(newAppointment);
            // remove the appointment from the new appointment list
            state.NEW_APPOINTMENT = state.NEW_APPOINTMENT.filter((item) => item.id !== action.payload);


        },


        rejectNewAppointment: (state, action: PayloadAction<any>) => {
            state.NEW_APPOINTMENT = state.NEW_APPOINTMENT.filter((item) => item.id !== action.payload);
        },

        rejectUpcomingAppointment: (state, action: PayloadAction<any>) => {
            state.UPCOMING_APPOINTMENT = state.UPCOMING_APPOINTMENT.filter((item) => item.id !== action.payload);
        },

        addUpcomingAppointment: (state, action: PayloadAction<any>) => {
            state.UPCOMING_APPOINTMENT.push(...action.payload);
        },
        setOngoingAppointment: (state, action: PayloadAction<any>) => {
            state.ONGOING_APPOINTMENT = action.payload;
        },

        setAppointmentDetails: (state, action: PayloadAction<ScheduleDetailsStateType>) => {
            // Ensure APPOINTMENT_DETAILS always has the correct shape
            state.APPOINTMENT_DETAILS = {
                schedule: action.payload?.schedule ?? {} as ScheduleDetails,
                care_plan: action.payload?.care_plan ?? [],
            };
        },
        setAppointmentId: (state, action: PayloadAction<string>) => {
            state.APPOINTMENT_ID = action.payload;
        },

    },
});

export const {
    setNewAppointment,
    setUpcomingAppointment,
    setOngoingAppointment,
    addNewAppointment,
    addUpcomingAppointment,
    filterNewAppointment,
    rejectNewAppointment,
    setAppointmentDetails,
    setAppointmentId,
    rejectUpcomingAppointment
} = AppointmentSlice.actions;

export const newAppointment = (state: RootState) => state.AppointmentSlice.NEW_APPOINTMENT;
export const upcomingAppointment = (state: RootState) => state.AppointmentSlice.UPCOMING_APPOINTMENT;
export const ongoingAppointment = (state: RootState) => state.AppointmentSlice.ONGOING_APPOINTMENT;

export default AppointmentSlice.reducer;
