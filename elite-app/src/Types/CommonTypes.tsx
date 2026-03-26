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
  care_plan_type: string;
  care_plan_duration: string;
  care_plan_frequency: string;
  care_plan_note: string;
  care_plan_status: string;
  is_monday: string;
  is_tuesday: string;
  is_wednesday: string;
  is_thursday: string;
  is_friday: string;
  is_saturday: string;
  is_sunday: string;
  service_id: string;
  service_name: string;
  service_logo: string;
  user: string;
  is_completed?:boolean
  careplan_name?:string
}



export interface pagination {
  page: number,
  page_size: number,
  total_pages: number,
  total_items: number
} 

export interface ServiceType {
  id: string;
  name: string;
  logo: string;
}