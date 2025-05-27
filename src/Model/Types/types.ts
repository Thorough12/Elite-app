import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import {ImageSourcePropType} from 'react-native';
import { ScreenParamList } from '../../Adapter/Navigation/screenTypes';

export type errorTypes = {
  response: {
    status: number;
    data: {
      success: boolean;
      message: string;
      timestamp: string;
    };
  };
};

export type UserTypes = string;

export interface LanguageType {
  id?: number;
  img?: ImageSourcePropType;
  language: string;
  value: string;
}

export type NavigationProp = NativeStackNavigationProp<ScreenParamList>;



