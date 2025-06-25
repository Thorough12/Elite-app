import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import { CareGiverData, CareServices } from '../../Types/ClientTypes';


export interface DashboardInterface {
    CARE_PLAN: CareServices
    CAREGIVER : CareGiverData
    SCHEDULE_CAREGIVER:CareGiverData
}

export const initialState: DashboardInterface = {
    CARE_PLAN: {} as CareServices,
    CAREGIVER:{} as CareGiverData,
    SCHEDULE_CAREGIVER:{} as CareGiverData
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
        addCaregiver:(state, action: PayloadAction<CareGiverData>) => {
            state.CAREGIVER ={
                caregivers: [...state.CAREGIVER.caregivers, ...action.payload.caregivers],
                pagination: action.payload?.pagination ?? {},
            };
        },

        setScheduleCaregiver:(state, action: PayloadAction<CareGiverData>) => {
            state.SCHEDULE_CAREGIVER = action.payload;
        },

        addScheduleCaregiver:(state, action: PayloadAction<CareGiverData>) => {
            state.SCHEDULE_CAREGIVER ={
                caregivers: [...state.SCHEDULE_CAREGIVER.caregivers, ...action.payload.caregivers],
                pagination: action.payload?.pagination ?? {},
            };
        },

    },
});

export const {
    setCarePlans,
    setCaregiver,
    addCaregiver,
    setScheduleCaregiver,
    addScheduleCaregiver,
} = DashboardSlice.actions;

export default DashboardSlice.reducer;
