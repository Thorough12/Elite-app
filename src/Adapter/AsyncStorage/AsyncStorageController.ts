import AsyncStorage from '@react-native-async-storage/async-storage';
export enum PersistanceStorageKey {
  REFRESH_TOKEN = 'Elite@REFRESH_TOKEN_authorization2025',
  ACCESS_TOKEN = 'Elite@ACCESS_TOKEN_authorization2025',
  USER_DETAILS = 'Elite@USER_DETAILS_2025',
}

class PersistanceStorage {
  private setData = async (
    key: PersistanceStorageKey,
    value: object | string | number,
  ): Promise<void> => {
    try {
      await AsyncStorage.setItem(key.toString(), JSON.stringify(value)); 
    } catch (err: unknown) {
      throw err;
    }
  };

  private getData = async (key: PersistanceStorageKey) => {
    try {
      const value: string | null = await AsyncStorage.getItem(key.toString()); 
      if (value) {
        return JSON.parse(value);
      } else {
        return null;
      }
    } catch (err) {
      throw err;
    }
  };

  private removeData = async (key: PersistanceStorageKey) => {
    try {
      await AsyncStorage.removeItem(key.toString()); 
    } catch (err) {
      throw err;
    }
  };

  SET_DATA = async (
    key: PersistanceStorageKey,
    value: object | string | number,
  ) => {
    try {
      await this.setData(key, value);
    } catch (err) {
      console.log(err);
    }
  };
  GET_DATA = async (key: PersistanceStorageKey) => {
    try {
      const fetch_data = await this.getData(key);
      let required_data;
      if (fetch_data) {
        required_data = fetch_data;
      }
      return required_data;
    } catch (err) {
      console.log(err);
    }
  };
  CLEAR_ALL = async () => {
    try {
      await AsyncStorage.clear();
      console.log('All data clear from async storage');
    } catch (err) {
      console.log(err);
    }
  };
}

export const AsyncStorageController = new PersistanceStorage();