import { Alert, StyleSheet, Text, View, ScrollView, TouchableOpacity } from 'react-native';
import React from 'react';
import { useResponsive } from '../../../Controller/Styles/useResponsive';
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
  const { getSize } = useSize();
  const styles = StyleSheet.create({});

  // Modal state
  const [modalVisible, setModalVisible] = React.useState(false);
  const [startDate, setStartDate] = React.useState<string>(moment().format('MM/DD/YYYY'));
  const [endDate, setEndDate] = React.useState<string>(moment().add(1, 'day').format('MM/DD/YYYY'));
  const [selectedDays, setSelectedDays] = React.useState(
    DAYS_OF_WEEK.map(day => ({ day, selected: false, startTime: '00:00', endTime: '00:00' }))
  );
  const [enabledDays, setEnabledDays] = React.useState<string[]>([]);
  const [activeDay, setActiveDay] = React.useState<string | null>(null);
  const [datePickerState, setDatePickerState] = React.useState<'start' | 'end' | null>(null);
  const [timePickerState, setTimePickerState] = React.useState<{ day: string; type: 'start' | 'end' } | null>(null);

  React.useEffect(() => {
    const start = moment(startDate, 'MM/DD/YYYY');
    const end = moment(endDate, 'MM/DD/YYYY');
    
    if (!start.isValid() || !end.isValid() || end.isBefore(start)) {
      setEnabledDays([]);
      setSelectedDays(prev => prev.map(d => ({ ...d, selected: false })));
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
    setSelectedDays(newSelectedDays);

    if (activeDay && !daysInRange.includes(activeDay)) {
      setActiveDay(null);
    }
  }, [startDate, endDate]);

  // Date picker handlers
  const handleDateConfirm = (date: Date) => {
    if (datePickerState === 'start') {
      setStartDate(moment(date).format('MM/DD/YYYY'));
    } else if (datePickerState === 'end') {
      setEndDate(moment(date).format('MM/DD/YYYY'));
    }
    setDatePickerState(null);
  };

  // Time picker handlers
  const handleTimeConfirm = (date: Date) => {
    if (timePickerState) {
      const { day, type } = timePickerState;
      const timeStr = moment(date).format('hh:mm A');
      setSelectedDays(prev =>
        prev.map(d => (d.day === day ? { ...d, [type === 'start' ? 'startTime' : 'endTime']: timeStr } : d))
      );
    }
    setTimePickerState(null);
  };

  const renderHeader = () => {
    return <CommonHeader title={'Emergency'} isBack={true} />;
  };

  const renderBody = () => {
    return (
      <LinearGradientWrapper colors={['#8855D8', '#B78AFE']} style={{ alignSelf: 'center', borderRadius: wp(5) }}>
        <View style={{ paddingVertical: wp(10), width: wp(90) }}>
          <View style={{ top: hp(16) }}>
            <View
              style={{
                borderRadius: wp(50),
                height: wp(30),
                width: wp(30),
                borderWidth: wp(0.7),
                borderColor: '#FFFFFF17',
                bottom: hp(18),
                alignSelf: 'center',
                alignItems: 'center',
                justifyContent: 'center',
              }}>
              <View style={{ alignSelf: 'center' }}>
                <View
                  style={{
                    backgroundColor: Colors.secondary_001,
                    borderRadius: wp(50),
                    height: wp(18),
                    width: wp(18),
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
                    height={wp(8)}
                    width={wp(8)}
                    resizeMode="contain"
                  />
                </View>
              </View>
            </View>
            <BlankSpace height={hp(3)} />
            <View style={{ alignSelf: 'center', bottom: hp(18) }}>
              <CustomText
                text={'Click bellow for\nemergency booking'}
                fontFamily={FontsVariant.FigtreeSemiBold}
                fontSize={textSize.medium_3x}
                color={Colors.secondary_001}
                style={{ textAlign: 'center' }}
              />
              <View style={{ top: hp(3) }}>
                <Button
                  titleSize={getSize(SizeType.small_5x)}
                  height={hp(6.9)}
                  width={wp(85)}
                  isButtonDisabled={false}
                  title={'Emergency Book'}
                  onPress={() => setModalVisible(true)}
                  variant={ButtonVariant.grayBackground}
                />
              </View>
            </View>
          </View>
        </View>
      </LinearGradientWrapper>
    );
  };

  // Modal UI
  const renderModal = () => {
    const activeDayData = selectedDays.find(d => d.day === activeDay);

    return (
      <NativeModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        openModal={modalVisible}
        onBackDropPress={() => setModalVisible(false)}
        animationType={AnimationType.bottomToTop}
        imagePath={images.siren}
      >
        <View style={{ padding: wp(5), width: wp(100), backgroundColor: '#fff', borderTopLeftRadius: wp(7), borderTopRightRadius: wp(7) }}>
          <CustomText text={'Emergency Booking'} fontFamily={FontsVariant.FigtreeSemiBold} fontSize={textSize.medium_3x} style={{ textAlign: 'center', marginBottom: hp(2) }} />
          
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: hp(2) }}>
            <CalendarView label={'Start Date'} DobValue={startDate} DobValueData={startDate} placeHolder={'Select start date'} onPress={() => setDatePickerState('start')} widthPercentage={43} />
            <CalendarView label={'End Date'} DobValue={endDate} DobValueData={endDate} placeHolder={'Select end date'} onPress={() => setDatePickerState('end')} widthPercentage={43} />
          </View>

          <CustomText text={'Days'} fontFamily={FontsVariant.FigtreeSemiBold} fontSize={textSize.small_5x} style={{ marginBottom: hp(1) }} />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ paddingBottom: hp(2) }}>
            {DAYS_OF_WEEK.map(day => {
              const dayData = selectedDays.find(d => d.day === day);
              const isSelected = dayData?.selected;
              const isActive = activeDay === day;
              const isEnabled = enabledDays.includes(day);

              return (
                <TouchableOpacity
                  key={day}
                  disabled={!isEnabled}
                  onPress={() => {
                    const isCurrentlyActive = activeDay === day;
                    if (isCurrentlyActive) {
                      setSelectedDays(prev => prev.map(d => (d.day === day ? { ...d, selected: false, startTime: '', endTime: '' } : d)));
                      setActiveDay(null);
                    } else {
                      setActiveDay(day);
                      setSelectedDays(prev => {
                        const isAlreadySelected = prev.find(d => d.day === day)?.selected;
                        if (isAlreadySelected) return prev;
                        return prev.map(d => (d.day === day ? { ...d, selected: true } : d));
                      });
                    }
                  }}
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
                    <View style={{ height: wp(1.5), width: wp(1.5), borderRadius: wp(1), backgroundColor: isActive ? '#fff' : Colors.default_001, marginTop: hp(0.5) }} />
                  )}
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {activeDay && activeDayData?.selected && (
            <View style={{ backgroundColor: '#F7F2FF', borderRadius: wp(4), padding: wp(4), marginTop: hp(1) }}>
              <CustomText text={`Set time for ${activeDay}`} fontFamily={FontsVariant.FigtreeSemiBold} fontSize={textSize.small_5x} style={{ marginBottom: hp(2), textAlign: 'center' }} />
              <View style={{ flexDirection: 'row', justifyContent: 'space-around' }}>
                <TouchableOpacity
                  onPress={() => setTimePickerState({ day: activeDay, type: 'start' })}
                  style={{ backgroundColor: '#fff', padding: wp(3), borderRadius: wp(3), flex: 1, marginRight: wp(2), flexDirection: 'row', alignItems: 'center' }}
                >
                  <CustomImage source={images.clock} height={wp(5)} width={wp(5)} style={{  marginRight: wp(2) }} tintColor={Colors.default_001}/>
                  <View>
                    <CustomText text={'Start Time'} color={Colors.secondary_004} fontSize={textSize.small_2x} />
                    <CustomText text={activeDayData.startTime || '00:00'} fontFamily={FontsVariant.FigtreeSemiBold} fontSize={textSize.small_4x} />
                  </View>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => setTimePickerState({ day: activeDay, type: 'end' })}
                  style={{ backgroundColor: '#fff', padding: wp(3), borderRadius: wp(3), flex: 1, marginLeft: wp(2), flexDirection: 'row', alignItems: 'center' }}
                >
                  <CustomImage source={images.clock} height={wp(5)} width={wp(5)} style={{ marginRight: wp(2) }} tintColor={Colors.default_001}/>
                  <View>
                    <CustomText text={'End Time'} color={Colors.secondary_004} fontSize={textSize.small_2x} />
                    <CustomText text={activeDayData.endTime || '00:00'} fontFamily={FontsVariant.FigtreeSemiBold} fontSize={textSize.small_4x} />
                  </View>
                </TouchableOpacity>
              </View>
            </View>
          )}

          <BlankSpace height={hp(3)} />
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: hp(2) }}>
            {/* <Button title={'Cancel'} width={wp(40)} height={hp(6)} variant={ButtonVariant.blueTransparent} onPress={() => setModalVisible(false)} titleSize={getSize(SizeType.small_4x)} isButtonDisabled={false} /> */}
            <Button title={'Save'} width={wp(90)} height={hp(6)} variant={ButtonVariant.defaultBackground} onPress={() => { setModalVisible(false); /* handle save logic */ }} titleSize={getSize(SizeType.small_4x)} isButtonDisabled={false} />
          </View>
        </View>

        {/* Date & Time Picker Modals */}
        <DateTimePickerModal isVisible={!!datePickerState} mode="date" onConfirm={handleDateConfirm} onCancel={() => setDatePickerState(null)} display="spinner" />
        <DateTimePickerModal isVisible={!!timePickerState} mode="time" onConfirm={handleTimeConfirm} onCancel={() => setTimePickerState(null)} display="spinner" />
      </NativeModal>
    );
  };

  return (
    <Background isFullWidthEnabled={true}>
      {renderHeader()}
      <BlankSpace height={hp(8)} />
      {renderBody()}
      {renderModal()}
    </Background>
  );
};

export default Emergency;
