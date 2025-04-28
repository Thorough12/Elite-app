import {createSlice} from '@reduxjs/toolkit';
import type {PayloadAction} from '@reduxjs/toolkit';
import {RootState} from '../../Adapter/Redux/Store/Store';
import {locationTypes, UserRole} from '../Types/OnboardingTypes';

// Define the initial state using that type

interface initialStateTypes {
  location: locationTypes;
  role: UserRole;
  selectedProducts: string[];
}

const initialState: initialStateTypes = {
  location: {
    address: {
      line: '',
      city: '',
      state: '',
      postalCode: '',
    },
    type: '',
    coordinates: [0, 0],
  },
  role: UserRole.FARMER,
  selectedProducts: [],
};

export const OnboardingSlice = createSlice({
  name: 'OnboardingSlice',
  initialState,
  reducers: {
    setLocationDetails(state, action: PayloadAction<locationTypes>) {
      state.location = action.payload;
    },
    setUserRole(state, action: PayloadAction<UserRole>) {
      state.role = action.payload;
    },
    setSelectedProducts(state, action: PayloadAction<string[]>) {
      state.selectedProducts = action.payload;
    },
  },
});

export const {setLocationDetails, setUserRole, setSelectedProducts} =
  OnboardingSlice.actions;

export const selectTheme = (state: RootState) => state.theme.themePreference;

export default OnboardingSlice.reducer;
