import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { RootState } from '../../Adapter/Redux/Store/Store';
import { AppointmentStateType, AttendanceEntry, CareplanEntry, EvvData, Schedule, ScheduleDetails, ScheduleDetailsStateType, VoiceNote } from '../../Types/AppointmentSchedule';
import { pagination } from '../../Types/CommonTypes';




export const initialState: AppointmentStateType = {
    NEW_APPOINTMENT: {
        schedules: [],
        pagination: {} as pagination
    },
    UPCOMING_APPOINTMENT: {
        schedules: [],
        pagination: {} as pagination
    },
    ONGOING_APPOINTMENT: {
        schedules: [],
        pagination: {} as pagination
    },
    APPOINTMENT_DETAILS: {
        schedule: {} as ScheduleDetails,
        care_plan: [],
    },
    COMPLETED_APPOINTMENT: {
        schedules: [],
        pagination: {} as pagination
    },
    EMERGENCY_APPOINTMENT: {
        schedules: [],
        pagination: {} as pagination
    },
    OPEN_APPOINTMENT: {
        schedules: [],
        pagination: {} as pagination
    },
    APPOINTMENT_ID: '',
    EVV_DATA: {
        evvListData: [],
        start_date: "" as string,
        end_date: "" as string
    },
};

export const AppointmentSlice = createSlice({
    name: 'AppointmentSlice',
    initialState,
    reducers: {


        setNewAppointment: (state, action: PayloadAction<{ schedules: Schedule[]; pagination: pagination }>) => {
            state.NEW_APPOINTMENT = action.payload;
        },
        addNewAppointment: (state, action: PayloadAction<{ schedules: Schedule[]; pagination: pagination }>) => {
            state.NEW_APPOINTMENT = {
                ...state.NEW_APPOINTMENT,
                schedules: [...state.NEW_APPOINTMENT.schedules, ...action.payload.schedules],
                pagination: action.payload.pagination || state.NEW_APPOINTMENT.pagination,
            };
        },



        //Upcoming
        setUpcomingAppointment: (state, action: PayloadAction<{ schedules: Schedule[]; pagination: pagination }>) => {
            state.UPCOMING_APPOINTMENT = action.payload;
        },
        addUpcomingAppointment: (state, action: PayloadAction<{ schedules: Schedule[]; pagination: pagination }>) => {
            state.UPCOMING_APPOINTMENT = {
                ...state.UPCOMING_APPOINTMENT,
                schedules: [...state.UPCOMING_APPOINTMENT.schedules, ...action.payload.schedules],
                pagination: action.payload.pagination || state.UPCOMING_APPOINTMENT.pagination,
            };
        },


        //Emergency
        setEmergencyAppointment: (state, action: PayloadAction<{ schedules: Schedule[]; pagination: pagination }>) => {
            state.EMERGENCY_APPOINTMENT = action.payload;
        },
        addEmergencyAppointment: (state, action: PayloadAction<{ schedules: Schedule[]; pagination: pagination }>) => {
            state.EMERGENCY_APPOINTMENT = {
                ...state.EMERGENCY_APPOINTMENT,
                schedules: [...state.EMERGENCY_APPOINTMENT.schedules, ...action.payload.schedules],
                pagination: action.payload.pagination || state.EMERGENCY_APPOINTMENT.pagination,
            };
        },

        filterEmergencyAppointment: (state, action: PayloadAction<string>) => {
            // add the appointment to the upcoming appointment list
            const found = state.EMERGENCY_APPOINTMENT.schedules.find((item) => item.id === action.payload);
            if (found) {
                const newAppointment = { ...found, status: 'Accept' };
                state.UPCOMING_APPOINTMENT.schedules.push(newAppointment);
            }
            // remove the appointment from the emergency appointment list
            state.EMERGENCY_APPOINTMENT.schedules = state.EMERGENCY_APPOINTMENT.schedules.filter((item) => item.id !== action.payload);
        },


        //OpenShift
        setOpenShiftAppointment: (state, action: PayloadAction<{ schedules: Schedule[]; pagination: pagination }>) => {
            state.OPEN_APPOINTMENT = action.payload;
        },
        addOpenShiftAppointment: (state, action: PayloadAction<{ schedules: Schedule[]; pagination: pagination }>) => {
            state.OPEN_APPOINTMENT = {
                ...state.OPEN_APPOINTMENT,
                schedules: [...state.OPEN_APPOINTMENT.schedules, ...action.payload.schedules],
                pagination: action.payload.pagination || state.OPEN_APPOINTMENT.pagination,
            };
        },

        setCompleteAppointment: (state, action: PayloadAction<{ schedules: Schedule[]; pagination: pagination }>) => {
            state.COMPLETED_APPOINTMENT = action.payload;
        },
        addCompleteAppointment: (state, action: PayloadAction<{ schedules: Schedule[]; pagination: pagination }>) => {
            state.COMPLETED_APPOINTMENT = {
                ...state.COMPLETED_APPOINTMENT,
                schedules: [...state.COMPLETED_APPOINTMENT.schedules, ...action.payload.schedules],
                pagination: action.payload.pagination || state.COMPLETED_APPOINTMENT.pagination,
            };
        },

        filterNewAppointment: (state, action: PayloadAction<string>) => {
            // add the appointment to the upcoming appointment list
            const found = state.NEW_APPOINTMENT.schedules.find((item) => item.id === action.payload);
            if (found) {
                const newAppointment = { ...found, status: 'Accept' };
                state.UPCOMING_APPOINTMENT.schedules.push(newAppointment);
            }
            // remove the appointment from the new appointment list
            state.NEW_APPOINTMENT.schedules = state.NEW_APPOINTMENT.schedules.filter((item) => item.id !== action.payload);
        },

        filterOpenAppointment: (state, action: PayloadAction<string>) => {
            // add the appointment to the upcoming appointment list
            const found = state.OPEN_APPOINTMENT.schedules.find((item) => item.id === action.payload);
            if (found) {
                const newAppointment = { ...found, status: 'Accept' };
                state.UPCOMING_APPOINTMENT.schedules.push(newAppointment);
            }
            // remove the appointment from the new appointment list
            state.OPEN_APPOINTMENT.schedules = state.OPEN_APPOINTMENT.schedules.filter((item) => item.id !== action.payload);
        },



        //Reject
        rejectNewAppointment: (state, action: PayloadAction<string>) => {
            state.NEW_APPOINTMENT.schedules = state.NEW_APPOINTMENT.schedules.filter((item) => item.id !== action.payload);
        },
        rejectUpcomingAppointment: (state, action: PayloadAction<string>) => {
            state.UPCOMING_APPOINTMENT.schedules = state.UPCOMING_APPOINTMENT.schedules.filter((item) => item.id !== action.payload);
        },
        rejectOpenAppointment: (state, action: PayloadAction<string>) => {
            state.OPEN_APPOINTMENT.schedules = state.OPEN_APPOINTMENT.schedules.filter((item) => item.id !== action.payload);
        },


        setOngoingAppointment: (state, action: PayloadAction<{ schedules: Schedule[]; pagination: pagination }>) => {
            state.ONGOING_APPOINTMENT = action.payload;
        },

        addOngoingAppointment: (state, action: PayloadAction<{ schedules: Schedule[]; pagination: pagination }>) => {
            state.ONGOING_APPOINTMENT = {
                ...state.ONGOING_APPOINTMENT,
                schedules: [...state.ONGOING_APPOINTMENT.schedules, ...action.payload.schedules],
                pagination: action.payload.pagination || state.ONGOING_APPOINTMENT.pagination,
            };
        },

        setAppointmentDetails: (state, action: PayloadAction<ScheduleDetailsStateType>) => {
            // Ensure APPOINTMENT_DETAILS always has the correct shape
            state.APPOINTMENT_DETAILS = {
                schedule: action.payload?.schedule ?? {} as ScheduleDetails,
                care_plan: action.payload?.care_plan ?? [],
            };
        },

        updateCarePlanCompletion: (state, action: PayloadAction<{ carePlanId: string }>) => {
            if (state.APPOINTMENT_DETAILS?.schedule?.schedule_careplan) {
                state.APPOINTMENT_DETAILS.schedule.schedule_careplan =
                    state.APPOINTMENT_DETAILS.schedule.schedule_careplan.map(carePlan =>
                        carePlan.id === action.payload.carePlanId
                            ? { ...carePlan, is_completed: true }
                            : carePlan
                    );
            }
        },
        addNoteInAppointmentDetails: (state, action: PayloadAction<VoiceNote>) => {
            if (state.APPOINTMENT_DETAILS?.schedule) {
                if (!state.APPOINTMENT_DETAILS.schedule.notes) {
                    state.APPOINTMENT_DETAILS.schedule.notes = [];
                }
                state.APPOINTMENT_DETAILS.schedule.notes.push(action.payload);
            }
        },

        setAppointmentId: (state, action: PayloadAction<string>) => {
            state.APPOINTMENT_ID = action.payload;
        },
        // Reset all appointment state (for logout)
        logoutAppointment: (state) => {
            Object.assign(state, initialState);
        },


        setEvv: (state, action: PayloadAction<{ evvListData: EvvData[], start_date: string, end_date: string }>) => {
            state.EVV_DATA.evvListData = action.payload.evvListData;
            state.EVV_DATA.start_date = action.payload.start_date;
            state.EVV_DATA.end_date = action.payload.end_date;
        },

        addEvv: (state, action: PayloadAction<{ evvListData: EvvData[], start_date: string, end_date: string }>) => {
            state.EVV_DATA.evvListData = [...state.EVV_DATA.evvListData, ...action.payload.evvListData];
            state.EVV_DATA.start_date = action.payload.start_date;
            state.EVV_DATA.end_date = action.payload.end_date;
        },

        clearAppointmentDetails: (state) => {
            state.APPOINTMENT_DETAILS = {
                schedule: {} as ScheduleDetails,
                care_plan: [],
            };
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
    rejectUpcomingAppointment,
    rejectOpenAppointment,
    logoutAppointment,
    addOngoingAppointment,
    addCompleteAppointment,
    setCompleteAppointment,
    setEmergencyAppointment,
    addEmergencyAppointment,
    filterEmergencyAppointment,
    setOpenShiftAppointment,
    addOpenShiftAppointment,
    filterOpenAppointment,
    updateCarePlanCompletion,
    addNoteInAppointmentDetails,
    setEvv,
    addEvv,
    clearAppointmentDetails
} = AppointmentSlice.actions;

export const newAppointment = (state: RootState) => state.AppointmentSlice.NEW_APPOINTMENT;
export const upcomingAppointment = (state: RootState) => state.AppointmentSlice.UPCOMING_APPOINTMENT;
export const ongoingAppointment = (state: RootState) => state.AppointmentSlice.ONGOING_APPOINTMENT;

export default AppointmentSlice.reducer;
