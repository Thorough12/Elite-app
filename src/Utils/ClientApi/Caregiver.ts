import { useMutation } from "@tanstack/react-query";
import { useDispatch } from "react-redux";
import { END_POINTS } from "../constants";
import { apiServices } from "../../Adapter/Axios/axiosService";
import { colorLog } from "../colorLog";
import { errorTypes } from "../../Types/types";
import { addCaregiver, addScheduleCaregiver, setCaregiver, setDashboardCaregiver, setCarePlans, setScheduleCaregiver } from "../../Model/Client/dashboardSlice";
import { useRef } from "react";

export const useGetCaregiver = (accessToken: string) => {
    const dispatch = useDispatch();
    const currentPage = useRef(1)
    const {
        mutate: fetchCaregiver,
        isPending: isFetchingCaregiver,
    } = useMutation({
        mutationKey: [END_POINTS.CAREGIVER],
        mutationFn: async ({ page, limit, name, service_id }: { page: number; limit?: number, name: string, service_id: string }): Promise<any> => {
            currentPage.current = page


            const queryParams = {
                ...(name !== '' && { name: name }),
                ...(service_id !== '' && { service_id: service_id }),
                page: page,
                page_size: limit,
            };

            console.log('queryParams', queryParams)
            return await apiServices.getCall(
                END_POINTS.CAREGIVER,
                queryParams,
                {
                    Authorization: `Bearer ${accessToken}`,
                }
            );
        },
        onSuccess: (data: any) => {
            colorLog.green(data?.data);

            if (data?.data?.pagination?.page > 1) {
                dispatch(addCaregiver(data?.data)); // set into redux
            } else {
                dispatch(setCaregiver(data?.data)); // set into redux
            }
        },
        onError: (error: errorTypes) => {
            console.error('Pending appointment fetch failed', error);
        },
    });

    return {
        fetchCaregiver,
        isFetchingCaregiver,
        currentPageNumber: currentPage.current

    };
};


export const useGetDashboardCaregiver = (accessToken: string) => {
    const dispatch = useDispatch();
    const {
        mutate: fetchDashboardCaregiver,
        isPending: isFetchingDashboardCaregiver,
    } = useMutation({
        mutationKey: ['DASHBOARD_CAREGIVER'],
        mutationFn: async ({ page, limit }: { page: number; limit?: number }): Promise<any> => {
            const queryParams = {
                page: page,
                page_size: limit,
            };

            return await apiServices.getCall(
                END_POINTS.CAREGIVER,
                queryParams,
                {
                    Authorization: `Bearer ${accessToken}`,
                }
            );
        },
        onSuccess: (data: any) => {
            colorLog.green('Dashboard caregiver', data?.data);
            dispatch(setDashboardCaregiver(data?.data));
        },
        onError: (error: errorTypes) => {
            console.error('Dashboard caregiver fetch failed', error);
        },
    });

    return {
        fetchDashboardCaregiver,
        isFetchingDashboardCaregiver,
    };
};


export const useGetScheduleCaregiver = (accessToken: string) => {
    const dispatch = useDispatch();
    const currentPage = useRef(1)
    const {
        mutate: fetchScheduleCaregiver,
        isPending: isFetchingScheduleCaregiver,
    } = useMutation({
        mutationKey: [END_POINTS.SCHEDULE_CAREGIVER],
        mutationFn: async ({ page, limit, schedule_status }: { page: number; limit?: number, schedule_status: string }): Promise<any> => {
            currentPage.current = page
            const queryParams = {
                ...(schedule_status !== '' && { schedule_status: schedule_status }),
                page: page,
                page_size: limit,
            };

            return await apiServices.getCall(
                END_POINTS.SCHEDULE_CAREGIVER,
                queryParams,
                {
                    Authorization: `Bearer ${accessToken}`,
                }
            );
        },
        onSuccess: (data: any) => {
            colorLog.green('View schedule caregiver', data?.data);

            if (data?.data?.pagination?.page > 1) {
                dispatch(addScheduleCaregiver(data?.data)); // set into redux
            } else {
                dispatch(setScheduleCaregiver(data?.data)); // set into redux
            }
        },
        onError: (error: errorTypes) => {
            console.error('Pending appointment fetch failed', error);
        },
    });

    return {
        fetchScheduleCaregiver,
        isFetchingScheduleCaregiver,
        currentPageNumber: currentPage.current

    };
};



