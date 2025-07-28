import { useMutation } from '@tanstack/react-query';
import { useDispatch } from 'react-redux';
import { colorLog } from '../Utils/colorLog'; // optional logger
import { END_POINTS } from './constants';
import { apiServices } from '../Adapter/Axios/axiosService';
import { ScheduleResponse } from '../Types/AppointmentSchedule';
import { errorTypes } from '../Types/types';
import { addCompleteAppointment, addEmergencyAppointment, addEvv, addNewAppointment, addOngoingAppointment, addOpenShiftAppointment, addUpcomingAppointment, setCompleteAppointment, setEmergencyAppointment, setNewAppointment, setOngoingAppointment, setOpenShiftAppointment, setUpcomingAppointment } from '../Model/Appointment/appointmentSlice';
import { useRef } from 'react';
import { RescheduleRequest } from '../Types/Schedule';
import { ErrorMethods } from './ErrorHandler';
import { ToastMessage } from '../Adapter/Alert/ToastMessage';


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
      ToastMessage.TOAST_LONG_BOTTOM('Successfully accept appointment.');
    },
    onError: (error: errorTypes) => {
      ErrorMethods.errorHandler(error);
      console.error('Schedule accept or reject failed', error);
    },
  });

  return { scheduleAcceptOrReject, isAcceptingOrRejecting };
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

export const useEmergencyAppointments = (accessToken: string) => {
  const dispatch = useDispatch();
  const currentPage = useRef(1); // tracks the latest page fetched

  const {
    mutate: fetchEmergencyAppointments,
    isPending: isFetchingEmergencyAppointments,
  } = useMutation({
    mutationKey: [END_POINTS.OPEN_SHIFT],
    mutationFn: async ({ page, limit }: { page: number; limit?: number }): Promise<ScheduleResponse> => {
      currentPage.current = page; // store current page
      const queryParams = {
        page: page,
        page_size: limit,
        is_emergency: true
      };

      colorLog.green(queryParams);

      return await apiServices.getCall(
        END_POINTS.OPEN_SHIFT,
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
        dispatch(addEmergencyAppointment(data?.data)); // set into redux
      } else {
        dispatch(setEmergencyAppointment(data?.data)); // set into redux
      }
    },
    onError: (error: errorTypes) => {
      console.error('Upcoming appointment fetch failed', error);
    },
  });

  return { fetchEmergencyAppointments, isFetchingEmergencyAppointments, currentPage: currentPage.current, };
};


export const useOpenAppointments = (accessToken: string) => {
  const dispatch = useDispatch();
  const currentPage = useRef(1); // tracks the latest page fetched

  const {
    mutate: fetchOpenAppointments,
    isPending: isFetchingOpenAppointments,
  } = useMutation({
    mutationKey: [END_POINTS.OPEN_SHIFT],
    mutationFn: async ({ page, limit }: { page: number; limit?: number }): Promise<ScheduleResponse> => {
      currentPage.current = page; // store current page
      const queryParams = {
        page: page,
        page_size: limit,
      };

      colorLog.green(queryParams);

      return await apiServices.getCall(
        END_POINTS.OPEN_SHIFT,
        queryParams,
        {
          Authorization: `Bearer ${accessToken}`,
        }
      );
    },
    onSuccess: (data: ScheduleResponse) => {
      colorLog.green('fetch open shift', data?.data);

      if (data?.data?.pagination?.total_pages < currentPage.current) {
        return;
      }

      if (data?.data?.pagination?.page > 1) {
        dispatch(addOpenShiftAppointment(data?.data)); // set into redux
      } else {
        dispatch(setOpenShiftAppointment(data?.data)); // set into redux
      }
    },
    onError: (error: errorTypes) => {
      console.error('Upcoming appointment fetch failed', error);
    },
  });

  return { fetchOpenAppointments, isFetchingOpenAppointments, currentPage: currentPage.current, };
};

interface GetCaregiverEvvParams {
  accessToken: string;
  start_date: string;
  end_date: string;
  body: RescheduleRequest;
}

// for getting EVV
export const useGetCaregiverEVV = () => {
  const dispatch = useDispatch();
  const currentPage = useRef(1);

  const {
    mutateAsync: getCaregiverEvv,
    isPending: isFetchingCaregiver,
  } = useMutation<ScheduleResponse, errorTypes, GetCaregiverEvvParams>({
    mutationKey: [END_POINTS.CAREGIVER_EVV],
    mutationFn: async ({ accessToken, start_date, end_date, body }) => {
      const url = `${END_POINTS.CAREGIVER_EVV}?start_date=${start_date}&end_date=${end_date}`;

      return await apiServices.patchCall(url, body, {
        Authorization: `Bearer ${accessToken}`,
      });
    },
    onSuccess: (data: any) => {
      colorLog.green(data?.data);

      if (data?.data) {
        dispatch(addEvv(data?.data));
      }
    },
    onError: (error) => {
      ErrorMethods.errorHandler(error);
      console.error('❌ EVV API call failed:', error);
    },
  });

  return {
    getCaregiverEvv,
    isFetchingCaregiver,
    currentPageNumber: currentPage.current,
  };
};
