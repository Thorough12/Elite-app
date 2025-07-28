import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { Pressable, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { useResponsive } from '../../../Controller/Styles/useResponsive';
import { useColor } from '../../../Model/Color/useColor';
import { SizeType, useSize } from '../../../Utils/useSize';
import { CustomImage } from '../CustomImage';
import { BlankSpace } from '../BlankSpace';
import { CustomText } from '../CustomText';
import { FontsVariant } from '../../../Utils/fontsVariant';
import { textSize } from '../../../Utils/textSize';
import { images } from '../../../Utils/ImagePath';
import { Button, ButtonVariant } from '../Button';
import RBSheetWrapper from '../../../Adapter/BottomSheet/RBSheetWraper';
import moment from 'moment';
import CalendarView from '../CalenderView';
import { InputField, InputVariant } from '../InputField';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import { END_POINTS } from '../../../Utils/constants';
import { useMutation } from '@tanstack/react-query';
import { apiServices } from '../../../Adapter/Axios/axiosService';
import { ToastMessage } from '../../../Adapter/Alert/ToastMessage';
import { errorTypes } from '../../../Types/types';
import { ErrorMethods } from '../../../Utils/ErrorHandler';
import { handleGetLocation } from '../../../Utils/utilsMethods';
import { useAppSelector } from '../../../Adapter/Redux/Store/useAppSelector';
import { useScheduleAcceptOrRejectAPI } from '../../../Utils/apiAppointmentsMethods';
import { useAppDispatch } from '../../../Adapter/Redux/Store/useAppDispatch';
import { rejectNewAppointment, rejectOpenAppointment, rejectUpcomingAppointment } from '../../../Model/Appointment/appointmentSlice';

type RescheduleCardProps = {
    scheduleId: string;
    visible?: boolean;
    onClose?: () => void;
};

interface DayData {
    day: string;
    selected: boolean;
    startTime: string;
    endTime: string;
}

const DAYS_OF_WEEK = [
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
    'Sunday',
] as const;

const INITIAL_DAY_STATE: DayData[] = DAYS_OF_WEEK.map(day => ({
    day,
    selected: false,
    startTime: '00:00',
    endTime: '00:00'
}));

export const RescheduleCard: React.FC<RescheduleCardProps> = ({ visible, onClose, scheduleId }) => {
    const { wp, hp } = useResponsive();
    const Colors = useColor();
    const { getSize } = useSize();

    const [modalVisible, setModalVisible] = useState(false);
    const [startDate, setStartDate] = useState<string>(moment().format('YYYY-MM-DD'));
    const [endDate, setEndDate] = useState<string>(moment().add(1, 'day').format('YYYY-MM-DD'));
    const [selectedDays, setSelectedDays] = useState<DayData[]>(INITIAL_DAY_STATE);
    const [enabledDays, setEnabledDays] = useState<string[]>([]);
    const [activeDay, setActiveDay] = useState<string | null>(null);
    const [datePickerState, setDatePickerState] = useState<'start' | 'end' | null>(null);
    const [timePickerState, setTimePickerState] = useState<{ day: string; type: 'start' | 'end' } | null>(null);
    const [note, setNote] = useState<string>('');
    const access_token = useAppSelector((state) => state.AuthSlice.TOKEN);
    const { scheduleAcceptOrReject, isAcceptingOrRejecting } = useScheduleAcceptOrRejectAPI(access_token);
    const dispatch = useAppDispatch();

    // Memoized active day data
    const activeDayData = useMemo(() =>
        selectedDays.find(d => d.day === activeDay),
        [selectedDays, activeDay]
    );

    // Effect to handle modal visibility
    useEffect(() => {
        setModalVisible(!!visible);
    }, [visible]);

    // CRITICAL: Calculate enabled days based on date range (This was missing!)
    useEffect(() => {
        const start = moment(startDate, 'YYYY-MM-DD');
        const end = moment(endDate, 'YYYY-MM-DD');

        if (!start.isValid() || !end.isValid() || end.isBefore(start)) {
            setEnabledDays([]);
            setSelectedDays(INITIAL_DAY_STATE);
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

        // Reset days that are no longer in range
        setSelectedDays(prev => prev.map(d => {
            if (!daysInRange.includes(d.day)) {
                return { ...d, selected: false, startTime: '00:00', endTime: '00:00' };
            }
            return d;
        }));

        // Reset active day if it's no longer enabled
        if (activeDay && !daysInRange.includes(activeDay)) {
            setActiveDay(null);
        }
    }, [startDate, endDate, activeDay]);

    // Optimized date picker handler
    const handleDateConfirm = useCallback((date: Date) => {
        const formattedDate = moment(date).format('YYYY-MM-DD');

        if (datePickerState === 'start') {
            setStartDate(formattedDate);
        } else if (datePickerState === 'end') {
            setEndDate(formattedDate);
        }
        setDatePickerState(null);
    }, [datePickerState]);

    // Optimized time picker handler
    const handleTimeConfirm = useCallback((date: Date) => {
        if (!timePickerState) return;

        const { day, type } = timePickerState;
        const timeStr = moment(date).format('hh:mm A');

        setSelectedDays(prev =>
            prev.map(d =>
                d.day === day
                    ? { ...d, [type === 'start' ? 'startTime' : 'endTime']: timeStr }
                    : d
            )
        );
        setTimePickerState(null);
    }, [timePickerState]);

    // Optimized day selection handler
    const handleDayPress = useCallback((day: string) => {
        const isCurrentlyActive = activeDay === day;

        if (isCurrentlyActive) {
            // Deselect the day
            setSelectedDays(prev =>
                prev.map(d =>
                    d.day === day
                        ? { ...d, selected: false, startTime: '00:00', endTime: '00:00' }
                        : d
                )
            );
            setActiveDay(null);
        } else {
            // Select/activate the day
            setActiveDay(day);
            setSelectedDays(prev => {
                const isAlreadySelected = prev.find(d => d.day === day)?.selected;
                if (isAlreadySelected) return prev;

                return prev.map(d =>
                    d.day === day ? { ...d, selected: true } : d
                );
            });
        }
    }, [activeDay]);

    // Validation function
    const validateAndFormatDays = useCallback((
        daysArray: DayData[]
    ): false | Record<string, { start_time: string; end_time: string }> => {
        const selectedDaysOnly = daysArray.filter(day => day.selected);

        if (selectedDaysOnly.length === 0) {
            ToastMessage.TOAST_LONG_BOTTOM('Please select at least one day.');
            return false;
        }

        for (const day of selectedDaysOnly) {
            if (day.startTime === '00:00' || day.endTime === '00:00') {
                ToastMessage.TOAST_LONG_BOTTOM(`Please set a valid start and end time for ${day.day}.`);
                return false;
            }

            const start = moment(day.startTime, ['HH:mm', 'hh:mm A']);
            const end = moment(day.endTime, ['HH:mm', 'hh:mm A']);

            if (!start.isValid() || !end.isValid()) {
                ToastMessage.TOAST_LONG_BOTTOM(`Invalid time format for ${day.day}.`);
                return false;
            }

            if (!start.isBefore(end)) {
                ToastMessage.TOAST_LONG_BOTTOM(`Start time must be before end time for ${day.day}.`);
                return false;
            }
        }

        const result: Record<string, { start_time: string; end_time: string }> = {};
        selectedDaysOnly.forEach(day => {
            result[day.day.toLowerCase()] = {
                start_time: moment(day.startTime, ['HH:mm', 'hh:mm A']).format('HH:mm'),
                end_time: moment(day.endTime, ['HH:mm', 'hh:mm A']).format('HH:mm'),
            };
        });

        return result;
    }, []);

    // Reset form state
    const resetFormState = useCallback(() => {
        setSelectedDays(INITIAL_DAY_STATE);
        setEnabledDays([]);
        setActiveDay(null);
        setStartDate(moment().format('YYYY-MM-DD'));
        setEndDate(moment().add(1, 'day').format('YYYY-MM-DD'));
        setNote('');
    }, []);


    // Handle close modal
    const handleCloseModal = useCallback(() => {
        resetFormState();
        setModalVisible(false);
        onClose?.();
    }, [onClose]);

    // Handle form submission
    const handleSubmit = useCallback(async () => {
        const schedule_days = validateAndFormatDays(selectedDays);
        if (!schedule_days) return;

        const body = {
            start_date: startDate,
            end_date: endDate,
            schedule_days,
            schedule_status: "Reschedule",
            reason: note
        };
        scheduleAcceptOrReject({
            scheduleId: scheduleId,
            body,
        })
            .then((res: any) => {
                dispatch(rejectNewAppointment(scheduleId));
                dispatch(rejectUpcomingAppointment(scheduleId));
                dispatch(rejectOpenAppointment(scheduleId));
                resetFormState();
                setModalVisible(false);
                onClose?.();
            })
            .catch((error: errorTypes) => {
                console.log('API Error:', error);
                ErrorMethods.errorHandler(error);
            });
    }, [selectedDays, startDate, endDate, note, validateAndFormatDays]);

    // Render day item
    const renderDayItem = useCallback(({ day, isSelected, isActive, isEnabled }: {
        day: string;
        isSelected: boolean;
        isActive: boolean;
        isEnabled: boolean;
    }) => (
        <TouchableOpacity
            key={day}
            disabled={!isEnabled}
            onPress={() => handleDayPress(day)}
            style={{
                backgroundColor: isActive ? Colors.default_001 : '#F4EEFD',
                borderRadius: wp(5),
                marginRight: wp(2),
                alignItems: 'center',
                justifyContent: 'center',
                height: hp(7),
                width: wp(14),
                opacity: isEnabled ? 1 : 0.4,
            }}
        >
            <CustomText
                fontFamily={FontsVariant.FigtreeSemiBold}
                fontSize={textSize.small_4x}
                text={day.slice(0, 3)}
                color={isActive ? '#fff' : isEnabled ? Colors.secondary_004 : '#C0C0C0'}
            />
            <BlankSpace height={hp(0.2)} />
            {isSelected && (
                <View style={{
                    height: wp(1.5),
                    width: wp(1.5),
                    borderRadius: wp(1),
                    backgroundColor: isActive ? '#fff' : Colors.default_001,
                    marginTop: hp(0.5)
                }} />
            )}
        </TouchableOpacity>
    ), [handleDayPress, Colors, wp, hp]);

    return (
        <RBSheetWrapper
            height={hp(70)}
            visible={modalVisible}
            onClose={handleCloseModal}
        >
            <ScrollView
                style={{ flexGrow: 1 }}
                contentContainerStyle={{
                    padding: wp(5),
                    paddingBottom: hp(15),
                    width: wp(100),
                    backgroundColor: '#fff',
                    borderTopLeftRadius: wp(7),
                    borderTopRightRadius: wp(7),
                }}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
            >
                <BlankSpace height={hp(2)} />

                {/* Date Selection */}
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: hp(2) }}>
                    <CalendarView
                        label={'Start Date'}
                        DobValue={startDate}
                        DobValueData={startDate}
                        placeHolder={'Select start date'}
                        onPress={() => setDatePickerState('start')}
                        widthPercentage={43}
                    />
                    <CalendarView
                        label={'End Date'}
                        DobValue={endDate}
                        DobValueData={endDate}
                        placeHolder={'Select end date'}
                        onPress={() => setDatePickerState('end')}
                        widthPercentage={43}
                    />
                </View>

                {/* Days Selection */}
                <CustomText
                    text={'Days'}
                    fontSize={textSize.small_4x}
                    fontFamily={FontsVariant.FigtreeSemiBold}
                    style={{ marginBottom: hp(1), color: Colors.secondary_014 }}
                />
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ paddingBottom: hp(2) }}>
                    {DAYS_OF_WEEK.map(day => {
                        const dayData = selectedDays.find(d => d.day === day);
                        const isSelected = dayData?.selected || false;
                        const isActive = activeDay === day;
                        const isEnabled = enabledDays.includes(day);

                        return renderDayItem({ day, isSelected, isActive, isEnabled });
                    })}
                </ScrollView>

                {/* Time Selection */}
                {activeDay && activeDayData?.selected && (
                    <View style={{
                        backgroundColor: '#F7F2FF',
                        borderRadius: wp(4),
                        padding: wp(4),
                        marginTop: hp(1)
                    }}>
                        <CustomText
                            text={`Set time for ${activeDay}`}
                            fontSize={textSize.small_4x}
                            fontFamily={FontsVariant.FigtreeSemiBold}
                            style={{ marginBottom: hp(2), textAlign: 'center', color: Colors.secondary_014 }}
                        />
                        <View style={{ flexDirection: 'row', justifyContent: 'space-around' }}>
                            {/* Start Time */}
                            <TouchableOpacity
                                onPress={() => setTimePickerState({ day: activeDay, type: 'start' })}
                                style={{
                                    backgroundColor: '#fff',
                                    padding: wp(3),
                                    borderRadius: wp(3),
                                    flex: 1,
                                    marginRight: wp(2),
                                    flexDirection: 'row',
                                    alignItems: 'center'
                                }}
                            >
                                <CustomImage source={images.clock} height={wp(5)} width={wp(5)} style={{ marginRight: wp(2) }} />
                                <View>
                                    <CustomText text={'Start Time'} color={Colors.secondary_004} fontSize={textSize.small_2x} />
                                    <CustomText
                                        text={activeDayData.startTime || '00:00'}
                                        fontFamily={FontsVariant.FigtreeSemiBold}
                                        fontSize={textSize.small_4x}
                                    />
                                </View>
                            </TouchableOpacity>

                            {/* End Time */}
                            <TouchableOpacity
                                onPress={() => setTimePickerState({ day: activeDay, type: 'end' })}
                                style={{
                                    backgroundColor: '#fff',
                                    padding: wp(3),
                                    borderRadius: wp(3),
                                    flex: 1,
                                    marginLeft: wp(2),
                                    flexDirection: 'row',
                                    alignItems: 'center'
                                }}
                            >
                                <CustomImage source={images.clock} height={wp(5)} width={wp(5)} style={{ marginRight: wp(2) }} />
                                <View>
                                    <CustomText text={'End Time'} color={Colors.secondary_004} fontSize={textSize.small_2x} />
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

                <BlankSpace height={hp(2)} />

                {/* Reason Input */}
                <InputField
                    inputTextFont={FontsVariant.FigtreeRegular}
                    inputTextSize={textSize.small_2xl}
                    variant={InputVariant.SECONDARY}
                    placeHolder={'Enter reason for reschedule'}
                    keyboardType="default"
                    label={'Reason'}
                    leftIcon={true}
                    leftImage={images.inactiveassesment}
                    value={note}
                    onChangeText={setNote}
                    multiline
                />

                {/* Reschedule Info */}
                <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: hp(2) }}>
                    <Text style={{ fontSize: textSize.small_5xl, color: Colors.secondary_014, marginRight: wp(2) }}>•</Text>
                    <CustomText
                        text={"Request type: "}
                        fontSize={textSize.small_4x}
                        color={Colors.secondary_014}
                        style={{ marginRight: wp(1) }}
                    />
                    <CustomText
                        text={'Reschedule'}
                        fontSize={textSize.small_4x}
                        color={Colors.default_001}
                        fontFamily={FontsVariant.FigtreeSemiBold}
                    />
                </View>

                <BlankSpace height={hp(3)} />

                {/* Submit Button */}
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: hp(2) }}>
                    <Button
                        isButtonLoading={isAcceptingOrRejecting}
                        isButtonDisabled={isAcceptingOrRejecting}
                        title={'Send Request'}
                        width={wp(90)}
                        height={hp(6)}
                        variant={ButtonVariant.defaultBackground}
                        onPress={handleSubmit}
                        titleSize={getSize(SizeType.small_4x)}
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
        </RBSheetWrapper>
    );
};