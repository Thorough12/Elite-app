import { getLanguage } from '../../Utils/utilsMethods';
import {
  AsyncStorageController,
  PersistanceStorageKey,
} from '../AsyncStorage/AsyncStorageController';
import { axiosInstance } from './axiosInstance';

class APIServices {
  private getLngKey = async () => {
    try {
      const lngKey = await AsyncStorageController.GET_DATA(
        PersistanceStorageKey.LANGUAGE,
      );
      console.log('Lng Key : ', lngKey);
      return lngKey;
    } catch (error) {
      throw error;
    }
  };

  //Normal API CALL-----------------------------------------------
  getCall = async <T>(
    endpoint: string,
    params?: Record<string, any>,
    headers: Record<string, any> = {},
  ): Promise<T> => {
    try {
      console.log('endpoint', endpoint);
      console.log('params', params);
      console.log('header', headers);
      const response = await axiosInstance.get<T>(endpoint, {
        headers: {
          ...headers,
          // 'x-lang': await this.getLngKey(),
        },
        params,
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  };
  postCall = async <T, B>(
    endpoint: string,
    body: B,
    params?: Record<string, any>,
    headers: Record<string, any> = {},
  ): Promise<T> => {
    try {
      console.log('endpoint', endpoint);
      console.log('body', JSON.stringify(body));
      console.log('header', headers)
      const response = await axiosInstance.post<T>(endpoint, body, {
        headers: {
          // 'Accept-Language':  getLanguage()?.value,
          ...headers,
        },
        params,
      });
      console.log('response', response);
      return response.data;
    } catch (error) {
      throw error;
    }
  };
  patchCall = async <T, B>(
    endpoint: string,
    body: B,
    params?: Record<string, any>,
    headers: Record<string, any> = {},
  ): Promise<T> => {
    try {
      console.log('endpoint', endpoint);
      console.log('body', JSON.stringify(body));
      const response = await axiosInstance.patch<T>(endpoint, body, {
        headers: {
          // 'x-lang': await this.getLngKey(),
          ...headers,
        },
        params,
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  };
  putCall = async <T, B>(
    endpoint: string,
    body: B,
    params?: Record<string, any>,
  ): Promise<T> => {
    try {
      console.log('endpoint', endpoint);
      console.log('body', JSON.stringify(body));
      const response = await axiosInstance.put<T>(endpoint, body, {
        headers: {
          'x-lang': await this.getLngKey(),
        },
        params,
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  };
  deleteCall = async <T>(
    endpoint: string,
    params?: Record<string, any>,
    headers: Record<string, any> = {},
  ): Promise<T> => {
    try {
      console.log('endpoint', endpoint);
      const response = await axiosInstance.delete<T>(endpoint, {
        headers: {
          // 'x-lang': await this.getLngKey(),
          ...headers,
        },
        params,
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  };

  //Multipart ---------------------------------------------------------------
  postMultipartCall = async <T, B>(
    endpoint: string,
    body: B,
    params?: Record<string, any>,
  ): Promise<T> => {
    try {
      console.log('endpoint', endpoint);
      console.log('body', JSON.stringify(body));
      const response = await axiosInstance.post<T>(endpoint, body, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Accept: 'application/json',
          'x-lang': await this.getLngKey(),
        },
        params,
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  };
  patchMultipartCall = async <T, B>(
    endpoint: string,
    body: B,
    params?: Record<string, any>,
  ): Promise<T> => {
    try {
      console.log('endpoint', endpoint);
      console.log('body', JSON.stringify(body));
      const response = await axiosInstance.patch<T>(endpoint, body, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Accept: 'application/json',
          'x-lang': await this.getLngKey(),
        },
        params,
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  };
  putMultipartCall = async <T, B>(
    endpoint: string,
    body: B,
    params: Record<string, any>,
  ): Promise<T> => {
    try {
      console.log('endpoint', endpoint);
      console.log('body', JSON.stringify(body));
      const response = await axiosInstance.put<T>(endpoint, body, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Accept: 'application/json',
          'x-lang': await this.getLngKey(),
        },
        params,
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  };
}

export const apiServices = new APIServices();
