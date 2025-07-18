import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { NofificationDetails, NotificationSliceType } from '../../Types/NotificationType';
import { FormSubmission, Pagination } from '../../Types/ComplainsFormType';

export const initialState: NotificationSliceType = {
    NOTIFICATION: {} as NofificationDetails,
    NEW_NOTIFICATION: false,
    COMPLIANCE_FORM_LIST:{
        form_submission: [],
        pagination: {
            page: 0,
            page_size: 0,
            total_pages: 0,
            total_items: 0
        }
      },

      COMPLIANCE_FORM_DETAILS:{} as FormSubmission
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

        setComplainsFormList:(state,action:PayloadAction<{
            form_submission: FormSubmission[];
            pagination: Pagination;
          }>) =>{
            state.COMPLIANCE_FORM_LIST = action.payload;
        },
        addComplainsFormList:(state,action:PayloadAction<{
            form_submission: FormSubmission[];
            pagination: Pagination;
          }>) =>{
            state.COMPLIANCE_FORM_LIST = {
                ...state.COMPLIANCE_FORM_LIST,
                form_submission: [
                    ...state.COMPLIANCE_FORM_LIST.form_submission,
                    ...action.payload.form_submission
                ],
                pagination: action.payload.pagination || state.COMPLIANCE_FORM_LIST.pagination,
            };
        },


        setTheFormDetails:(state,action:PayloadAction<FormSubmission>) =>{
            state.COMPLIANCE_FORM_DETAILS = action.payload;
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
    logoutNotificationSlice,
    setComplainsFormList,
    addComplainsFormList,
    setTheFormDetails
} = NotificationSlice.actions;



export default NotificationSlice.reducer;
