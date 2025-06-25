import { useMutation } from "@tanstack/react-query";
import { useDispatch } from "react-redux";
import { END_POINTS } from "../constants";
import { apiServices } from "../../Adapter/Axios/axiosService";
import { colorLog } from "../colorLog";
import { errorTypes } from "../../Types/types";
import { setCarePlans } from "../../Model/Client/dashboardSlice";
import { useRef } from "react";

export const useGetServices = (accessToken: string) => {
    const dispatch = useDispatch();
    const currentPage = useRef(1)
    const {
        mutate: fetchServices,
        isPending: isFetchingService,
    } = useMutation({
        mutationKey: [END_POINTS.SERVICES],
        mutationFn: async ({ page, limit, care_plan }: { page: number; limit?: number, care_plan: string }): Promise<any> => {
            currentPage.current = page
            const queryParams = {
                ...(care_plan !== '' && { care_plan: care_plan }),
                page: page,
                page_size: limit,
            };

            return await apiServices.getCall(
                END_POINTS.SERVICES,
                queryParams,
                {
                    Authorization: `Bearer ${accessToken}`,
                }
            );
        },
        onSuccess: (data: any) => {
            colorLog.green(data?.data);
            dispatch(setCarePlans(data.data))

        },
        onError: (error: errorTypes) => {
            console.error('Pending appointment fetch failed', error);
        },
    });

    return {
        fetchServices,
        isFetchingService,
        currentPageNumber:currentPage.current

    };
};