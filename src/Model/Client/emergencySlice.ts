import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import {  MyEmergencyContent } from '../../Types/MyEmergencyType';


export interface EmergencyInterface {
    MY_EMERGENCY:MyEmergencyContent
}

export const initialState: EmergencyInterface = {
   MY_EMERGENCY:{} as MyEmergencyContent
  
};

export const EmergencySlice = createSlice({
    name: 'EmergencySlice',
    initialState,
    reducers: {

        setMyEmergency: (state, action: PayloadAction<MyEmergencyContent>) => {
            state.MY_EMERGENCY = action.payload;
        },
        addMyEmergency:(state, action: PayloadAction<MyEmergencyContent>) => {
            state.MY_EMERGENCY ={
                emergency: [...state.MY_EMERGENCY.emergency, ...action.payload.emergency],
                pagination: action.payload?.pagination ?? {},
            };
        },
    
        // logoutDashboard: (state) => {
        //     Object.assign(state, initialState);
        // }
    },
});

export const {
    setMyEmergency,
    addMyEmergency,
    // logoutDashboard
} = EmergencySlice.actions;

export default EmergencySlice.reducer;
