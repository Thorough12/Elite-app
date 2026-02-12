/* eslint-disable react-native/no-inline-styles */
import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import React from 'react';
import { useResponsive } from '../../Controller/Styles/useResponsive';
import { useColor } from '../../Model/Color/useColor';
import { SizeType, useSize } from '../../Utils/useSize';
import { useNavigation } from '@react-navigation/native';
import { CustomText } from './CustomText';
import { FontsVariant } from '../../Utils/fontsVariant';
import { textSize } from '../../Utils/textSize';
import { BlankSpace } from './BlankSpace';
import { CustomImage } from './CustomImage';
import { images } from '../../Utils/ImagePath';
import { Button, ButtonVariant } from './Button';
import { NavigationProp } from '../../Types/types';
import { JobItem } from '../../Types/ComplainsFormType';
import moment from 'moment';
import { useAppDispatch } from '../../Adapter/Redux/Store/useAppDispatch';
import {
  applyPostJobFromList,
  deletePostJob,
} from '../../Model/Notification/notificationSlice';
import { acceptPostJob } from '../../Utils/apiComplainsForm';
import { useAppSelector } from '../../Adapter/Redux/Store/useAppSelector';
import { colorLog } from '../../Utils/colorLog';
import { useTranslate } from '../../i18n/useTranslate';
import { lngKey } from '../../i18n/lngKey';

const CareGiverJobPostComp = ({
  data,
  cardWidth,
  onPress,
}: {
  data: JobItem;
  cardWidth: number;
  onPress?: () => void;
}) => {
  const { wp, hp } = useResponsive();
  const Colors = useColor();
  const { translate } = useTranslate();
  const { getSize } = useSize();
  const navigation = useNavigation<NavigationProp>();
  const styles = StyleSheet.create({});
  const dispatch = useAppDispatch();
  const access_token = useAppSelector(state => state.AuthSlice.TOKEN);
  const { applyPostJob, isFetching } = acceptPostJob(access_token);

  const getRelativeTime = (date: string) => {
    return `Posted ${moment(date).fromNow()}`;
  };

  const formatDateWithSuffix = (dateString: string): string => {
    const date = moment(dateString);

    const day = date.date();
    const month = date.format('MMM');
    const year = date.year();

    // Determine suffix
    const getSuffix = (d: number) => {
      if (d > 3 && d < 21) return 'th';
      switch (d % 10) {
        case 1:
          return 'st';
        case 2:
          return 'nd';
        case 3:
          return 'rd';
        default:
          return 'th';
      }
    };

    return `${day}${getSuffix(day)} ${month}, ${year}`;
  };

  const onAccept = () => {
    applyPostJob(
      { job_id: data.id },
      {
        onSuccess: res => {
          colorLog.green(res);
          dispatch(applyPostJobFromList(data.id));
        },
        onError: err => {
          colorLog.red(err);
        },
      },
    );
  };

  return (
    <>
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={onPress}
        style={{
          width: cardWidth,
          height: wp(45),
          elevation: 3,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.15,
          shadowRadius: 4,
          borderRadius: wp(5),
          backgroundColor: Colors.secondary_001,
        }}>
        <View
          style={{
            backgroundColor: '#F5EEFF',
            width: wp(85),
            alignSelf: 'center',
            marginTop: hp(1),
            height: wp(28),
            borderRadius: wp(5),
          }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <View
              style={{
                backgroundColor: Colors.secondary_001,
                width: wp(23),
                marginTop: hp(1),
                marginLeft: wp(2),
                height: wp(7),
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: wp(4),
              }}>
              <CustomText
                text={formatDateWithSuffix(data?.posted_at)}
                fontFamily={FontsVariant.FigtreeMedium}
                fontSize={textSize.small_1xl}
                color={Colors.secondary_003}
              />
            </View>

            <View
              style={{
                backgroundColor: '#EBE0FA',
                width: wp(20),
                borderWidth: wp(0.1),
                borderColor: Colors.default_001,
                height: wp(8),
                marginTop: hp(1),
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: wp(3),
                marginRight: wp(2),
              }}>
              <CustomText
                text={data?.employment_type}
                fontFamily={FontsVariant.FigtreeMedium}
                fontSize={textSize.small_2x}
                color={'#78718E'}
              />
            </View>
          </View>
          <BlankSpace height={hp(1)} />
          <CustomText
            text={data?.title}
            fontFamily={FontsVariant.FigtreeSemiBold}
            fontSize={textSize.small_4x}
            color={Colors.secondary_003}
            style={{ paddingHorizontal: wp(3) }}
          />
          <BlankSpace height={hp(1)} />
          <View style={{ flexDirection: 'row', paddingHorizontal: wp(2) }}>
            <CustomImage
              source={images.marker}
              resizeMode="contain"
              height={wp(4.5)}
              width={wp(4.5)}
            />
            <BlankSpace width={wp(1)} />
            <CustomText
              text={
                data?.street_address + ', ' + data?.city + ', ' + data?.state
              }
              fontFamily={FontsVariant.FigtreeRegular}
              fontSize={textSize.small_2x}
              color={Colors.secondary_004}
            />
          </View>
        </View>

        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            marginTop: hp(1),
          }}>
          <CustomText
            text={getRelativeTime(data?.posted_at)}
            fontFamily={FontsVariant.FigtreeRegular}
            fontSize={textSize.small_1x}
            color={Colors.secondary_004}
            style={{ paddingHorizontal: wp(5), marginTop: hp(1) }}
          />
          {data.is_interest ? (
            <CustomText
              text={translate(lngKey.Applied)}
              fontFamily={FontsVariant.FigtreeBold}
              fontSize={textSize.small_3xl}
              color={Colors.default_001}
              style={{ paddingHorizontal: wp(5), marginTop: hp(1) }}
            />
          ) : (
            <Button
              titleSize={getSize(SizeType.small_4x)}
              height={hp(3.8)}
              width={'30%'}
              title={translate(lngKey.Apply)}
              variant={ButtonVariant.grayBackground1}
              onPress={() => onAccept()}
              style={{ marginRight: wp(4) }}
              isButtonLoading={isFetching}
            />
          )}
        </View>
      </TouchableOpacity>
    </>
  );
};

export default CareGiverJobPostComp;
