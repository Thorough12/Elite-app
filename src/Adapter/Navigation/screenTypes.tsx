// -----------------------SCREENS-------------------------------
export enum Screens {
  //--------------Auth Screen --------------------
  Splash = 'Splash',
  Onboarding = 'Onboarding',
  Welcome = 'Welcome',
  // Main = 'Main',

  // ----------------Auth-------------
  SignIn = 'SignIn',
  ForgotPassword = 'ForgotPassword',
  Verification = 'Verification',
  ResetPassword = 'ResetPassword',
  SignUp = 'SignUp',
  LanguageSelection = 'LanguageSelection',
  TwoFactorAuth = 'TwoFactorAuth',
  ForgetPassVerification = 'ForgetPassVerification',
  TabScreen = 'TabScreen',
  // -----------------Home/Tab Screen---------------
  Dashboard = 'Dashboard',
  Assesment = 'Assesment',
  History = 'History',
  Emergency = 'Emergency',
  Settings = 'Settings',
  ChangePassword = 'ChangePassword',
  Support = 'Support',
  TermsAndCondition = 'TermsAndCondition',
  PrivacyPolicy = 'PrivacyPolicy',
  Chat = 'Chat',
  EditProfile = 'EditProfile',
  ProfileDetails = 'ProfileDetails',
  AddAddress = 'AddAddress',
  CategoryListing = 'CategoryListing',
  CaregiverListing = 'CaregiverListing',
  Notification = 'Notification',
  AppointmentDetails = 'AppointmentDetails',
  CaregiverAboutDetails = 'CaregiverAboutDetails',
  Help = 'Help',

  //-----------------Screen For Caregiver-------------
  HomeScreen = 'HomeScreen',
  EVV = 'EVV',
  // Assessment = 'Assessment',
  Training = 'Training',
  CaregiverBottomTab = 'CaregiverBottomTab',
  PatientDetails = 'PatientDetails',
  NewAssignedShiftScreen = 'NewAssignedShiftScreen',
  UpcomingShiftScreen = 'UpcomingShiftScreen',
  CaregiverEmergencyScreen = 'CaregiverEmergencyScreen',
  EvvDetailsScreen = 'EvvDetailsScreen',
  // ----------------------Assesment---------------
  CareGiverAssesment = 'CareGiverAssesment',

  // -----------Notification-----------------
  CareGiverNotification = 'CareGiverNotification',
  CareGiverOpenShiftListing = 'CareGiverOpenShiftListing',

  // --------------CaregiverServiceHistory-----------------
  VoiceNote = 'VoiceNote',
  WrittenNote = 'WrittenNote',

  TrainingScreen = 'TrainingScreen',
  TrainingDetailsScreen = 'TrainingDetailsScreen',
  AllCourse = 'AllCourse',
  OngoingCourses = 'OngoingCourses',
  PopularCourses = 'PopularCourses',
  SearchResults = 'SearchResults',

  ChatList='ChatList',
  ChatScreen='ChatScreen',
  ComplianceFormDetails='ComplianceFormDetails',
  EmergencyDetailsScreen='EmergencyDetailsScreen',
  OpenShiftScreen='OpenShiftScreen'
}

export type ScreenParamList = {
  [Screens.Splash]: undefined;
  [Screens.Onboarding]: undefined;
  [Screens.Welcome]: undefined;
  // [Screens.Main]: undefined;
  // ---------------Auth----------------.
  [Screens.SignIn]: undefined;
  [Screens.ForgotPassword]: undefined;
  [Screens.Verification]: undefined;
  [Screens.ResetPassword]: undefined;
  [Screens.SignUp]: undefined;
  [Screens.LanguageSelection]: undefined;
  [Screens.TwoFactorAuth]: undefined;
  [Screens.TabScreen]: undefined;
  [Screens.ForgetPassVerification]: undefined;

  // ---------------Home/Tab Screen----------------.
  [Screens.Dashboard]: undefined;
  [Screens.Assesment]: undefined;
  [Screens.History]: undefined;
  [Screens.EditProfile]: undefined;
  [Screens.Emergency]: undefined;
  [Screens.Settings]: undefined;
  [Screens.ChangePassword]: undefined;
  [Screens.Support]: undefined;
  [Screens.TermsAndCondition]: undefined;
  [Screens.PrivacyPolicy]: undefined;
  [Screens.Chat]: undefined;
  [Screens.ProfileDetails]: undefined;
  [Screens.AddAddress]: undefined;
  [Screens.CaregiverListing]: undefined;
  [Screens.CategoryListing]: undefined;
  [Screens.Notification]: undefined;
  [Screens.AppointmentDetails]: undefined;
  [Screens.CaregiverAboutDetails]: undefined;
  [Screens.Help]: undefined;

  //-----------------Screen For Caregiver-------------
  [Screens.HomeScreen]: undefined;
  [Screens.EVV]: undefined;
  // [Screens.Assessment]: undefined;
  [Screens.Training]: undefined;
  [Screens.CaregiverBottomTab]: undefined;
  [Screens.PatientDetails]: undefined;
  [Screens.NewAssignedShiftScreen]: undefined;
  [Screens.UpcomingShiftScreen]: undefined;
  [Screens.CaregiverEmergencyScreen]: undefined;
  [Screens.EvvDetailsScreen]: undefined;
  // ---------------Assesment-------------
  [Screens.CareGiverAssesment]: undefined;

  // ------Notification------------

  [Screens.CareGiverOpenShiftListing]: undefined;

  // --------------CaregiverServiceHistory-----------------
  [Screens.VoiceNote]: undefined;
  [Screens.WrittenNote]: undefined;

  [Screens.TrainingScreen]: undefined;
  [Screens.TrainingDetailsScreen]: { courseId: string };
  [Screens.AllCourse]: undefined;
  [Screens.OngoingCourses]: undefined;
  [Screens.PopularCourses]: undefined;
  [Screens.SearchResults]: { searchText: string; selectedCategory: string };

  [Screens.ChatList]:undefined;
  [Screens.ChatScreen]:undefined;
  [Screens.ComplianceFormDetails]:undefined;
  [Screens.EmergencyDetailsScreen]:undefined;
  [Screens.OpenShiftScreen]:undefined
};
