import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export const initialState = {
    DEVICE_INFO: {
        device_type: '',
        device_id: '',
        device_name: ''
    }
};

export const UtilitySlice = createSlice({
    name: 'UtilitySlice',
    initialState,
    reducers: {
        setDeviceInfo: (state, action: PayloadAction<{ device_type: string, device_id: string, device_name: string }>) => {
            state.DEVICE_INFO = action.payload;
        }
    },
});

export const {
    setDeviceInfo
} = UtilitySlice.actions;



export default UtilitySlice.reducer;
