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
import { EvvResponse } from "../Types/AppointmentSchedule";
import { setEvv } from "../Model/Appointment/appointmentSlice";
import { useTranslate } from "../i18n/useTranslate";
import { lngKey } from "../i18n/lngKey";

export const useToClockIn = (accessToken: string) => {
    const dispatch = useDispatch();
    const { translate } = useTranslate();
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
          ToastMessage.TOAST_LONG_BOTTOM(translate(lngKey.ClockInStart))
        },
        onError: (error: errorTypes) => {
          console.error('Upcoming appointment fetch failed', error);
          ErrorMethods.errorHandler(error);
        },
      });
  
    return { doCheckIn, isDoCheckIn};
  };


  export const useToClockOut = (accessToken: string,attendenceId:string) => {
    const { translate } = useTranslate();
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
          ToastMessage.TOAST_LONG_BOTTOM(translate(lngKey.ClockOut))
        },
        onError: (error: errorTypes) => {
          console.error('Clock out failed', error);
          ErrorMethods.errorHandler(error);
        },
      });
  
    return { doCheckOut, isDoCheckOut};
  };

// for getting EVV
export const useGetCaregiverEVV = (
  accessToken: string,
  start_date: string,
  end_date: string
) => {
  const dispatch = useDispatch();

  const {
    mutateAsync: getCaregiverEvv,
    isPending: isFetchingEvv,
  } = useMutation<EvvResponse, errorTypes>({
    mutationKey: [END_POINTS.CAREGIVER_EVV, start_date, end_date],
    mutationFn: async () => {
      const url = `${END_POINTS.CAREGIVER_EVV}?start_date=${start_date}&end_date=${end_date}`;
      return await apiServices.getCall(url, {
        Authorization: `Bearer ${accessToken}`,
      });
    },
    onSuccess: (data: EvvResponse) => {
      colorLog.green(data?.data);

      if (data?.data) {
        dispatch(setEvv({
          evvListData: data?.data,
          start_date,
          end_date,
        }));
      }
    },
    onError: (error: errorTypes) => {
      console.error('❌ EVV API call failed:', error);
      ErrorMethods.errorHandler(error);
    },
  });

  return {
    getCaregiverEvv,
    isFetchingEvv,
  };
};
