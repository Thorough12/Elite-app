import { LanguageType } from '../../Types/types';
import { images } from '../../Utils/ImagePath';

export const LanguageSelectionData: LanguageType[] = [
  {
    id: 1,
    img: images.ukflag,
    language: 'English',
    value: 'en',
  },
  {
    id: 2,
    img: images.flag10,
    language: 'Spanish',
    value: 'es',
  },
  {
    id: 3,
    img: images.flagt9,
    language: 'French',
    value: 'fr',
  },
  {
    id: 4,
    img: images.flag8,
    language: 'Portuguese',
    value: 'pt',
  },
  {
    id: 5,
    img: images.flag7,
    language: 'Russian',
    value: 'ru',
  },
  {
    id: 6,
    img: images.flag6,
    language: 'German',
    value: 'de',
  },
  {
    id: 7,
    img: images.flag5,
    language: 'Polish',
    value: 'pl',
  },
  {
    id: 8,
    img: images.flag4,
    language: 'Tagalog',
    value: 'tl',
  },
  {
    id: 9,
    img: images.flag3,
    language: 'Mandarin',
    // value: 'zh-CN',
    value: 'zh_HAns',
  },
  {
    id: 10,
    img: images.flag2,
    language: 'Cantonese',
    // value: 'zh-HK',
    value: 'zh_HAnt',
  },
  {
    id: 11,
    img: images.flag1,
    language: 'Haitian Creole',
    value: 'ht',
  },
];

export const SettingsData = [
  {
    id: 1,
    icon: images.helpwithquestion,
    sidearrow: images.sidearrow,
    title: 'Support',
  },
  {
    id: 2,
    icon: images.passlock,
    sidearrow: images.sidearrow,
    title: 'ChangePassword1',
  },
  {
    id: 3,
    icon: images.settingshistory,
    sidearrow: images.sidearrow,
    title: 'History',
  },
  {
    id: 4,
    icon: images.settingschecklist,
    sidearrow: images.sidearrow,
    title: 'Assessment',
  },
  {
    id: 5,
    icon: images.langauge,
    sidearrow: images.sidearrow,
    title: 'LanguagenSetting',
  },
  {
    id: 6,
    icon: images.violetlogout,
    sidearrow: images.sidearrow,
    title: 'Logout',
  },
];

export const SupportData = [
  {
    id: 1,
    icon: images.question,
    title: 'Terms & Conditions',
    sidearrow: images.sidearrow,
  },
  {
    id: 2,
    icon: images.question,
    title: 'Contact with us',
    sidearrow: images.sidearrow,
  },
  {
    id: 3,
    icon: images.question,
    title: 'Privacy Policy',
    sidearrow: images.sidearrow,
  },
];

export const ChatData = [
  {
    id: 1,
    text: 'sometimes on purpose (injected humour) sometimes on purpose',
    isSender: false,
    icon: images.userChat,
    time: '12:30',
    tickmark: images.tickmark,
  },
  {
    id: 2,
    text: 'sometimes on purpose (injected humour) sometimes on purpose',
    isSender: true,
    icon: images.userChat,
    time: '12:30',
    tickmark: images.tickmark,
  },
  {
    id: 3,
    text: 'sometimes on purpose (injected humour) sometimes on purpose',
    isSender: false,
    icon: images.userChat,
    time: '12:30',
    tickmark: images.tickmark,
  },
  {
    id: 4,
    text: 'sometimes on purpose (injected humour) sometimes on purpose',
    isSender: true,
    icon: images.userChat,
    time: '12:30',
    tickmark: images.tickmark,
  },
];

export const AllServiceData = [
  {
    id: 1,
    img: images.bathing,
    title: 'Bathing &\nGrooming',
  },
  {
    id: 2,
    img: images.hanger,
    title: 'Dressing\nAssistance',
  },
  {
    id: 3,
    img: images.oldman,
    title: 'Mobility\nSupport',
  },
  {
    id: 4,
    img: images.homedoctor,
    title: 'Home\nTherapy ',
  },
  {
    id: 5,
    img: images.wheelchair,
    title: 'Palliative & Hospice Care',
  },
  {
    id: 6,
    img: images.wheelchair,
    title: 'Elderly\nCare',
  },
  {
    id: 7,
    img: images.bathing,
    title: 'Bathing &\nGrooming',
  },
  {
    id: 8,
    img: images.hanger,
    title: 'Dressing Assistance',
  },
  {
    id: 9,
    img: images.oldman,
    title: 'Mobility\nSupport',
  },
  {
    id: 10,
    img: images.bathing,
    title: 'Bathing &\nGrooming',
  },
  {
    id: 11,
    img: images.hanger,
    title: 'Dressing Assistance',
  },
  {
    id: 12,
    img: images.oldman,
    title: 'Mobility\nSupport',
  },
];

export const DashboardServiceData = [
  {
    id: 1,
    img: images.bathing,
    title: 'Bathing &\nGrooming',
  },
  {
    id: 2,
    img: images.hanger,
    title: 'Dressing\nAssistance',
  },
  {
    id: 3,
    img: images.oldman,
    title: 'Mobility\nSupport',
  },
  {
    id: 4,
    img: images.homedoctor,
    title: 'Home\nTherapy ',
  },
  {
    id: 5,
    img: images.wheelchair,
    title: 'Palliative & Hospice Care',
  },
  {
    id: 6,
    img: images.wheelchair,
    title: 'Elderly\nCare',
  },
  {
    id: 7,
    img: images.bathing,
    title: 'Bathing &\nGrooming',
  },
  {
    id: 8,
    img: images.hanger,
    title: 'Dressing Assistance',
  },
];

export const CaregiverData = [
  {
    id: 1,
    img: images.staticuser,
    name: 'Lucy Zain',
    expertise: 'Home Health Aide',
    title: 'With the online text generator you can process your personal.',
  },
  {
    id: 2,
    img: images.staticuser,
    name: 'Lucy Zain',
    expertise: 'Home Health Aide',
    title: 'With the online text generator you can process your personal.',
  },
  {
    id: 3,
    img: images.staticuser,
    name: 'Lucy Zain',
    expertise: 'Home Health Aide',
    title: 'With the online text generator you can process your personal.',
  },
];

export const FilterData = [
  {
    id: 1,
    title: 'All',
    isSelected: true,
  },
  {
    id: 2,
    title: 'Bathing & Grooming',
    isSelected: true,
  },
  {
    id: 3,
    title: 'Dressing Assistance',
    isSelected: true,
  },
  {
    id: 4,
    title: 'Mobility Support',
    isSelected: true,
  },
  {
    id: 5,
    title: 'Elderly Care',
    isSelected: true,
  },
  {
    id: 6,
    title: 'Home Therapy',
    isSelected: true,
  },
  {
    id: 7,
    title: 'Palliative & Hospice Care',
    isSelected: true,
  },
];

export const CaregiverData1 = [
  {
    id: 1,
    img: images.staticuser,
    name: 'Lucy Zain',
    expertise: 'Home Health Aide',
    title: 'With the online text generator you can process your personal.',
  },
  {
    id: 2,
    img: images.staticuser,
    name: 'Lucy Zain',
    expertise: 'Home Health Aide',
    title: 'With the online text generator you can process your personal.',
  },
  {
    id: 3,
    img: images.staticuser,
    name: 'Lucy Zain',
    expertise: 'Home Health Aide',
    title: 'With the online text generator you can process your personal.',
  },
  {
    id: 4,
    img: images.staticuser,
    name: 'Lucy Zain',
    expertise: 'Home Health Aide',
    title: 'With the online text generator you can process your personal.',
  },
  {
    id: 5,
    img: images.staticuser,
    name: 'Lucy Zain',
    expertise: 'Home Health Aide',
    title: 'With the online text generator you can process your personal.',
  },
  {
    id: 6,
    img: images.staticuser,
    name: 'Lucy Zain',
    expertise: 'Home Health Aide',
    title: 'With the online text generator you can process your personal.',
  },
  {
    id: 7,
    img: images.staticuser,
    name: 'Lucy Zain',
    expertise: 'Home Health Aide',
    title: 'With the online text generator you can process your personal.',
  },
  {
    id: 8,
    img: images.staticuser,
    name: 'Lucy Zain',
    expertise: 'Home Health Aide',
    title: 'With the online text generator you can process your personal.',
  },
];

export const AppointmentData = [
  {
    id: 1,
    date: '23rd Jan, 2025',
    time: '2:00PM - 7:00PM',
  },
  {
    id: 2,
    date: '23rd Jan, 2025',
    time: '2:00PM - 7:00PM',
  },
  {
    id: 3,
    date: '23rd Jan, 2025',
    time: '2:00PM - 7:00PM',
  },
  {
    id: 4,
    date: '23rd Jan, 2025',
    time: '2:00PM - 7:00PM',
  },
];

export const CarePlansdata = [
  {
    id: 1,
    title: 'Bathing & Grooming',
    day: 'Monday & Friday',
  },
  {
    id: 2,
    title: 'Light Housekeeping',
    day: 'Monday & Friday',
  },
  {
    id: 3,
    title: 'Dressing',
    day: 'Monday & Friday',
  },
  {
    id: 4,
    title: 'Ambulatory Assistance',
    day: 'Monday & Friday',
  },
  {
    id: 5,
    title: 'Transfer',
    day: 'Daily',
  },
  {
    id: 6,
    title: 'Meal Prep',
    day: 'Monday & Friday',
  },
  {
    id: 7,
    title: 'bathing & grooming',
    day: 'Monday & Friday',
  },
  {
    id: 8,
    title: 'bathing & grooming',
    day: 'Monday & Friday',
  },
  {
    id: 9,
    title: 'bathing & grooming',
    day: 'Monday & Friday',
  },
  {
    id: 10,
    title: 'bathing & grooming',
    day: 'Monday & Friday',
  },
];

export const PastAppointmentData = [
  {
    id: 1,
    name: 'Lucy Zain',
    icon: images.staticuser6,
    startdate: '8th Jan,2025',
    enddate: '8th Jan,2025',
    servicetype: 'Home Therapy',
    isCompleted: true,
    isCancel: false,
  },
  {
    id: 2,
    name: 'Lucy Zain',
    icon: images.staticuser6,
    startdate: '8th Jan,2025',
    enddate: '8th Jan,2025',
    servicetype: 'Home Therapy',
    isCompleted: true,
    isCancel: false,
  },
  {
    id: 3,
    name: 'Lucy Zain',
    icon: images.staticuser6,
    startdate: '8th Jan,2025',
    enddate: '8th Jan,2025',
    servicetype: 'Home Therapy',
    isCompleted: false,
    isCancel: true,
  },
  {
    id: 4,
    name: 'Lucy Zain',
    icon: images.staticuser6,
    startdate: '8th Jan,2025',
    enddate: '8th Jan,2025',
    servicetype: 'Home Therapy',
    isCompleted: false,
    isCancel: false,
  },
  {
    id: 5,
    name: 'Lucy Zain',
    icon: images.staticuser6,
    startdate: '8th Jan,2025',
    enddate: '8th Jan,2025',
    servicetype: 'Home Therapy',
    isCompleted: false,
    isCancel: false,
  },
];
export const Dropdowndata = [
  { label: 'Item 1', value: '1' },
  { label: 'Item 2', value: '2' },
  { label: 'Item 3', value: '3' },
  { label: 'Item 4', value: '4' },
  { label: 'Item 5', value: '5' },
  { label: 'Item 6', value: '6' },
  { label: 'Item 7', value: '7' },
  { label: 'Item 8', value: '8' },
];

export const GenderList = [
  { label: 'Select gender', value: '' },
  { label: 'Male', value: 'male' },
  { label: 'Female', value: 'female' },
];

export const ServiceType = [
  { label: 'Other', value: 'Other' },
  { label: 'Personal care', value: 'Personal care' },
  { label: 'Companion care', value: 'Companion care' },
  { label: 'Respite care', value: 'Respite care' },
  { label: 'Skilled nursing', value: 'Skilled nursing' },
  { label: 'Therapy services', value: 'Therapy services' },
  { label: 'Home care', value: 'Home care' },
]
