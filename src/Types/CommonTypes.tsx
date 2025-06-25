import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { ScreenParamList } from "../Adapter/Navigation/screenTypes";

export interface NavigationTypes<
  ParamList = any,
  RouteName extends keyof ParamList = keyof ParamList,
> {
  navigate: (screen: RouteName, params?: ParamList[RouteName]) => void;
  replace: (screen: RouteName, params?: ParamList[RouteName]) => void;
  goBack: () => void;
  reset: (state: any) => void;
}


export interface CategoryItemType {
  id: number;
  name?: string;
  icon: any;
  description?: string;
}
export type NavigationProp = NativeStackNavigationProp<ScreenParamList>;

export interface CarePlan {
  id: string;
  user: string;
  care_plan: string;
  care_plan_note: string;
  care_plan_start_date: string;
  care_plan_end_date: string;
  care_plan_status: string;
  care_plan_type: string;
  care_plan_frequency: string;
  care_plan_duration: string;
  is_monday: "Yes" | "No";
  is_tuesday: "Yes" | "No";
  is_wednesday: "Yes" | "No";
  is_thursday: "Yes" | "No";
  is_friday: "Yes" | "No";
  is_saturday: "Yes" | "No";
  is_sunday: "Yes" | "No";
}



export interface pagination {
  page: number,
  page_size: number,
  total_pages: number,
  total_items: number
} 