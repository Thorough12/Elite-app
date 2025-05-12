import { ImageSourcePropType } from "react-native";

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
  id: number;
  img: ImageSourcePropType;
  language: string;
  value: string;
};