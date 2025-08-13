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
import { setAllCourses, setCourseDetails, setOngoingCourses, setPopularCourses, setCourseCategories, setSearchResults, clearSearchResults, appendSearchResults, appendPopularCourses, appendAllCourses } from '../Model/TrainingModule/trainingSlice';
import { AllCourseData, AllCoursesResponse, CourseDetailsResponse, OngoingCoursesResponse, Course, Pagination } from '../Types/TrainingType';

// Add type for popular courses response
export interface PopularCoursesResponse {
    sucess: boolean;
    message: string;
    data: {
        popular_courses: Course[];
        pagination: Pagination;
    };
}

// Add type for course categories response
export interface CourseCategory {
    id: string;
    course_category: string;
    agency_id: string;
    agency_name: string;
}

export interface CourseCategoriesResponse {
    sucess: boolean;
    message: string;
    data: CourseCategory[];


}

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
                dispatch(appendAllCourses(data?.data?.courses));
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

export const useSearchCourses = (accessToken: string) => {
    const dispatch = useDispatch();
    const currentPage = useRef(1); // tracks the latest page fetched

    const {
        mutate: searchCourses,
        isPending: searchCoursesPending,
    } = useMutation({
        mutationKey: [END_POINTS.ALL_COURSES],
        mutationFn: async ({ page, limit, course_category, name }: { page: number; limit?: number, course_category?: string, name?: string, }): Promise<AllCourseData> => {
            currentPage.current = page; // store current page
            const queryParams = {
                page: page,
                page_size: limit,
                course_category: course_category,
                name: name,
            };

            colorLog.green('queryParams', queryParams);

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

            // For search results, replace data for first page, append for subsequent pages
            if (data?.data?.pagination?.page === 1) {
                dispatch(setSearchResults(data?.data?.courses));
            } else {
                // For pagination, append to existing results
                dispatch(appendSearchResults(data?.data?.courses));
            }
        },
        onError: (error: errorTypes) => {
            console.error('Search courses failed', error);
        },
    });

    return {
        searchCourses,
        searchCoursesPending,
        currentPage: currentPage.current, // expose current page
    };
};

export const useGetOngoingCourses = (accessToken: string) => {
    const dispatch = useDispatch();
    const currentPage = useRef(1); // tracks the latest page fetched

    const {
        mutate: getOngoingCourses,
        isPending: ongoingCoursesPending,
    } = useMutation({
        mutationKey: [END_POINTS.GET_ONGOING_COURSES],
        mutationFn: async ({ page, limit }: { page: number; limit?: number }): Promise<OngoingCoursesResponse> => {
            currentPage.current = page; // store current page
            const queryParams = {
                page: page,
                page_size: limit,
            };

            return await apiServices.getCall(
                END_POINTS.GET_ONGOING_COURSES,
                queryParams,
                {
                    Authorization: `Bearer ${accessToken}`,
                }
            );
        },
        onSuccess: (data: OngoingCoursesResponse) => {
            colorLog.green('ongoing courses', data);

            if (data?.data?.pagination?.total_pages < currentPage.current) {
                return;
            }

            if (data?.data?.pagination?.page > 1) {
                dispatch(setOngoingCourses(data?.data));
            } else {
                dispatch(setOngoingCourses(data?.data));
            }
        },
        onError: (error: errorTypes) => {
            console.error('Pending appointment fetch failed', error);
        },
    });

    return {
        getOngoingCourses,
        ongoingCoursesPending,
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
            colorLog.green('Popular courses details', data);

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
                {}, // empty request body
                {
                    headers: {
                        Authorization: `Bearer ${accessToken}`,
                    }
                }
            );
        },
        onSuccess: (data: any) => {
            colorLog.green(data);
        },
        onError: (error: errorTypes) => {
            console.error('Error marking video as watched:', error);
        },
    });

    return { endVideoWatch, isEndingVideo };
};

//  data: {
//     course_id: string,
//     agency_id: string
// }

export const useCreateCertificate = (accessToken: string) => {
    const {
        mutateAsync: createCertificate, // this returns a Promise
        isPending: isCreatingCertificate,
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

    return { createCertificate, isCreatingCertificate };
};

export const useGetPopularCourses = (accessToken: string) => {
    const dispatch = useDispatch();
    const currentPage = useRef(1); // tracks the latest page fetched

    const {
        mutate: getPopularCourses,
        isPending: popularCoursesPending,
    } = useMutation({
        mutationKey: [END_POINTS.GET_POPULAR_COURSES],
        mutationFn: async ({ page, limit }: { page: number; limit?: number }): Promise<PopularCoursesResponse> => {
            currentPage.current = page; // store current page
            const queryParams = {
                page: page,
                page_size: limit,
            };

            return await apiServices.getCall(
                END_POINTS.GET_POPULAR_COURSES,
                queryParams,
                {
                    Authorization: `Bearer ${accessToken}`,
                }
            );
        },
        onSuccess: (data: PopularCoursesResponse) => {
            colorLog.green('popular courses', data);
            console.log('Popular courses API response:', data);

            if (data?.data?.pagination?.page === 1) {
                // For first page, replace the data
                dispatch(setPopularCourses({
                    courses: data?.data.popular_courses,
                    pagination: data?.data.pagination
                }));
            } else {
                // For subsequent pages, append the data
                dispatch(appendPopularCourses(data?.data.popular_courses));
            }
        },
        onError: (error: errorTypes) => {
            console.error('Popular courses fetch failed', error);
            console.log('Popular courses error details:', error);
        },
    });

    return {
        getPopularCourses,
        popularCoursesPending,
        currentPage: currentPage.current, // expose current page
    };
};

export const useGetCourseCategories = (accessToken: string) => {
    const dispatch = useDispatch();

    const {
        mutate: getCourseCategories,
        isPending: courseCategoriesPending,
    } = useMutation({
        mutationKey: [END_POINTS.GET_COURSE_CATEGORIES],
        mutationFn: async (): Promise<CourseCategoriesResponse> => {
            // const queryParams = {
            //     page: page,
            //     page_size: limit,
            // };

            return await apiServices.getCall(
                END_POINTS.GET_COURSE_CATEGORIES,
                {
                    Authorization: `Bearer ${accessToken}`,
                }
            );
        },
        onSuccess: (data: CourseCategoriesResponse) => {
            colorLog.green('course categories', data);
            console.log('Course categories API response:', data);

            if (data?.sucess) {
                // Always add 'All' at index 0
                const allItem = { id: 'all', course_category: 'All', agency_id: '', agency_name: '' };
                const categoriesWithAll = [allItem, ...(data?.data || [])];
                dispatch(setCourseCategories(categoriesWithAll));
            }
        },
        onError: (error: errorTypes) => {
            console.error('Course categories fetch failed', error);
            console.log('Course categories error details:', error);
        },
    });

    return {
        getCourseCategories,
        courseCategoriesPending,
    };
};


