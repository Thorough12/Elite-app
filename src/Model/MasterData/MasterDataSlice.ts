import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import { RootState } from '../../Adapter/Redux/Store/Store';
import { ServiceType } from '../../Types/CommonTypes';

const initialState:{
    SERVICE:ServiceType[]
} = {
    SERVICE: []
};

export const MasterDataSlice = createSlice({
    name: 'MasterDataSlice',
    initialState,
    reducers: {
        setServices: (state, action: PayloadAction<ServiceType[]>) => {
            state.SERVICE = action.payload;
        },
    },
});

export const {
    setServices
} = MasterDataSlice.actions;


export default MasterDataSlice.reducer;
