import { useMutation } from "@tanstack/react-query";
import { useRef } from "react";
import { useDispatch } from "react-redux";
import { FormResponse } from "../Types/ComplainsFormType";
import { END_POINTS } from "./constants";
import { colorLog } from "./colorLog";
import { apiServices } from "../Adapter/Axios/axiosService";
import { errorTypes } from "../Types/types";
import { addComplainsFormList, setComplainsFormList } from "../Model/Notification/notificationSlice";
import { ToastMessage } from "../Adapter/Alert/ToastMessage";
import { ErrorMethods } from "./ErrorHandler";

export const useToClockIn = (accessToken: string) => {
    const dispatch = useDispatch();
  
    const {
        mutateAsync: doCheckIn,
        isPending: isDoCheckIn,
      } = useMutation({
        mutationKey: [END_POINTS.CHECK_IN],
        mutationFn: async ({ body }: { body: any }): Promise<FormResponse> => {
          return await apiServices.postCall(
            END_POINTS.CHECK_IN,
            body,
            {},
            {
              Authorization: `Bearer ${accessToken}`,
            }
          );
        },
        onSuccess: (data: FormResponse) => {
          colorLog.green(data?.data);
          ToastMessage.TOAST_LONG_BOTTOM('Clock in start')
        },
        onError: (error: errorTypes) => {
          console.error('Upcoming appointment fetch failed', error);
          ErrorMethods.errorHandler(error);
        },
      });
  
    return { doCheckIn, isDoCheckIn};
  };


  export const useToClockOut = (accessToken: string,attendenceId:string) => {
    const {
        mutateAsync: doCheckOut,
        isPending: isDoCheckOut,
      } = useMutation({
        mutationKey: [`${END_POINTS.CHECK_OUT}${attendenceId}`],
        mutationFn: async ({ body }: { body: any }): Promise<FormResponse> => {
          return await apiServices.postCall(
            `${END_POINTS.CHECK_OUT}${attendenceId}`,
            body,
            {},
            {
              Authorization: `Bearer ${accessToken}`,
            }
          );
        },
        onSuccess: (data: FormResponse) => {
          colorLog.green(data?.data);
          ToastMessage.TOAST_LONG_BOTTOM('Clock Out')
        },
        onError: (error: errorTypes) => {
          console.error('Clock out failed', error);
          ErrorMethods.errorHandler(error);
        },
      });
  
    return { doCheckOut, isDoCheckOut};
  };