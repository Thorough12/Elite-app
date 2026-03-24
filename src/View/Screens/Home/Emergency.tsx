/* eslint-disable react-native/no-inline-styles */
import {
  Alert,
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Image,
  TouchableWithoutFeedback,
  Keyboard,
  Dimensions,
} from 'react-native';
import React, { JSX, useEffect, useState } from 'react';
import { getOrientationValue, getResponsiveValue, useResponsive } from '../../../Controller/Styles/useResponsive';
import { useColor } from '../../../Model/Color/useColor';
import { SizeType, useSize } from '../../../Utils/useSize';
import CommonHeader from '../../Components/CommonHeader';
import { BlankSpace } from '../../Components/BlankSpace';
import { CustomImage } from '../../Components/CustomImage';
import { images } from '../../../Utils/ImagePath';
import { CustomText } from '../../Components/CustomText';
import { FontsVariant } from '../../../Utils/fontsVariant';
import { textSize } from '../../../Utils/textSize';
import { Button, ButtonVariant } from '../../Components/Button';
import Background from '../../Components/Background';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  ScreenParamList,
  Screens,
} from '../../../Adapter/Navigation/screenTypes';
import LinearGradientWrapper from '../../../Utils/LinearGradientWrapper';
import NativeModal, { AnimationType } from '../../Components/NativeModal';
import CalendarView from '../../Components/CalenderView';
import RoundCheckBox from '../../Components/RoundCheckBox';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import moment from 'moment';
import {
  formatDateToMMDDYYYY,
  handleGetLocation,
  convertDateToUTC,
  convertTimeToUTC,
} from '../../../Utils/utilsMethods';
import { ToastMessage } from '../../../Adapter/Alert/ToastMessage';
import { END_POINTS } from '../../../Utils/constants';
import { useMutation } from '@tanstack/react-query';
import { apiServices } from '../../../Adapter/Axios/axiosService';
import { errorTypes } from '../../../Types/types';
import { ErrorMethods } from '../../../Utils/ErrorHandler';
import { InputField, InputVariant } from '../../Components/InputField';
import RBSheetWrapper from '../../../Adapter/BottomSheet/RBSheetWraper';
import { useTranslate } from '../../../i18n/useTranslate';
import { lngKey } from '../../../i18n/lngKey';
import { UserType } from '../../../Types/AuthTypes';
import { useAppSelector } from '../../../Adapter/Redux/Store/useAppSelector';
import { useBehavior } from '../../../Hooks/useBehavior';
import { CustomDropdown } from '../../Components/CustomDropdown';
import { ServiceType } from '../../Components/Const';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { WWAnimatedView } from '../../Components/atoms';

const DAYS_OF_WEEK = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];

type Props = NativeStackScreenProps<ScreenParamList, Screens.Emergency>;
const Emergency = ({ navigation }: Props): JSX.Element => {
  const { wp, hp } = useResponsive();
  const Colors = useColor();
  const { translate } = useTranslate();
  const { getSize } = useSize();
  const behavior = useBehavior();

  // Modal state
  const [modalVisible, setModalVisible] = React.useState(false);
  const [startDate, setStartDate] = React.useState<string>(
    moment().format('YYYY-MM-DD'),
  );
  const [endDate, setEndDate] = React.useState<string>(
    moment().add(1, 'day').format('YYYY-MM-DD'),
  );
  const [enabledDays, setEnabledDays] = React.useState<string[]>([]);
  const [activeDay, setActiveDay] = React.useState<string | null>(null);
  const [datePickerState, setDatePickerState] = React.useState<
    'start' | 'end' | null
  >(null);
  const [timePickerState, setTimePickerState] = React.useState<{
    day: string;
    type: 'start' | 'end';
  } | null>(null);

  const initialSelectedDays = DAYS_OF_WEEK.map(day => ({
    day,
    selected: false,
    startTime: '00:00',
    endTime: '00:00',
  }));

  const emergencySchema = Yup.object().shape({
    note: Yup.string().required(translate(lngKey.Pleaseaddthenote)),
    servicesType: Yup.string().required(translate(lngKey.Selectyourservice)),
    selectedDays: Yup.array()
      .test(
        'at-least-one-selected',
        translate(lngKey.Pleaseselectat),
        (value) => !!value && value.some((d: any) => d.selected),
      )
      .test(
        'valid-times',
        '',
        function (value) {
          if (!value) return true;
          const selectedDaysList = value.filter((d: any) => d.selected);
          if (selectedDaysList.length === 0) return true;

          const today = moment();
          const todayDayName = today.format('dddd');
          const isTodayInRange = today.isBetween(moment(startDate), moment(endDate), 'day', '[]');

          for (const day of selectedDaysList as any[]) {
            // Check times not empty and not 00:00
            if (day.startTime === '00:00' || day.endTime === '00:00' || !day.startTime || !day.endTime) {
              return this.createError({
                path: 'timeError',
                message: `${translate(lngKey.Pleasesetavalid)} ${day.day}.`,
              });
            }

            const start = moment(day.startTime, ['HH:mm', 'hh:mm A']);
            const end = moment(day.endTime, ['HH:mm', 'hh:mm A']);

            if (isTodayInRange && day.day === todayDayName) {
              // Current date: check start time > current time
              if (start.isValid() && start.isBefore(today)) {
                return this.createError({
                  path: 'timeError',
                  message: `${translate(lngKey.Starttimemustbeaftercurrent)} ${day.day}.`,
                });
              }
              // Current date: check start time < end time
              if (start.isValid() && end.isValid() && !start.isBefore(end)) {
                return this.createError({
                  path: 'timeError',
                  message: `${translate(lngKey.Starttimemustbe)} ${day.day}.`,
                });
              }
            } else {
              // Not current date: only check start time < end time
              if (start.isValid() && end.isValid() && !start.isBefore(end)) {
                return this.createError({
                  path: 'timeError',
                  message: `${translate(lngKey.Starttimemustbe)} ${day.day}.`,
                });
              }
            }
          }

          return true;
        },
      ),
  });

  const {
    values,
    handleSubmit,
    handleBlur,
    setFieldValue,
    setFieldError,
    resetForm,
    errors,
    touched,
    handleChange,
    validateForm,
  } = useFormik({
    initialValues: {
      note: '',
      servicesType: '',
      selectedDays: initialSelectedDays,
    },
    validationSchema: emergencySchema,
    validateOnChange: true,
    validateOnBlur: true,
    onSubmit: async (values) => {
      const location = await handleGetLocation();

      console.log('location', location);

      if (location) {
        console.log('Sending request with location:', location);
        const schedule_days = validateAndFormatDays(values.selectedDays);

        if (schedule_days) {
          const formattedScheduleDays: Record<string, { start_time: string; end_time: string }> = {};

          Object.keys(schedule_days).forEach(key => {
            formattedScheduleDays[key] = {
              start_time: convertTimeToUTC(schedule_days[key].start_time, startDate),
              end_time: convertTimeToUTC(schedule_days[key].end_time, startDate)
            };
          });

          const body = {
            // start_date: convertDateToUTC(startDate),
            // end_date: convertDateToUTC(endDate),
            start_date: startDate,
            end_date: endDate,
            schedule_days: formattedScheduleDays,
            special_note: values.note,
            service_type: values.servicesType,
            ...location,
          };

          console.log('body', body);
          mutate(body);
        }
      }
    },
  });

  const selectedDays = values.selectedDays;

  const userDetails: UserType = useAppSelector(state => state.AuthSlice.USER);

  useEffect(() => {
    const handleOrientationChange = () => {
      setModalVisible(false);
      Keyboard.dismiss();
    };

    const subscription = Dimensions.addEventListener('change', handleOrientationChange);

    return () => {
      subscription?.remove?.();
    };
  }, []);

  React.useEffect(() => {
    const start = moment(startDate, 'YYYY-MM-DD');
    const end = moment(endDate, 'YYYY-MM-DD');

    if (!start.isValid() || !end.isValid() || end.isBefore(start)) {
      setEnabledDays([]);
      setFieldValue('selectedDays', selectedDays.map(d => ({ ...d, selected: false })));
      setActiveDay(null);
      return;
    }

    const daysInRange: string[] = [];
    let current = start.clone();
    while (current.isSameOrBefore(end)) {
      const dayName = current.format('dddd');
      if (!daysInRange.includes(dayName)) {
        daysInRange.push(dayName);
      }
      current.add(1, 'day');
    }

    setEnabledDays(daysInRange);

    const newSelectedDays = selectedDays.map(d => {
      if (!daysInRange.includes(d.day)) {
        return { ...d, selected: false, startTime: '00:00', endTime: '00:00' };
      }
      return d;
    });
    setFieldValue('selectedDays', newSelectedDays);

    if (activeDay && !daysInRange.includes(activeDay)) {
      setActiveDay(null);
    }
  }, [startDate, endDate]);

  // Date picker handlers
  const handleDateConfirm = (date: Date) => {
    if (datePickerState === 'start') {
      setStartDate(moment(date).format('YYYY-MM-DD'));
    } else if (datePickerState === 'end') {
      setEndDate(moment(date).format('YYYY-MM-DD'));
    }
    setDatePickerState(null);
  };

  // Time picker handlers
  const handleTimeConfirm = (date: Date) => {
    if (timePickerState) {
      const { day, type } = timePickerState;
      const timeStr = moment(date).format('hh:mm A');
      const updatedDays = selectedDays.map(d =>
        d.day === day
          ? { ...d, [type === 'start' ? 'startTime' : 'endTime']: timeStr }
          : d,
      );
      setFieldValue('selectedDays', updatedDays);
      setFieldError('timeError', undefined);
    }
    setTimePickerState(null);
  };

  const validateAndFormatDays = (
    daysArray: any[],
  ): false | Record<string, { start_time: string; end_time: string }> => {
    // 1. Check if any day is selected
    const selectedDays = daysArray.filter(day => day.selected);
    if (selectedDays.length === 0) {
      ToastMessage.TOAST_LONG_BOTTOM(translate(lngKey.Pleaseselectat));
      return false;
    }

    // 2. Validate each selected day
    for (const day of selectedDays) {
      if (day.startTime === '00:00' || day.endTime === '00:00') {
        ToastMessage.TOAST_LONG_BOTTOM(
          `${translate(lngKey.Pleasesetavalid)} ${day.day}.`,
        );
        return false;
      }
      // Parse times using moment (support both 24h and 12h formats)
      const start = moment(day.startTime, ['HH:mm', 'hh:mm A']);
      const end = moment(day.endTime, ['HH:mm', 'hh:mm A']);
      if (!start.isValid() || !end.isValid()) {
        // ToastMessage.TOAST_LONG_BOTTOM(`Invalid time format for ${day.day}.`);
        ToastMessage.TOAST_LONG_BOTTOM(
          `${translate(lngKey.Invalidtimeformatfor)} ${day.day} time.`,
        );
        return false;
      }

      // If today, validate start time is after current time
      const today = moment();
      const todayDayName = today.format('dddd');
      const isTodayInRange = today.isBetween(moment(startDate), moment(endDate), 'day', '[]');
      if (isTodayInRange && day.day === todayDayName) {
        if (start.isValid() && start.isBefore(today)) {
          ToastMessage.TOAST_LONG_BOTTOM(
            `${translate(lngKey.Starttimemustbeaftercurrent)} ${day.day}.`,
          );
          return false;
        }
      }

      if (!start.isBefore(end)) {
        ToastMessage.TOAST_LONG_BOTTOM(
          `${translate(lngKey.Starttimemustbe)} ${day.day}.`,
        );
        return false;
      }
    }

    // 3. Structure the data
    const result: Record<string, { start_time: string; end_time: string }> = {};
    for (const day of selectedDays) {
      result[day.day.toLowerCase()] = {
        start_time: moment(day.startTime, ['HH:mm', 'hh:mm A']).format('HH:mm'),
        end_time: moment(day.endTime, ['HH:mm', 'hh:mm A']).format('HH:mm'),
      };
    }

    return result;
  };

  const { mutate, isPending } = useMutation({
    mutationKey: [END_POINTS.EMERGENCY_BOOKING],
    mutationFn: async (body: {
      start_date: string;
      end_date: string;
      schedule_days: any;
      street_address: string;
      city: string;
      state: string;
      zipcode: string;
      country: string;
      lat: number;
      lon: number;
    }): Promise<any> => {
      return await apiServices.postCall(END_POINTS.EMERGENCY_BOOKING, body);
    },
    onSuccess: (data: any) => {
      console.log('API Success:', data);
      ToastMessage.TOAST_LONG_BOTTOM(
        data?.message || translate(lngKey.Yourrequesthasbeensent),
      );

      setEnabledDays([]);
      setActiveDay(null);
      setStartDate(moment().format('YYYY-MM-DD'));
      setEndDate(moment().add(1, 'day').format('YYYY-MM-DD'));
      resetForm();

      setModalVisible(false);
    },
    onError: (error: errorTypes) => {
      console.log('Verification error:', error);
      ErrorMethods.errorHandler(error);
    },
  });

  const renderHeader = () => {
    return <CommonHeader title={translate(lngKey.Emergency)} isBack={true} />;
  };

  const renderBody = () => {
    return (
      <LinearGradientWrapper
        colors={['#8855D8', '#B78AFE']}
        style={{
          alignSelf: 'center',
          borderRadius: wp(5)
        }}>
        <View style={{
          paddingVertical: wp(10),
          width: getResponsiveValue(wp(90), wp(90), wp(90), wp(80)),
        }}>
          <View style={{
            top: hp(16),
          }}>
            <View
              style={{
                borderRadius: wp(50),
                height: getResponsiveValue(wp(30), wp(30), wp(30), wp(20)),
                width: getResponsiveValue(wp(30), wp(30), wp(30), wp(20)),
                borderWidth: getResponsiveValue(wp(0.7), wp(0.7), wp(0.7), wp(0.5)),
                borderColor: '#FFFFFF17',
                bottom: hp(18),
                alignSelf: 'center',
                alignItems: 'center',
                justifyContent: 'center',
                // backgroundColor: 'red'
              }}>
              <View style={{ alignSelf: 'center' }}>
                <View
                  style={{
                    backgroundColor: Colors.secondary_001,
                    borderRadius: wp(50),
                    height: getResponsiveValue(wp(18), wp(18), wp(18), wp(12)),
                    width: getResponsiveValue(wp(18), wp(18), wp(18), wp(12)),
                    alignItems: 'center',
                    justifyContent: 'center',
                    shadowColor: Colors.secondary_016,
                    shadowOffset: { width: 0, height: 0 },
                    shadowOpacity: 0.5,
                    shadowRadius: 10,
                    elevation: 10,
                  }}>
                  <CustomImage
                    source={images.siren}
                    height={getResponsiveValue(wp(8), wp(8), wp(8), wp(5.5))}
                    width={getResponsiveValue(wp(8), wp(8), wp(8), wp(5.5))}
                    resizeMode="contain"
                  />
                </View>
              </View>
            </View>
            <BlankSpace height={hp(3)} />
            <View style={{ alignSelf: 'center', bottom: hp(18) }}>
              <CustomText
                text={getOrientationValue(translate(lngKey.Clickbellowfornemergencybooking), translate(lngKey.Clickbellowfornemergencybookingland))}
                fontFamily={FontsVariant.FigtreeSemiBold}
                fontSize={getResponsiveValue(textSize.medium_3x, textSize.medium_3x, textSize.medium_3x, textSize.small_3x)}
                color={Colors.secondary_001}
                style={{ textAlign: 'center' }}
              />
              <View style={{ top: hp(3) }}>
                <Button
                  titleSize={getResponsiveValue(getSize(SizeType.small_5x), getSize(SizeType.large_2x), getSize(SizeType.small_3xl), getSize(SizeType.medium_3x))}
                  height={getResponsiveValue(hp(6.9), wp(6.9), wp(10), wp(7))}
                  width={getResponsiveValue(wp(80), wp(85), wp(85), wp(65))}
                  isButtonDisabled={false}
                  title={translate(lngKey.EmergencyBook)}
                  onPress={() => {
                    if (userDetails?.is_conn_to_agency) {

                      setModalVisible(true)
                    } else {
                      ToastMessage.TOAST_LONG_BOTTOM(translate(lngKey.Pleaseconnecttoagency))
                    }

                  }}
                  variant={ButtonVariant.grayBackground}
                />
              </View>
            </View>
          </View>
        </View>
      </LinearGradientWrapper>
    );
  };

  const renderGoEmergencyList = () => {
    return (
      <LinearGradientWrapper
        colors={['#8855D8', '#B78AFE']}
        style={{
          width: getResponsiveValue(wp(90), wp(90), wp(90), wp(80)),
          height: getResponsiveValue(hp(10), wp(11), wp(15), wp(10)),
          alignSelf: 'center',
          // justifyContent: 'center',
          borderRadius: getResponsiveValue(wp(5), wp(4), wp(5), wp(3)),

        }}>
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => navigation.navigate(Screens.MyEmergencyList)}
          style={{
            width: getResponsiveValue(wp(90), wp(90), wp(90), wp(80)),
            height: getResponsiveValue(wp(20), wp(20), wp(20), wp(9)),
            alignSelf: 'center',
            paddingVertical: hp(1),
            borderRadius: wp(5),
          }}>
          <View
            style={{
              flexDirection: 'row',
              marginTop: getResponsiveValue(hp(1.2), hp(3.5), hp(1.2), hp(3.4)),
              alignItems: 'center',
              paddingHorizontal: wp(4),
            }}>
            <Image
              source={images.inactiveEmergency}
              resizeMode="cover"
              tintColor={'white'}
              style={{
                height: getResponsiveValue(wp(10), wp(6), wp(8), wp(5)),
                width: getResponsiveValue(wp(10), wp(6), wp(8), wp(5)),
              }}
            />
            <BlankSpace width={wp(3)} />
            <CustomText
              text={translate(lngKey.MyEmergencyList)}
              ellipsizeMode="tail"
              numberOfLines={1}
              fontFamily={FontsVariant.FigtreeSemiBold}
              fontSize={getResponsiveValue(textSize.medium_1x, textSize.small_4x, textSize.medium_1x, textSize.small_3x)}
              color={Colors.secondary_001}
              style={{ maxWidth: '100%' }}
            />
            <View
              style={{
                backgroundColor: Colors.secondary_007,
                borderRadius: wp(50),
                height: getResponsiveValue(wp(10), wp(6), wp(8), wp(5.5)),
                width: getResponsiveValue(wp(10), wp(6), wp(8), wp(5.5)),
                alignItems: 'center',
                justifyContent: 'center',
                position: 'absolute',
                right: wp(4),
              }}>
              <CustomImage
                source={images.rightarrow}
                resizeMode="contain"
                height={getResponsiveValue(wp(4.5), wp(3), wp(4), wp(2.5))}
                width={getResponsiveValue(wp(4.5), wp(3), wp(4), wp(2.5))}
              />
            </View>
          </View>
        </TouchableOpacity>
      </LinearGradientWrapper>
    );
  };

  // Modal UI
  const renderModal = () => {
    const activeDayData = values.selectedDays.find(d => d.day === activeDay);
    const isDaysTouched = !!touched.selectedDays;
    const daysError = (isDaysTouched && typeof errors.selectedDays === 'string') ? errors.selectedDays : '';
    const timeError = (isDaysTouched && (errors as any).timeError) ? (errors as any).timeError : '';

    return (
      // <NativeModal
      //   visible={modalVisible}
      //   onClose={() => setModalVisible(false)}
      //   openModal={modalVisible}
      //   onBackDropPress={() => setModalVisible(false)}
      //   animationType={AnimationType.bottomToTop}
      //   imagePath={images.siren}
      // >

      <RBSheetWrapper
        height={getResponsiveValue(hp(58), wp(58), hp(58), hp(58))}
        visible={modalVisible}
        onClose={() => setModalVisible(false)}>
        <KeyboardAvoidingView
          behavior={behavior}
          style={{ flex: 1 }}>
          <ScrollView
            style={{ flexGrow: 1 }}
            contentContainerStyle={{
              padding: wp(5),
              // paddingBottom: getResponsiveValue(hp(5), wp(5), hp(12), wp(12)), // extra space for keyboard
              paddingBottom: hp(5),
              width: wp(100),
              backgroundColor: '#fff',
              borderTopLeftRadius: wp(7),
              borderTopRightRadius: wp(7),
            }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}>
            <BlankSpace height={hp(2)} />
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                marginBottom: hp(2),
              }}>
              <CalendarView
                label={translate(lngKey.StartDate)}
                DobValue={startDate}
                DobValueData={formatDateToMMDDYYYY(startDate)}
                placeHolder={translate(lngKey.Selectstartdate)}
                onPress={() => setDatePickerState('start')}
                widthPercentage={43}
              />
              <CalendarView
                label={translate(lngKey.EndDate)}
                DobValue={endDate}
                DobValueData={formatDateToMMDDYYYY(endDate)}
                placeHolder={translate(lngKey.Selectenddate)}
                onPress={() => setDatePickerState('end')}
                widthPercentage={43}
              />
            </View>

            <CustomText
              text={translate(lngKey.Days)}
              fontSize={getResponsiveValue(textSize.small_4x, textSize.small_1x, textSize.small_4x, textSize.small_1x)}
              fontFamily={FontsVariant.FigtreeSemiBold}
              style={{ marginBottom: hp(1), color: Colors.secondary_014 }}
            />
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={{ paddingBottom: hp(2) }}>
              {DAYS_OF_WEEK.map(day => {
                const dayData = values.selectedDays.find(d => d.day === day);
                const isSelected = dayData?.selected;
                const isActive = activeDay === day;
                const isEnabled = enabledDays.includes(day);
                const showDayError = isDaysTouched && !!daysError && isEnabled && !isSelected;

                return (
                  <TouchableOpacity
                    key={day}
                    disabled={!isEnabled}
                    onPress={() => {
                      const isCurrentlyActive = activeDay === day;
                      if (isCurrentlyActive) {
                        const updatedDays = values.selectedDays.map(d =>
                          d.day === day
                            ? {
                              ...d,
                              selected: false,
                              startTime: '',
                              endTime: '',
                            }
                            : d,
                        );
                        setFieldValue('selectedDays', updatedDays);
                        setActiveDay(null);
                      } else {
                        setActiveDay(day);
                        setFieldError('selectedDays', undefined);
                        setFieldError('timeError', undefined);
                        const isAlreadySelected = values.selectedDays.find(
                          d => d.day === day,
                        )?.selected;
                        if (!isAlreadySelected) {
                          const updatedDays = values.selectedDays.map(d =>
                            d.day === day ? { ...d, selected: true } : d,
                          );
                          setFieldValue('selectedDays', updatedDays);
                        }
                      }
                    }}
                    style={{
                      backgroundColor: isActive ? Colors.default_001 : '#F4EEFD',
                      borderRadius: wp(5),
                      marginRight: wp(2),
                      alignItems: 'center',
                      justifyContent: 'center',
                      height: getResponsiveValue(hp(7), hp(11), hp(7), hp(7.5)),
                      width: getResponsiveValue(wp(14), wp(12), wp(14), wp(10)),
                      opacity: isEnabled ? 1 : 0.4,
                      borderWidth: showDayError ? 0.8 : 0,
                      borderColor: showDayError ? Colors.secondary_055 : 'transparent',
                    }}>
                    <CustomText
                      fontFamily={FontsVariant.FigtreeSemiBold}
                      fontSize={getResponsiveValue(textSize.small_4x, textSize.small_1x, textSize.small_4x, textSize.extraSmall_4x)}
                      text={day.slice(0, 3)}
                      color={
                        isActive
                          ? '#fff'
                          : isEnabled
                            ? Colors.secondary_004
                            : '#C0C0C0'
                      }
                    />
                    <BlankSpace height={hp(0.2)} />
                    {isSelected && (
                      <View
                        style={{
                          height: getResponsiveValue(wp(1.5), wp(1.2), wp(1.5), wp(1.1)),
                          width: getResponsiveValue(wp(1.5), wp(1.2), wp(1.5), wp(1.1)),
                          borderRadius: wp(1),
                          backgroundColor: isActive ? '#fff' : Colors.default_001,
                          marginTop: hp(0.5),
                        }}
                      />
                    )}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
            {!!daysError && (
              <CustomText
                text={daysError}
                fontSize={textSize.small_2x}
                fontFamily={FontsVariant.FigtreeRegular}
                style={{ color: 'red', marginTop: hp(0.5) }}
              />
            )}

            {activeDay && activeDayData?.selected && (
              <View
                style={{
                  backgroundColor: '#F7F2FF',
                  borderRadius: wp(4),
                  padding: wp(4),
                  marginTop: hp(1),

                }}>
                <CustomText
                  text={`${translate(lngKey.Settimefor)} ${activeDay}`}
                  fontSize={getResponsiveValue(textSize.small_4x, textSize.small_1x, textSize.small_4x, textSize.small_1x)}
                  fontFamily={FontsVariant.FigtreeSemiBold}
                  style={{
                    marginBottom: hp(2),
                    textAlign: 'center',
                    color: Colors.secondary_014,
                  }}
                />
                <View
                  style={{ flexDirection: 'row', justifyContent: 'space-around' }}>
                  <TouchableOpacity
                    onPress={() => {
                      setTimePickerState({ day: activeDay, type: 'start' });
                      setFieldError('timeError', undefined);
                    }}
                    style={{
                      backgroundColor: '#fff',
                      padding: wp(3),
                      borderRadius: wp(3),
                      flex: 1,
                      marginRight: wp(2),
                      flexDirection: 'row',
                      alignItems: 'center',
                    }}>
                    <CustomImage
                      source={images.clock}
                      height={wp(5)}
                      width={wp(5)}
                      style={{ marginRight: wp(2) }}
                      resizeMode='contain'
                    />
                    <View>
                      <CustomText
                        text={translate(lngKey.StartTime)}
                        color={Colors.secondary_004}
                        fontSize={getResponsiveValue(textSize.small_2x, textSize.small_1x, textSize.small_2x, textSize.small_1x)}
                      />
                      <CustomText
                        text={activeDayData.startTime || '00:00'}
                        fontFamily={FontsVariant.FigtreeSemiBold}
                        fontSize={textSize.small_4x}
                      />
                    </View>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => {
                      setTimePickerState({ day: activeDay, type: 'end' });
                      setFieldError('timeError', undefined);
                    }}
                    style={{
                      backgroundColor: '#fff',
                      padding: wp(3),
                      borderRadius: wp(3),
                      flex: 1,
                      marginLeft: wp(2),
                      flexDirection: 'row',
                      alignItems: 'center',
                    }}>
                    <CustomImage
                      source={images.clock}
                      height={wp(5)}
                      width={wp(5)}
                      resizeMode='contain'
                      style={{ marginRight: wp(2) }}
                    />
                    <View>
                      <CustomText
                        text={translate(lngKey.EndTime)}
                        color={Colors.secondary_004}
                        fontSize={getResponsiveValue(textSize.small_2x, textSize.small_1x, textSize.small_2x, textSize.small_1x)}
                      />
                      <CustomText
                        text={activeDayData.endTime || '00:00'}
                        fontFamily={FontsVariant.FigtreeSemiBold}
                        fontSize={textSize.small_4x}
                      />
                    </View>
                  </TouchableOpacity>
                </View>
              </View>
            )}
            {!!timeError && (
              <CustomText
                text={timeError}
                fontSize={textSize.small_2x}
                fontFamily={FontsVariant.FigtreeRegular}
                style={{ color: 'red', marginTop: hp(1), textAlign: 'center' }}
              />
            )}
            <BlankSpace height={hp(2)} />
            <InputField
              inputTextFont={FontsVariant.FigtreeRegular}
              inputTextSize={textSize.small_2xl}
              variant={InputVariant.SECONDARY}
              placeHolder={translate(lngKey.Enternote)}
              keyboardType="default"
              label={`${translate(lngKey.Note)}*`}
              leftIcon={true}
              leftImage={images.inactiveassesment}
              value={values.note}
              error={errors.note}
              isEnableError={!!(errors.note && touched.note)}
              onChangeText={handleChange('note')}
              onBlur={handleBlur('note')}
              multiline
            />
            {/* Service type bullet text */}
            <BlankSpace height={hp(2)} />
            <CustomDropdown
              dropdownPosition={'top'}
              label={translate(lngKey.Services)}
              data={ServiceType}
              values={values.servicesType}
              onSelect={(value: string) => {
                setFieldValue('servicesType', value);
                // setFieldTouched('servicesType', true, false);
              }}
              placeholder={translate(lngKey.Selectyourservice)}
              leftIcon={images.person}
              multiSelector={false}
              isRequired={true}
              error={errors.servicesType}
              isEnableError={!!(errors.servicesType && touched.servicesType)}
            />
            <BlankSpace height={hp(3)} />
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                marginTop: hp(2),
              }}>
              <Button
                isButtonLoading={isPending}
                isButtonDisabled={isPending}
                title={translate(lngKey.SendRequest)}
                width={wp(90)}
                height={getResponsiveValue(hp(6), hp(12), hp(6), hp(8))}
                variant={ButtonVariant.defaultBackground}
                onPress={async () => {
                  // Validate to check for time errors and auto-navigate to problematic day
                  const validationErrors = await validateForm();
                  if ((validationErrors as any).timeError) {
                    const selectedDaysList = values.selectedDays.filter(d => d.selected);
                    const today = moment();
                    const todayDayName = today.format('dddd');
                    const isTodayInRange = today.isBetween(moment(startDate), moment(endDate), 'day', '[]');

                    for (const day of selectedDaysList) {
                      const hasInvalidTime = day.startTime === '00:00' || day.endTime === '00:00' || !day.startTime || !day.endTime;
                      const isTodayDay = isTodayInRange && day.day === todayDayName;
                      const start = moment(day.startTime, ['HH:mm', 'hh:mm A']);
                      const hasExpiredTime = isTodayDay && start.isValid() && start.isBefore(today);

                      if (hasInvalidTime || hasExpiredTime) {
                        setActiveDay(day.day);
                        break;
                      }
                    }
                  }
                  // handleSubmit marks all fields touched, validates, and calls onSubmit only if valid
                  handleSubmit();
                }}
                titleSize={getResponsiveValue(getSize(SizeType.small_4x), getSize(SizeType.large_1x), getSize(SizeType.small_4x), getSize(SizeType.medium_3x))}
              />
            </View>
          </ScrollView>

          {/* Date & Time Picker Modals */}
          <DateTimePickerModal
            isVisible={!!datePickerState}
            mode="date"
            onConfirm={handleDateConfirm}
            onCancel={() => setDatePickerState(null)}
            display="spinner"
            minimumDate={new Date()}
          />
          <DateTimePickerModal
            isVisible={!!timePickerState}
            mode="time"
            onConfirm={handleTimeConfirm}
            onCancel={() => setTimePickerState(null)}
            display="spinner"
          />
        </KeyboardAvoidingView>
      </RBSheetWrapper >
    );
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: Colors.secondary_001 }}
      contentContainerStyle={{ flexGrow: 1 }}
      showsVerticalScrollIndicator={false}
    >
      <Background isFullWidthEnabled={true}>
        {renderHeader()}
        <BlankSpace height={hp(8)} />
        {renderBody()}
        <BlankSpace height={hp(2)} />
        {renderGoEmergencyList()}
        <BlankSpace height={hp(2)} />
        {renderModal()}
      </Background>
    </ScrollView>
  );
};

export default Emergency;
