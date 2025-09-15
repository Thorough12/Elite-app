import { useRef } from "react";
import { useAppDispatch } from "../../Adapter/Redux/Store/useAppDispatch";
import { useMutation } from "@tanstack/react-query";
import { END_POINTS } from "../constants";
import { apiServices } from "../../Adapter/Axios/axiosService";
import { colorLog } from "../colorLog";
import { errorTypes } from "../../Types/types";
import { ScheduleResponse } from "../../Types/AppointmentSchedule";
import { addMyEmergency, setMyEmergency } from "../../Model/Client/emergencySlice";
import { MyEmergencyResponse } from "../../Types/MyEmergencyType";

export const useToGetMyEmergencySchedule = (accessToken: string) => {
    const dispatch = useAppDispatch();
    const currentPage = useRef(1); // tracks the latest page fetched
  
    const {
      mutate: fetchMyEmergencyList,
      isPending: isFetchingMyEmergencyList,
    } = useMutation({
      mutationKey: [END_POINTS.PENDING_APPOINTMENT],
      mutationFn: async ({ page, limit }: { page: number; limit?: number }): Promise<MyEmergencyResponse> => {
        currentPage.current = page; // store current page
        const queryParams = {
          page: page,
          page_size: limit,
        };
  
        return await apiServices.getCall(
          END_POINTS.MY_EMERGENCY,
          queryParams,
          {
            Authorization: `Bearer ${accessToken}`,
          }
        );
      },
      onSuccess: (data: MyEmergencyResponse) => {
        colorLog.green(data?.data);
  
        if (data?.data?.pagination?.total_pages < currentPage.current) {
          return;
        }
  
        if (data?.data?.pagination?.page > 1) {
          dispatch(addMyEmergency(data?.data));
        } else {
          dispatch(setMyEmergency(data?.data));
        }
      },
      onError: (error: errorTypes) => {
        console.error('Pending appointment fetch failed', error);
      },
    });
  
    return {
      fetchMyEmergencyList,
      isFetchingMyEmergencyList,
      currentPage: currentPage.current, // expose current page
    };
  };
  