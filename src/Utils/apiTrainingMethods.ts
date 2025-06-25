import { useMutation } from '@tanstack/react-query';
import { useDispatch } from 'react-redux';
import { ErrorMethods } from '../Utils/ErrorHandler'; // update path if different
import { colorLog } from '../Utils/colorLog'; // optional logger
import { END_POINTS } from './constants';
import { apiServices } from '../Adapter/Axios/axiosService';
import {
    SigninUserResponseType,
    UserType,
} from '../Types/AuthTypes';
import { setUser } from '../Model/Auth/authSlice';
import { ScheduleResponse } from '../Types/AppointmentSchedule';
import { errorTypes } from '../Types/types';
import { addNewAppointment, addUpcomingAppointment, setNewAppointment, setUpcomingAppointment } from '../Model/Appointment/appointmentSlice';
import { useRef } from 'react';
import { RescheduleRequest } from '../Types/Schedule';
import { setAllCourses, setCourseDetails } from '../Model/TrainingModule/trainingSlice';
import { AllCourseData, AllCoursesResponse, CourseDetailsResponse } from '../Types/TrainingType';





export const useGetAllCourses = (accessToken: string) => {
    const dispatch = useDispatch();
    const currentPage = useRef(1); // tracks the latest page fetched

    const {
        mutate: fetchAllCourses,
        isPending: allCoursesPending,
    } = useMutation({
        mutationKey: [END_POINTS.ALL_COURSES],
        mutationFn: async ({ page, limit }: { page: number; limit?: number }): Promise<AllCourseData> => {
            currentPage.current = page; // store current page
            const queryParams = {
                page: page,
                page_size: limit,
            };

            return await apiServices.getCall(
                END_POINTS.ALL_COURSES,
                queryParams,
                {
                    Authorization: `Bearer ${accessToken}`,
                }
            );
        },
        onSuccess: (data: AllCourseData) => {
            colorLog.green(data);

            if (data?.data?.pagination?.total_pages < currentPage.current) {
                return;
            }

            if (data?.data?.pagination?.page > 1) {
                dispatch(setAllCourses(data?.data?.courses));
            } else {
                dispatch(setAllCourses(data?.data?.courses));
            }
        },
        onError: (error: errorTypes) => {
            console.error('Pending appointment fetch failed', error);
        },
    });

    return {
        fetchAllCourses,
        allCoursesPending,
        currentPage: currentPage.current, // expose current page
    };
};


export const useGetCourseDetails = (accessToken: string, courseId: string) => {
    const dispatch = useDispatch();

    colorLog.green('Course ID', courseId);


    const {
        mutate: fetchCourseDetails,
        isPending: pendingCourseDetails,
    } = useMutation({
        mutationKey: [`${END_POINTS.GET_COURSE_DETAILS}/${courseId}`],
        mutationFn: async (): Promise<CourseDetailsResponse> => {


            return await apiServices.getCall(
                `${END_POINTS.GET_COURSE_DETAILS}/${courseId}`,
                {
                    Authorization: `Bearer ${accessToken}`,
                }
            );
        },
        onSuccess: (data: CourseDetailsResponse) => {
            colorLog.green('Course details', data);

            if (data?.sucess) {
                dispatch(setCourseDetails(data?.data));
            }

            // if (data?.data?.pagination?.total_pages < currentPage.current) {
            //     return;
            // }

            // if (data?.data?.pagination?.page > 1) {
            //     dispatch(setAllCourses(data?.data?.courses));
            // } else {
            //     dispatch(setAllCourses(data?.data?.courses));
            // }
        },
        onError: (error: errorTypes) => {
            console.error('Pending appointment fetch failed', error);
        },
    });

    return {
        fetchCourseDetails,
        pendingCourseDetails // expose current page
    };
}


export const useStartVideo = (accessToken: string, videoId: string) => {
    const {
        mutateAsync: startVideoWatch, // this returns a Promise
        isPending: isStartingVideo,
    } = useMutation({
        mutationKey: [`${END_POINTS.START_VIDEO}/${videoId}/start`],
        mutationFn: async (): Promise<any> => {
            return await apiServices.postCall(
                `${END_POINTS.START_VIDEO}/${videoId}/start`,
                {},
                {
                    Authorization: `Bearer ${accessToken}`,
                }
            );
        },
        onSuccess: (data: any) => {
            colorLog.green(data);
        },
        onError: (error: errorTypes) => {
            console.error('start a video failed', error);
        },
    });

    return { startVideoWatch, isStartingVideo };
};


// {{global_url}}/agency/videos/0f2c8178-2543-4d9a-ba3f-8934b9cd9cda/mark-watched

export const useEndVideo = (accessToken: string, videoId: string) => {
    const {
        mutateAsync: endVideoWatch, // this returns a Promise
        isPending: isEndingVideo,
    } = useMutation({
        mutationKey: [`${END_POINTS.END_VIDEO}/${videoId}/mark-watched`],
        mutationFn: async (): Promise<any> => {
            return await apiServices.postCall(
                `${END_POINTS.END_VIDEO}/${videoId}/mark-watched`,
                {
                    Authorization: `Bearer ${accessToken}`,
                }
            );
        },
        onSuccess: (data: any) => {
            colorLog.green(data);
        },
        onError: (error: errorTypes) => {
            console.error('start a mark-watched ', error);
        },
    });

    return { endVideoWatch, isEndingVideo };
};


//  data: {
//     course_id: string,
//     agency_id: string
// }

export const createCertificate = (accessToken: string) => {
    const {
        mutateAsync: endVideoWatch, // this returns a Promise
        isPending: isEndingVideo,
    } = useMutation({
        mutationKey: [`${END_POINTS.CREATE_CERTIFICATE}`],
        mutationFn: async (body: {
            course_id: string,
            agency_id: string
        }): Promise<any> => {
            return await apiServices.postCall(
                `${END_POINTS.CREATE_CERTIFICATE}`,
                body,
                {
                    Authorization: `Bearer ${accessToken}`,
                }
            );
        },
        onSuccess: (data: any) => {
            colorLog.green(data);
        },
        onError: (error: errorTypes) => {
            console.error('start a mark-watched ', error);
        },
    });

    return { endVideoWatch, isEndingVideo };
};





