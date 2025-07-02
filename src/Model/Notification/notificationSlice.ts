import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { NofificationDetails, NotificationSliceType } from '../../Types/NotificationType';

export const initialState: NotificationSliceType = {
    NOTIFICATION: {} as NofificationDetails,
    NEW_NOTIFICATION: false
};

export const NotificationSlice = createSlice({
    name: 'NotificationSlice',
    initialState,
    reducers: {
    
        setNotification: (state, action: PayloadAction<NofificationDetails>) => {
            state.NOTIFICATION = action.payload;
        },
        addNotification: (state, action: PayloadAction<NofificationDetails>) => {
            state.NOTIFICATION = {
                ...state.NOTIFICATION,
                notifications: [...state.NOTIFICATION.notifications, ...action.payload.notifications],
                pagination: action.payload.pagination || state.NOTIFICATION.pagination,
            };
        },

        changeNewNotificationStatus: (state, action: PayloadAction<boolean>) => {
            state.NEW_NOTIFICATION = action.payload;
        },

        // Reset all appointment state (for logout)
        logoutNotificationSlice: (state) => {
            Object.assign(state, initialState);
        },
    },
});

export const {
    setNotification,
    addNotification,
    changeNewNotificationStatus,
    logoutNotificationSlice
} = NotificationSlice.actions;



export default NotificationSlice.reducer;
