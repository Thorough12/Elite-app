import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { AssessmentItem, NofificationDetails, NotificationSliceType } from '../../Types/NotificationType';
import { FormSubmission, Pagination } from '../../Types/ComplainsFormType';

export const initialState: NotificationSliceType = {
    NOTIFICATION: {} as NofificationDetails,
    NEW_NOTIFICATION: false,
    COMPLIANCE_FORM_LIST: {
        form_submission: [],
        pagination: {
            page: 0,
            page_size: 0,
            total_pages: 0,
            total_items: 0
        }
    },
    COMPLIANCE_FORM_DETAILS: {} as FormSubmission,
    UPCOMING_ASSESSMENT_LIST: [] as AssessmentItem[]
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

        setComplainsFormList: (state, action: PayloadAction<{
            form_submission: FormSubmission[];
            pagination: Pagination;
        }>) => {
            state.COMPLIANCE_FORM_LIST = action.payload;
        },
        addComplainsFormList: (state, action: PayloadAction<{
            form_submission: FormSubmission[];
            pagination: Pagination;
        }>) => {
            state.COMPLIANCE_FORM_LIST = {
                ...state.COMPLIANCE_FORM_LIST,
                form_submission: [
                    ...state.COMPLIANCE_FORM_LIST.form_submission,
                    ...action.payload.form_submission
                ],
                pagination: action.payload.pagination || state.COMPLIANCE_FORM_LIST.pagination,
            };
        },


        setTheFormDetails: (state, action: PayloadAction<FormSubmission>) => {
            state.COMPLIANCE_FORM_DETAILS = action.payload;
        },

        updateComplianceFormInList: (state, action: PayloadAction<FormSubmission>) => {
            const updatedForm = action.payload;
            const idx = state.COMPLIANCE_FORM_LIST.form_submission.findIndex(
                form => form.form_filled_data_id === updatedForm.form_filled_data_id
            );
            console.log('Updating compliance form at index:', idx, 'for ID:', updatedForm.form_filled_data_id);
            if (idx !== -1) {
                state.COMPLIANCE_FORM_LIST.form_submission[idx] = updatedForm;
            }
            // Optionally, also update the details if it's the same form
            if (state.COMPLIANCE_FORM_DETAILS.form_filled_data_id === updatedForm.form_filled_data_id) {
                state.COMPLIANCE_FORM_DETAILS = updatedForm;
            }
        },

        changeNewNotificationStatus: (state, action: PayloadAction<boolean>) => {
            state.NEW_NOTIFICATION = action.payload;
        },

        // Reset all appointment state (for logout)
        logoutNotificationSlice: (state) => {
            Object.assign(state, initialState);
        },

        setUpcommingAssessment: (state, action: PayloadAction<AssessmentItem[]>) => {
            state.UPCOMING_ASSESSMENT_LIST = action.payload;
        },
        addUpcommingAssessment: (state, action: PayloadAction<AssessmentItem[]>) => {
            state.UPCOMING_ASSESSMENT_LIST = [
                ...state.UPCOMING_ASSESSMENT_LIST,
                ...action.payload,
            ]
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
    setTheFormDetails,
    updateComplianceFormInList,
    setUpcommingAssessment,
    addUpcommingAssessment
} = NotificationSlice.actions;



export default NotificationSlice.reducer;
