import {CommonActions, useNavigation} from '@react-navigation/native';
import {
  AsyncStorageController,
  PersistanceStorageKey,
} from '../AsyncStorage/AsyncStorageController';
import {axiosInstance} from './axiosInstance';
import {Screens} from '../Navigation/screenTypes';
import {
  accessTokenGenerationResponseTypes,
  tokenTypes,
} from '../../Model/Types/AuthTypes';
import {useMutation} from '@tanstack/react-query';
import {ApiQueryKeys} from '../TanstackQuery/ApiQueryKeys';
import {apiServices} from './axiosService';
import {errorTypes} from '../../Model/Types/types';
import {ErrorMethods} from '../../Utils/ErrorHandler';
import {ToastMessage} from '../Alert/ToastMessage';
// import { UNAUTHORIZED_USER } from '../../Utils/constants';

type Props = {
  children: string | JSX.Element | JSX.Element[];
};

export const Interceptor = ({children}: Props) => {
  const navigation = useNavigation();
  //login api call
  const {mutate, data} = useMutation({
    mutationKey: [ApiQueryKeys.accessTokenGeneration],
    mutationFn: async (body: {
      refreshToken: string;
    }): Promise<accessTokenGenerationResponseTypes> => {
      return await apiServices.postCall('/auth/refresh-token', body);
    },
    onSuccess: async (data: accessTokenGenerationResponseTypes) => {
      await AsyncStorageController.SET_DATA(
        PersistanceStorageKey.TOKEN,
        data.data,
      );
    },
    onError: (error: errorTypes) => {
      ErrorMethods.errorHandler(error);
      navigation.dispatch(
        CommonActions.reset({
          index: 1,
          routes: [{name: Screens.Splash}], // need to change to login screen
        }),
      );
      ToastMessage.TOAST_SHORT_BOTTOM('Session Expired');
    },
  });

  axiosInstance.interceptors.request.use(
    async config => {
      const storeToken: tokenTypes | undefined =
        await AsyncStorageController.GET_DATA(PersistanceStorageKey.TOKEN);

      if (storeToken) {
        config.headers.Authorization = `Bearer ${storeToken.access_token}`;
      }
      return config;
    },
    error => {
      return Promise.reject(error);
    },
  );

  axiosInstance.interceptors.response.use(
    response => {
      return response;
    },
    async error => {
      const originalConfig = error.config;
      if (
        error.response &&
        error.response.status === 401 &&
        !originalConfig._retry
      ) {
        const storeToken: tokenTypes | undefined =
          await AsyncStorageController.GET_DATA(PersistanceStorageKey.TOKEN);

        if (storeToken) {
          mutate({refreshToken: storeToken?.refresh_token});
          if (data) {
            originalConfig.headers.Authorization = `Bearer ${data.data.access_token}`;
          }
        }

        return axiosInstance(originalConfig);
      }
      return Promise.reject(error);
    },
  );

  return children;
};
