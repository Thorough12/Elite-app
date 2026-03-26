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
import { errorTypes } from '../Types/types';
import { useRef } from 'react';
import { setServices } from '../Model/MasterData/MasterDataSlice';
import { addNotification, setNotification, markNotificationAsRead } from '../Model/Notification/notificationSlice';
import { NotificationResponse } from '../Types/NotificationType';
import { ToastMessage } from '../Adapter/Alert/ToastMessage';

export const useFetchUserProfile = (
  onSuccessCallback?: (item: UserType) => void,
) => {
  const dispatch = useDispatch();
  const mutation = useMutation({
    mutationKey: [END_POINTS.GET_USER],
    mutationFn: async (
      token: string,
    ): Promise<SigninUserResponseType> => {
      console.log('token', token)
      return await apiServices.getCall(
        END_POINTS.GET_USER,
        {},
        {
          Authorization: `Bearer ${token}`,
        },
      );
    },
    onSuccess: (data: SigninUserResponseType) => {
      colorLog.green(data);
      dispatch(setUser(data.data));

      onSuccessCallback?.(data.data);
    },
    onError: (error: any) => {
      colorLog.red(error);
      ErrorMethods.errorHandler(error);
    },
  });

  return mutation;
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


export const useHelpSupport = (accessToken: string) => {
  const {
    mutateAsync: submitHelpSupport, // this returns a Promise
    isPending: isSubmittingSupport,
  } = useMutation({
    mutationKey: [END_POINTS.HELP_SUPPORT],
    mutationFn: async (payload: { subject: string; description: string }): Promise<any> => {
      return await apiServices.postCall(
        END_POINTS.HELP_SUPPORT,
        payload,
        {
          Authorization: `Bearer ${accessToken}`,
        }
      );
    },
    onSuccess: (data: any) => {
      colorLog.green('Help support request submitted successfully', data);
    },
    onError: (error: errorTypes) => {
      console.error('Help support request failed', error);
    },
  });

  return { submitHelpSupport, isSubmittingSupport };
};

export const useReadNotification = (accessToken: string) => {
  const dispatch = useDispatch();

  const {
    mutate: readNotification,
    isPending: isReadingNotification,
  } = useMutation({
    mutationKey: ['READ_NOTIFICATION'],
    mutationFn: async (notificationId: string): Promise<any> => {
      return await apiServices.patchCall(
        `${END_POINTS.READ_NOTIFICATION}/${notificationId}`,
        {},
        {},
        {
          Authorization: `Bearer ${accessToken}`,
        }
      );
    },
    onSuccess: (_data: any, notificationId: string) => {
      colorLog.green('Notification marked as read', notificationId);
      dispatch(markNotificationAsRead(notificationId));
    },
    onError: (error: errorTypes) => {
      console.error('Read notification failed', error);
    },
  });

  return { readNotification, isReadingNotification };
};
