import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ScreenParamList, Screens } from './screenTypes';
import SignIn from '../../View/Screens/Auth/SignIn';
import ForgotPassword from '../../View/Screens/Auth/ForgotPassword';
import Verification from '../../View/Screens/Auth/Verification';
import ResetPassword from '../../View/Screens/Auth/ResetPassword';
import SignUp from '../../View/Screens/Auth/SignUp';
import Splash from '../../View/Screens/Splash';
import LanguageSelection from '../../View/Screens/Auth/LanguageSelection';
import TwoFactorAuth from '../../View/Screens/Auth/TwoFactorAuth';
import TabNavigation from './TabNavigation';
import ChangePassword from '../../View/Screens/Home/ChangePassword';
import Support from '../../View/Screens/Home/Support';
import PrivacyPolicy from '../../View/Screens/Home/PrivacyPolicy';
import TermsAndCondition from '../../View/Screens/Home/TermsAndCondition';
import Welcome from '../../View/Screens/Auth/Welcome';
import Chat from '../../View/Screens/Home/Chat';
import ProfileDetails from '../../View/Screens/Home/ProfileDetails';
import AddAddress from '../../View/Screens/Home/AddAddress';
import CategoryListing from '../../View/Screens/Home/CategoryListing';
import CaregiverListing from '../../View/Screens/Home/CaregiverListing';
import Notification from '../../View/Screens/Home/Notification';
import AppointmentDetails from '../../View/Screens/Home/AppointmentDetails';
import History from '../../View/Screens/Home/History';
import Assesment from '../../View/Screens/Home/Assesment';
import { HomeScreen } from '../../View/Screens/Caregiver /Home/HomeScreen';
import CaregiverBottomTab from './CaregiverBottomTab';
import PatientDetails from '../../View/Screens/Caregiver /Home/PatientDetailsScreen';
import NewAssignedShiftScreen from '../../View/Screens/Caregiver /Home/NewAssignedShiftScreen';
import UpcomingShiftScreen from '../../View/Screens/Caregiver /Home/UpcomingShiftScreen';
import CaregiverEmergencyScreen from '../../View/Screens/Caregiver /Emergency/CaregiverEmergencyScreen';
import CaregiverAboutDetails from '../../View/Screens/Home/CaregiverAboutDetails';
import Help from '../../View/Screens/Home/Help';
import CareGiverNotification from '../../View/Screens/Caregiver /Notification/CareGiverNotification';
import EvvDetailsScreen from '../../View/Screens/Caregiver /EVV/EvvDetailsScreen';
import CareGiverAssesment from '../../View/Screens/Caregiver /Assesment/CareGiverAssesment';
import VoiceNote from '../../View/Screens/Caregiver /CareGiverHistory/VoiceNote';
import CareGiverOpenShiftListing from '../../View/Screens/Caregiver /Notification/CareGiverOpenShiftListing';
import WrittenNote from '../../View/Screens/Caregiver /CareGiverHistory/WrittenNote';
import TrainingScreen from '../../View/Screens/Caregiver /Training/TrainingScreen';
import TrainingDetailsScreen from '../../View/Screens/Caregiver /Training/TrainingDetailsScreen';
import AllCourse from '../../View/Screens/Caregiver /Training/AllCourse';
import OngoingCourses from '../../View/Screens/Caregiver /Training/OngoingCourses';
import PopularCourses from '../../View/Screens/Caregiver /Training/PopularCourses';
import SearchResults from '../../View/Screens/Caregiver /Training/SearchResults';
import ForgetPassVerification from '../../View/Screens/Auth/ForgetPassVerification';
import EditProfile from '../../View/Screens/Home/EditProfile';
import ChatList from '../../View/Screens/Chat/ChatList';
import ChatScreen from '../../View/Screens/Chat/ChatScreen';
import { ComplianceFormDetails } from '../../View/Screens/Caregiver /Notification/ComplanceFormDetails';
import { EmergencyDetailsScreen } from '../../View/Screens/Caregiver /Emergency/EmergencyDetailsScreen';
import { OpenShiftScreen } from '../../View/Screens/Caregiver /Home/OpenShiftScreen';
const Stack = createNativeStackNavigator<ScreenParamList>();

export const StackNavigation = (): JSX.Element => {
  // const isAuth: boolean = useAppSelector(state => selectAuthentication(state));
  return (
    <Stack.Navigator
      initialRouteName={Screens.Splash}
      screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
      {/* -------------AUth----------------- */}
      <Stack.Screen name={Screens.Splash} component={Splash} />
      <Stack.Screen name={Screens.SignIn} component={SignIn} />
      <Stack.Screen name={Screens.Welcome} component={Welcome} />
      <Stack.Screen name={Screens.ForgotPassword} component={ForgotPassword} />
      <Stack.Screen name={Screens.Verification} component={Verification} />
      <Stack.Screen name={Screens.EditProfile} component={EditProfile} />
      <Stack.Screen
        name={Screens.ForgetPassVerification}
        component={ForgetPassVerification}
      />
      <Stack.Screen name={Screens.ResetPassword} component={ResetPassword} />
      <Stack.Screen name={Screens.SignUp} component={SignUp} />
      <Stack.Screen name={Screens.TwoFactorAuth} component={TwoFactorAuth} />
      <Stack.Screen
        name={Screens.LanguageSelection}
        component={LanguageSelection}
      />
      {/* -------------Tab Navigation----------------- */}
      <Stack.Screen name={Screens.TabScreen} component={TabNavigation} />
      {/* -------------------------Home Screen-------------------------- */}
      <Stack.Screen name={Screens.ChangePassword} component={ChangePassword} />
      <Stack.Screen name={Screens.Support} component={Support} />
      <Stack.Screen
        name={Screens.CaregiverAboutDetails}
        component={CaregiverAboutDetails}
      />
      <Stack.Screen name={Screens.History} component={History} />
      <Stack.Screen name={Screens.Assesment} component={Assesment} />
      <Stack.Screen name={Screens.Chat} component={Chat} />
      <Stack.Screen name={Screens.Help} component={Help} />
      <Stack.Screen
        name={Screens.CaregiverListing}
        component={CaregiverListing}
      />
      <Stack.Screen
        name={Screens.CategoryListing}
        component={CategoryListing}
      />
      <Stack.Screen name={Screens.AddAddress} component={AddAddress} />
      <Stack.Screen
        name={Screens.AppointmentDetails}
        component={AppointmentDetails}
      />
      <Stack.Screen name={Screens.ProfileDetails} component={ProfileDetails} />
      <Stack.Screen name={Screens.Notification} component={Notification} />
      <Stack.Screen name={Screens.PrivacyPolicy} component={PrivacyPolicy} />
      <Stack.Screen
        name={Screens.TermsAndCondition}
        component={TermsAndCondition}
      />
      {/* --------------------Screen For Caregiver-------------------------- */}
      <Stack.Screen name={Screens.HomeScreen} component={HomeScreen} />
     
      <Stack.Screen
        name={Screens.CaregiverBottomTab}
        component={CaregiverBottomTab}
      />
      <Stack.Screen name={Screens.PatientDetails} component={PatientDetails} />
      <Stack.Screen
        name={Screens.NewAssignedShiftScreen}
        component={NewAssignedShiftScreen}
      />
      <Stack.Screen
        name={Screens.UpcomingShiftScreen}
        component={UpcomingShiftScreen}
      />
      <Stack.Screen
        name={Screens.CaregiverEmergencyScreen}
        component={CaregiverEmergencyScreen}
      />
      <Stack.Screen
        name={Screens.EvvDetailsScreen}
        component={EvvDetailsScreen}
      />
      {/* ---------------------_Assesment--------------- */}
      <Stack.Screen
        name={Screens.CareGiverAssesment}
        component={CareGiverAssesment}
      />
      {/* --------------------------------CaregiverNotification--------------------- */}
      <Stack.Screen
        name={Screens.CareGiverOpenShiftListing}
        component={CareGiverOpenShiftListing}
      />
      {/* ----------------CaregiverServiceHistory-------------- */}
      <Stack.Screen name={Screens.VoiceNote} component={VoiceNote} />
      <Stack.Screen name={Screens.WrittenNote} component={WrittenNote} />
      <Stack.Screen name={Screens.TrainingScreen} component={TrainingScreen} />
      <Stack.Screen
        name={Screens.TrainingDetailsScreen}
        component={TrainingDetailsScreen}
      />
      <Stack.Screen name={Screens.AllCourse} component={AllCourse} />
      <Stack.Screen name={Screens.OngoingCourses} component={OngoingCourses} />
      <Stack.Screen name={Screens.PopularCourses} component={PopularCourses} />
      <Stack.Screen name={Screens.SearchResults} component={SearchResults} />

      <Stack.Screen name={Screens.ChatList} component={ChatList}/>
      <Stack.Screen name={Screens.ChatScreen} component={ChatScreen}/>

      <Stack.Screen name={Screens.ComplianceFormDetails} component={ComplianceFormDetails}/>
      <Stack.Screen name={Screens.EmergencyDetailsScreen} component={EmergencyDetailsScreen}/>
      <Stack.Screen name={Screens.OpenShiftScreen} component={OpenShiftScreen}/>
    </Stack.Navigator>
  );
};
