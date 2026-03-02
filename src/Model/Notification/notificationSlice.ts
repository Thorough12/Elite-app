import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { AssessmentItem, NofificationDetails, NotificationSliceType } from '../../Types/NotificationType';
import { FormSubmission, JobItem, Pagination } from '../../Types/ComplainsFormType';

export const initialState: NotificationSliceType = {
    NOTIFICATION: {} as NofificationDetails,
    NEW_NOTIFICATION: false,
    NEW_CHAT_MESSAGE: false,
    ACTIVE_CHAT_ID: '',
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
    UPCOMING_ASSESSMENT_LIST: [] as AssessmentItem[],
    POST_JOB_LIST: {
        jobs: [],
        pagination: {
            page: 0,
            page_size: 0,
            total_pages: 0,
            total_items: 0
        }
    },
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
        changeNewChatStatus: (state, action: PayloadAction<boolean>) => {
            state.NEW_CHAT_MESSAGE = action.payload;
        },
        setActiveChatId: (state, action: PayloadAction<string>) => {
            state.ACTIVE_CHAT_ID = action.payload;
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

        setPostJobList: (state, action: PayloadAction<{
            jobs: JobItem[];
            pagination: Pagination;
        }>) => {
            state.POST_JOB_LIST = action.payload;
        },
        addPostJobList: (state, action: PayloadAction<{
            jobs: JobItem[];
            pagination: Pagination;
        }>) => {
            state.POST_JOB_LIST = {
                ...state.POST_JOB_LIST,
                jobs: [
                    ...state.POST_JOB_LIST.jobs,
                    ...action.payload.jobs
                ],
                pagination: action.payload.pagination || state.POST_JOB_LIST.pagination,
            };
        },

        deletePostJob: (state, action: PayloadAction<string>) => {
            state.POST_JOB_LIST.jobs = state.POST_JOB_LIST.jobs.filter((item) => item.id !== action.payload);
        },
        applyPostJobFromList: (state, action: PayloadAction<string>) => {
            state.POST_JOB_LIST.jobs = state.POST_JOB_LIST.jobs.map((item) =>
                item.id === action.payload ? { ...item, is_interest: true } : item
            );
        },

        markNotificationAsRead: (state, action: PayloadAction<string>) => {
            const notification = state.NOTIFICATION.notifications?.find(
                (item) => item.id === action.payload
            );
            if (notification) {
                notification.is_read = true;
            }
        },
    },
});

export const {
    setNotification,
    addNotification,
    changeNewNotificationStatus,
    changeNewChatStatus,
    setActiveChatId,
    logoutNotificationSlice,
    setComplainsFormList,
    addComplainsFormList,
    setTheFormDetails,
    updateComplianceFormInList,
    setUpcommingAssessment,
    addUpcommingAssessment,
    setPostJobList,
    addPostJobList,
    deletePostJob,
    applyPostJobFromList,
    markNotificationAsRead
} = NotificationSlice.actions;



export default NotificationSlice.reducer;
