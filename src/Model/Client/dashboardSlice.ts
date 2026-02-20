import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import { CareGiverData, CaregiverProfileDetails, CareServices } from '../../Types/ClientTypes';
import { CarePlan } from '../../Types/CommonTypes';


export interface DashboardInterface {
    CARE_PLAN: CareServices
    CAREGIVER: CareGiverData
    DASHBOARD_CAREGIVER: CareGiverData
    SCHEDULE_CAREGIVER: CareGiverData
    CAREGIVER_DETAILS: CaregiverProfileDetails
    CAREGIVER_ID: string
    CAREPLAN_DETAILS: CarePlan
}

export const initialState: DashboardInterface = {
    CARE_PLAN: {} as CareServices,
    CAREGIVER: {} as CareGiverData,
    DASHBOARD_CAREGIVER: {} as CareGiverData,
    SCHEDULE_CAREGIVER: {} as CareGiverData,
    CAREGIVER_DETAILS: {} as CaregiverProfileDetails,
    CAREGIVER_ID: '',
    CAREPLAN_DETAILS: {} as CarePlan
};

export const DashboardSlice = createSlice({
    name: 'DashboardSlice',
    initialState,
    reducers: {
        setCarePlans: (state, action: PayloadAction<CareServices>) => {
            state.CARE_PLAN = action.payload;
        },
        setCaregiver: (state, action: PayloadAction<CareGiverData>) => {
            state.CAREGIVER = action.payload;
        },
        addCaregiver: (state, action: PayloadAction<CareGiverData>) => {
            state.CAREGIVER = {
                caregivers: [...state.CAREGIVER.caregivers, ...action.payload.caregivers],
                pagination: action.payload?.pagination ?? {},
            };
        },

        setDashboardCaregiver: (state, action: PayloadAction<CareGiverData>) => {
            state.DASHBOARD_CAREGIVER = action.payload;
        },

        setScheduleCaregiver: (state, action: PayloadAction<CareGiverData>) => {
            state.SCHEDULE_CAREGIVER = action.payload;
        },

        addScheduleCaregiver: (state, action: PayloadAction<CareGiverData>) => {
            state.SCHEDULE_CAREGIVER = {
                caregivers: [...state.SCHEDULE_CAREGIVER.caregivers, ...action.payload.caregivers],
                pagination: action.payload?.pagination ?? {},
            };
        },


        setTheCaregiverDetails: (state, action: PayloadAction<CaregiverProfileDetails>) => {
            state.CAREGIVER_DETAILS = action.payload;
        },
        setTheCaregiverId: (state, action: PayloadAction<string>) => {
            state.CAREGIVER_ID = action.payload;
        },

        setCarePlanDetails: (state, action: PayloadAction<CarePlan>) => {
            state.CAREPLAN_DETAILS = action.payload;
        },

        logoutDashboard: (state) => {
            Object.assign(state, initialState);
        }
    },
});

export const {
    setCarePlans,
    setCaregiver,
    addCaregiver,
    setDashboardCaregiver,
    setScheduleCaregiver,
    addScheduleCaregiver,
    setTheCaregiverDetails,
    setTheCaregiverId,
    setCarePlanDetails,
    logoutDashboard
} = DashboardSlice.actions;

export default DashboardSlice.reducer;
