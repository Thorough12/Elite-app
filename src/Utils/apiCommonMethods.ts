import {useMutation} from '@tanstack/react-query';
import {useDispatch} from 'react-redux';
import {ErrorMethods} from '../Utils/ErrorHandler'; // update path if different
import {colorLog} from '../Utils/colorLog'; // optional logger
import {END_POINTS} from './constants';
import {apiServices} from '../Adapter/Axios/axiosService';
import {
  SigninUserResponseType,
  UserType,
} from '../Model/Types/AuthTypes';
import {setUser} from '../Model/Auth/authSlice';

export const useFetchUserProfile = (
  onSuccessCallback?: (item: UserType) => void,
) => {
  const dispatch = useDispatch();
  const mutation = useMutation({
    mutationKey: [END_POINTS.GET_USER],
    mutationFn: async (
      token: string,
    ): Promise<SigninUserResponseType> => {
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
