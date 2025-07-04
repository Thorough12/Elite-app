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
import { setCertificates, setUser } from '../Model/Auth/authSlice';
import { ScheduleResponse } from '../Types/AppointmentSchedule';
import { errorTypes } from '../Types/types';
import { addCompleteAppointment, addNewAppointment, addOngoingAppointment, addUpcomingAppointment, setCompleteAppointment, setNewAppointment, setOngoingAppointment, setUpcomingAppointment } from '../Model/Appointment/appointmentSlice';
import { useRef } from 'react';
import { RescheduleRequest } from '../Types/Schedule';
import { setServices } from '../Model/MasterData/MasterDataSlice';
import { addNotification, setNotification } from '../Model/Notification/notificationSlice';
import { NotificationResponse } from '../Types/NotificationType';

export const useFetchUserProfile = (
  onSuccessCallback?: (item: UserType) => void,
) => {
  const dispatch = useDispatch();
  const mutation = useMutation({
    mutationKey: [END_POINTS.GET_USER],
    mutationFn: async (
      token: string,
    ): Promise<SigninUserResponseType> => {
      console.log('token',token)
      return await apiServices.getCall(
        END_POINTS.GET_USER,
        {},
        {
          Authorization: `Bearer ${token}`,
        },
      );
    },
    onSuccess: (data: SigninUserResponseType) => {
      colorLog.green(data.data);
      dispatch(setUser(data.data));
      
      onSuccessCallback?.(data.data);
    },
    onError: (error: any) => {
      ErrorMethods.errorHandler(error);
    },
  });

  return mutation;
};


export const usePendingAppointments = (accessToken: string) => {
  const dispatch = useDispatch();
  const currentPage = useRef(1); // tracks the latest page fetched

  const {
    mutate: fetchPendingAppointments,
    isPending: isFetchingPendingAppointments,
  } = useMutation({
    mutationKey: [END_POINTS.PENDING_APPOINTMENT],
    mutationFn: async ({ page, limit }: { page: number; limit?: number }): Promise<ScheduleResponse> => {
      currentPage.current = page; // store current page
      const queryParams = {
        page: page,
        page_size: limit,
      };

      return await apiServices.getCall(
        END_POINTS.PENDING_APPOINTMENT,
        queryParams,
        {
          Authorization: `Bearer ${accessToken}`,
        }
      );
    },
    onSuccess: (data: ScheduleResponse) => {
      colorLog.green(data?.data);

      if (data?.data?.pagination?.total_pages < currentPage.current) {
        return;
      }

      if (data?.data?.pagination?.page > 1) {
        dispatch(addNewAppointment(data?.data));
      } else {
        dispatch(setNewAppointment(data?.data));
      }
    },
    onError: (error: errorTypes) => {
      console.error('Pending appointment fetch failed', error);
    },
  });

  return {
    fetchPendingAppointments,
    isFetchingPendingAppointments,
    currentPage: currentPage.current, // expose current page
  };
};


export const useUpcomingAppointments = (accessToken: string) => {
  const dispatch = useDispatch();
  const currentPage = useRef(1); // tracks the latest page fetched

  const {
    mutate: fetchUpcomingAppointments,
    isPending: isFetchingUpcomingAppointments,
  } = useMutation({
    mutationKey: [END_POINTS.UPCOMING_APPOINTMENT],
    mutationFn: async ({ page, limit }: { page: number; limit?: number }): Promise<ScheduleResponse> => {
      currentPage.current = page; // store current page
      const queryParams = {
        page: page,
        page_size: limit,
      };

      colorLog.green(queryParams);

      return await apiServices.getCall(
        END_POINTS.UPCOMING_APPOINTMENT,
        queryParams,
        {
          Authorization: `Bearer ${accessToken}`,
        }
      );
    },
    onSuccess: (data: ScheduleResponse) => {
      colorLog.green(data?.data);

      if (data?.data?.pagination?.total_pages < currentPage.current) {
        return;
      }

      if (data?.data?.pagination?.page > 1) {
        dispatch(addUpcomingAppointment(data?.data)); // set into redux
      } else {
        dispatch(setUpcomingAppointment(data?.data)); // set into redux
      }
    },
    onError: (error: errorTypes) => {
      console.error('Upcoming appointment fetch failed', error);
    },
  });

  return { fetchUpcomingAppointments, isFetchingUpcomingAppointments, currentPage: currentPage.current, };
};


export const useCompleteAppointments = (accessToken: string) => {
  const dispatch = useDispatch();
  const currentPage = useRef(1); // tracks the latest page fetched

  const {
    mutate: fetchCompleteAppointments,
    isPending: isFetchingCompleteAppointments,
  } = useMutation({
    mutationKey: [END_POINTS.FINISHED_APPOINTMENT],
    mutationFn: async ({ page, limit }: { page: number; limit?: number }): Promise<ScheduleResponse> => {
      currentPage.current = page; // store current page
      const queryParams = {
        page: page,
        page_size: limit,
      };

      colorLog.green(queryParams);

      return await apiServices.getCall(
        END_POINTS.FINISHED_APPOINTMENT,
        queryParams,
        {
          Authorization: `Bearer ${accessToken}`,
        }
      );
    },
    onSuccess: (data: ScheduleResponse) => {
      colorLog.green(data?.data);

      if (data?.data?.pagination?.total_pages < currentPage.current) {
        return;
      }

      if (data?.data?.pagination?.page > 1) {
        dispatch(addCompleteAppointment(data?.data)); // set into redux
      } else {
        dispatch(setCompleteAppointment(data?.data)); // set into redux
      }
    },
    onError: (error: errorTypes) => {
      console.error('Complete appointment fetch failed', error);
    },
  });

  return { fetchCompleteAppointments, isFetchingCompleteAppointments, currentPage: currentPage.current, };
};

export const useScheduleAcceptOrRejectAPI = (accessToken: string) => {
  const {
    mutateAsync: scheduleAcceptOrReject, // this returns a Promise
    isPending: isAcceptingOrRejecting,
  } = useMutation({
    mutationKey: [END_POINTS.CHANGE_SCHEDULE],
    mutationFn: async ({
      scheduleId,
      body,
    }: {
      scheduleId: string;
      body: RescheduleRequest;
    }): Promise<ScheduleResponse> => {
      return await apiServices.patchCall(
        END_POINTS.CHANGE_SCHEDULE + scheduleId,
        body,
        {
          Authorization: `Bearer ${accessToken}`,
        }
      );
    },
    onSuccess: (data: ScheduleResponse) => {
      colorLog.green(data?.data);
    },
    onError: (error: errorTypes) => {
      console.error('Schedule accept or reject failed', error);
    },
  });

  return { scheduleAcceptOrReject, isAcceptingOrRejecting };
};



export const useGetMyCertificates = (accessToken: string) => {
  const dispatch = useDispatch();
  // const currentPage = useRef(1); // tracks the latest page fetched

  const {
    mutate: getMyCertificates,
    isPending: certificateLoding,
  } = useMutation({
    mutationKey: [END_POINTS.GET_MY_CERTIFICATES],
    mutationFn: async (): Promise<any> => {


      return await apiServices.getCall(
        END_POINTS.GET_MY_CERTIFICATES,

        {
          Authorization: `Bearer ${accessToken}`,
        }
      );
    },
    onSuccess: (data: any) => {
      colorLog.green(data);
      dispatch(setCertificates(data?.data?.certificates));
    },
    onError: (error: errorTypes) => {
      console.error('Pending appointment fetch failed', error);
    },
  });

  return {
    getMyCertificates,
    certificateLoding,
  };
};


export const useOngoingAppointments = (accessToken: string) => {
  const dispatch = useDispatch();
  const currentPage = useRef(1); // tracks the latest page fetched

  const {
    mutate: fetchOngoingAppointments,
    isPending: isFetchingOngoingAppointments,
  } = useMutation({
    mutationKey: [END_POINTS.ON_GOING_APPOINTMENT],
    mutationFn: async ({ page, limit }: { page: number; limit?: number }): Promise<ScheduleResponse> => {
      currentPage.current = page; // store current page
      const queryParams = {
        page: page,
        page_size: limit,
      };

      colorLog.green(queryParams);

      return await apiServices.getCall(
        END_POINTS.ON_GOING_APPOINTMENT,
        queryParams,
        {
          Authorization: `Bearer ${accessToken}`,
        }
      );
    },
    onSuccess: (data: ScheduleResponse) => {
      colorLog.green(data?.data);

      if (data?.data?.pagination?.total_pages < currentPage.current) {
        return;
      }

      if (data?.data?.pagination?.page > 1) {
        dispatch(addOngoingAppointment(data?.data)); // set into redux
      } else {
        dispatch(setOngoingAppointment(data?.data)); // set into redux
      }
    },
    onError: (error: errorTypes) => {
      console.error('Upcoming appointment fetch failed', error);
    },
  });

  return { fetchOngoingAppointments, isFetchingOngoingAppointments, currentPage: currentPage.current, };
};




export const useFetchServices = () => {
  const dispatch = useDispatch();
  const mutation = useMutation({
    mutationKey: [END_POINTS.GET_SERVICES],
    mutationFn: async (): Promise<any> => {
   
      return await apiServices.getCall(
        END_POINTS.GET_SERVICES,
        {},
        {},
      );
    },
    onSuccess: (data: any) => {
      colorLog.green(data.data);
      dispatch(setServices(data.data));
    },
    onError: (error: any) => {
      ErrorMethods.errorHandler(error);
    },
  });

  return mutation;
};



export const useNotification = (accessToken: string) => {
  const dispatch = useDispatch();
  const currentPage = useRef(1); // tracks the latest page fetched

  const {
    mutate: fetchNotification,
    isPending: isFetchingNotification,
  } = useMutation({
    mutationKey: [END_POINTS.GET_NOTIFICATION],
    mutationFn: async ({ page, limit }: { page: number; limit?: number }): Promise<NotificationResponse> => {
      currentPage.current = page; // store current page
      const queryParams = {
        page: page,
        page_size: limit,
      };

      colorLog.green(queryParams);

      return await apiServices.getCall(
        END_POINTS.GET_NOTIFICATION,
        queryParams,
        {
          Authorization: `Bearer ${accessToken}`,
        }
      );
    },
    onSuccess: (data: NotificationResponse) => {
      colorLog.green(data?.data);

      if (data?.data?.pagination?.total_pages < currentPage.current) {
        return;
      }

      if (data?.data?.pagination?.page > 1) {
        dispatch(addNotification(data?.data)); // set into redux
      } else {
        dispatch(setNotification(data?.data)); // set into redux
      }
    },
    onError: (error: errorTypes) => {
      console.error('Upcoming appointment fetch failed', error);
    },
  });

  return { fetchNotification, isFetchingNotification, currentPage: currentPage.current, };
};
