import {
  View,
  StyleSheet,
  TouchableOpacity,
  StyleProp,
  ViewStyle,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import React from 'react';

import { ColorObject } from '../../../Model/Color/ColorName';
import { CustomImage } from '../CustomImage';
import { BlankSpace } from '../BlankSpace';
import { CustomText } from '../CustomText';
import { getResponsiveValue, useResponsive } from '../../../Controller/Styles/useResponsive';
import { useColor } from '../../../Model/Color/useColor';
import { SizeType, useSize } from '../../../Utils/useSize';
import { textSize } from '../../../Utils/textSize';
import { FontsVariant } from '../../../Utils/fontsVariant';
import { Button, ButtonVariant } from '../Button';
import { useNavigation } from '@react-navigation/native';
import { NavigationProp } from '../../../Types/CommonTypes';
import { Screens } from '../../../Adapter/Navigation/screenTypes';
import { Schedule } from '../../../Types/AppointmentSchedule';
import {
  convertToScheduleDaysMap,
  formatDate,
  formatDateToMMDDYYYY,
  formatToAmPm,
  formatToAmPmFromUTC,
} from '../../../Utils/utilsMethods';
import { RescheduleRequest } from '../../../Types/Schedule';
import { images } from '../../../Utils/ImagePath';
import { useTranslate } from '../../../i18n/useTranslate';
import { lngKey } from '../../../i18n/lngKey';

type AppointmentCardProps = {
  cardWidth?: number;
  setShowConfirmModal?: (val: {
    status: boolean;
    body: RescheduleRequest;
    schedule_id: string;
  }) => void;
  item: Schedule;
  mainContainerStyle?: StyleProp<ViewStyle>;
  setShowRejectModal?: (val: {
    status: boolean;
    body: RescheduleRequest;
    schedule_id: string;
  }) => void;
  onPress?: () => void;
  hideWaiting?: boolean;
};

const AppointmentCard = ({
  cardWidth,
  setShowConfirmModal,
  item,
  mainContainerStyle,
  setShowRejectModal,
  onPress,
  hideWaiting = false,
}: AppointmentCardProps) => {
  const { wp, hp } = useResponsive();
  const Colors = useColor();
  const { translate } = useTranslate();
  const styles = makeStyles(Colors, hp, wp);
  const { getSize } = useSize();
  const navigation = useNavigation<NavigationProp>();
  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={() => onPress?.()}
      style={[
        styles.cardContainer, {
          width: cardWidth
        },
        mainContainerStyle
      ]}>
      <View style={styles.profileSection}>
        <View style={styles.profileRow}>
          <CustomImage
            source={
              item?.client_photo != '' && item?.client_photo != null
                ? { uri: item?.client_photo }
                : images.emptyProfile
            }
            height={getResponsiveValue(wp(13.3), wp(9.3), wp(13.3), wp(10.3))}
            width={getResponsiveValue(wp(13.3), wp(9.3), wp(13.3), wp(10.3))}
            resizeMode="cover"
            style={styles.profileImage}
          />
          <BlankSpace width={wp(4)} />
          <CustomText
            text={item?.client_name}
            fontSize={getResponsiveValue(textSize.small_4x, textSize.small_2x, textSize.small_4x, textSize.small_2x)}
            fontFamily={FontsVariant.FigtreeMedium}
            color={Colors.secondary_003}
          />
        </View>
        {!hideWaiting && (
          <View style={styles.statusBadge}>
            <CustomText
              text={translate(lngKey.Waiting)}
              fontSize={textSize.small_2x}
              fontFamily={FontsVariant.FigtreeMedium}
              color={Colors.secondary_001}
            />
          </View>
        )}
      </View>

      {item?.schedule_days?.length > 0 ? (
        item?.type !== 'Recurring Schedule' ?
          (<View style={styles.dateTimeContainer}>
            <View style={styles.dateRow}>
              <CustomImage
                source={require('../../../Assets/Images/calender.png')}
                height={getResponsiveValue(wp(5.5), wp(3), wp(5.5), wp(3))}
                width={getResponsiveValue(wp(5.5), wp(3), wp(5.5), wp(3))}
                resizeMode="contain"
              />
              <BlankSpace width={wp(2)} />
              <CustomText
                text={item?.schedule_days[0]?.date ? formatDateToMMDDYYYY(item?.schedule_days[0]?.date) : translate(lngKey.NoDataFound)}
                fontSize={getResponsiveValue(textSize.small_3x, textSize.extraSmall_4x, textSize.small_3x, textSize.extraSmall_4x)}
                fontFamily={FontsVariant.FigtreeRegular}
                color={Colors.secondary_004}
              />
            </View>

            <View style={styles.timeRow}>
              <CustomImage
                source={require('../../../Assets/Images/clock.png')}
                height={getResponsiveValue(wp(5.5), wp(3), wp(5.5), wp(3))}
                width={getResponsiveValue(wp(5.5), wp(3), wp(5.5), wp(3))}
                resizeMode="contain"
              />
              <BlankSpace width={wp(2)} />
              <CustomText
                text={formatToAmPmFromUTC(item?.schedule_days[0]?.start_time)}
                fontSize={getResponsiveValue(textSize.small_3x, textSize.extraSmall_4x, textSize.small_3x, textSize.extraSmall_4x)}
                fontFamily={FontsVariant.FigtreeRegular}
                color={Colors.secondary_004}
              />
            </View>
          </View>) :
          (<View style={[styles.dateTimeContainer, { justifyContent: 'center', alignItems: 'center' }]}>
            <CustomText
              // text={'Recurring Schedule'}
              text={`Recurring Schedule From ${item?.start_date}`}
              fontSize={getResponsiveValue(textSize.small_3x, textSize.extraSmall_4x, textSize.small_3x, textSize.extraSmall_4x)}
              fontFamily={FontsVariant.FigtreeRegular}
              color={Colors.secondary_004}
            />
          </View>)
      ) : (
        <View style={[styles.dateTimeContainer, { justifyContent: 'center' }]}>
          <CustomText
            text={translate(lngKey.Noscheduleavailable)}
            fontSize={textSize.small_3x}
            fontFamily={FontsVariant.FigtreeRegular}
            color={Colors.secondary_004}
            style={{ alignSelf: 'center' }}
          />
        </View>
      )}

      <View style={styles.locationRow}>
        <CustomImage
          source={require('../../../Assets/Images/map-pin-fill.png')}
          height={getResponsiveValue(wp(5.5), wp(3), wp(5.5), wp(3))}
          width={getResponsiveValue(wp(5.5), wp(3), wp(5.5), wp(3))}
          resizeMode="contain"
        />
        <BlankSpace width={wp(2)} />
        <CustomText
          text={item?.address ?? ''}
          fontSize={getResponsiveValue(textSize.small_3x, textSize.extraSmall_4x, textSize.small_3x, textSize.extraSmall_4x)}
          color={Colors.secondary_004}
          numberOfLines={1}
          ellipsizeMode="tail"
          style={{ width: '90%' }}
        />
      </View>

      <View style={styles.divider} />

      <BlankSpace height={hp(2.5)} />

      <View style={styles.buttonRow}>
        <View style={styles.acceptButtonWrapper}>
          <Button
            titleSize={getResponsiveValue(SizeType.small_4x, SizeType.medium_1x, SizeType.medium_3x, SizeType.medium_3x)}
            height={getResponsiveValue(hp(4.8), hp(10), hp(4.8), hp(8))}
            width={'95%'}
            title={translate(lngKey.Accept)}
            variant={ButtonVariant.defaultBackground}
            onPress={() =>
              setShowConfirmModal?.({
                status: true,
                body: {
                  start_date: item?.start_date,
                  end_date: item?.end_date,
                  schedule_days: convertToScheduleDaysMap(item?.schedule_days),
                  schedule_status: 'Accept',
                  reason: '',
                },
                schedule_id: item?.id,
              })
            }
            isButtonDisabled={false}
          />
        </View>
        <View style={styles.rejectButtonWrapper}>
          <Button
            titleSize={getResponsiveValue(SizeType.small_4x, SizeType.medium_1x, SizeType.medium_3x, SizeType.medium_3x)}
            height={getResponsiveValue(hp(4.8), hp(10), hp(4.8), hp(8))}
            width={'95%'}
            title={translate(lngKey.Reject)}
            variant={ButtonVariant.blueTransparent}
            onPress={() =>
              setShowRejectModal?.({
                status: true,
                body: {
                  start_date: item?.start_date,
                  end_date: item?.end_date,
                  schedule_days: convertToScheduleDaysMap(item?.schedule_days),
                  schedule_status: 'Reject',
                },
                schedule_id: item?.id,
              })
            }
            isButtonDisabled={false}
          />
        </View>
      </View>
      <BlankSpace height={hp(1)} />
    </TouchableOpacity>
  );
};

export default AppointmentCard;

const makeStyles = (Colors: ColorObject, hp: any, wp: any) =>
  StyleSheet.create({
    cardContainer: {
      backgroundColor: Colors.secondary_028,
      minHeight: getResponsiveValue(hp(30), hp(70), hp(30), hp(50)),
      borderRadius: 25,
      borderWidth: 0.5,
      borderColor: Colors.default_001,
      borderLeftWidth: 4,
      overflow: 'hidden',
      // marginRight: 15,
    },
    profileSection: {
      position: 'relative',
    },
    profileRow: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 15,
    },
    profileImage: {
      borderRadius: wp(13.3) / 2,
      borderWidth: 1,
      borderColor: Colors.default_001,
    },
    statusBadge: {
      position: 'absolute',
      right: 0,
      backgroundColor: Colors.secondary_029,
      height: getResponsiveValue(hp(4), hp(10), hp(4), hp(8)),
      width: wp(25),
      borderBottomLeftRadius: 20,
      alignItems: 'center',
      justifyContent: 'center',
    },
    dateTimeContainer: {
      height: getResponsiveValue(hp(5.3), hp(12), hp(4.5), hp(8)),
      backgroundColor: Colors.secondary_030,
      marginHorizontal: 15,
      borderRadius: 12,
      flexDirection: 'row',
    },
    dateRow: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      paddingLeft: 15,
    },
    timeRow: {
      flex: 0.9,
      flexDirection: 'row',
      alignItems: 'center',
    },
    locationRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 27,
      paddingVertical: 13,
    },
    divider: {
      backgroundColor: Colors.secondary_036,
      height: 1,
      marginHorizontal: 15,
    },
    buttonRow: {
      flexDirection: 'row',
      justifyContent: 'space-around',
      width: '100%',
      paddingHorizontal: 15,
    },
    acceptButtonWrapper: {
      flex: 1,
      alignItems: 'flex-start',
    },
    rejectButtonWrapper: {
      flex: 1,
      alignItems: 'flex-end',
    },
  });
