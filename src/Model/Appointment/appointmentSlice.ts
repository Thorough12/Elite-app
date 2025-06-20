import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { RootState } from '../../Adapter/Redux/Store/Store';
import { AppointmentStateType } from '../../Types/AppointmentSchedule';




export const initialState: AppointmentStateType = {
NEW_APPOINTMENT: [],
UPCOMING_APPOINTMENT: [],
ONGOING_APPOINTMENT: [],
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
            state.NEW_APPOINTMENT = state.NEW_APPOINTMENT.filter((item) => item.id !== action.payload);
        },
        addUpcomingAppointment: (state, action: PayloadAction<any>) => {
            state.UPCOMING_APPOINTMENT.push(...action.payload);
        },
        setOngoingAppointment: (state, action: PayloadAction<any>) => {
            state.ONGOING_APPOINTMENT = action.payload;
        },
    },
});

export const {
    setNewAppointment,
    setUpcomingAppointment,
    setOngoingAppointment,
    addNewAppointment,
    addUpcomingAppointment,
    filterNewAppointment
} = AppointmentSlice.actions;

export const newAppointment = (state: RootState) => state.AppointmentSlice.NEW_APPOINTMENT;
export const upcomingAppointment = (state: RootState) => state.AppointmentSlice.UPCOMING_APPOINTMENT;
export const ongoingAppointment = (state: RootState) => state.AppointmentSlice.ONGOING_APPOINTMENT;

export default AppointmentSlice.reducer;
