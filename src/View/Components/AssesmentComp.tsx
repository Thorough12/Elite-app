import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useResponsive } from '../../Controller/Styles/useResponsive';
import { useColor } from '../../Model/Color/useColor';
import { SizeType, useSize } from '../../Utils/useSize';
import { CustomText } from './CustomText';
import { FontsVariant } from '../../Utils/fontsVariant';
import { textSize } from '../../Utils/textSize';
import { BlankSpace } from './BlankSpace';
import { CustomImage } from './CustomImage';
import { images } from '../../Utils/ImagePath';
import { Button, ButtonVariant } from './Button';
import { formatDate, formatDateToMMDDYYYY, formatToAmPm } from '../../Utils/utilsMethods';
import { useTranslate } from '../../i18n/useTranslate';
import { lngKey } from '../../i18n/lngKey';

type AssesmentCompProp = {
  title: string;
  date?: string;
  time?: string;
  onViewDetails?: () => void;
};

const AssesmentComp: React.FC<AssesmentCompProp> = ({
  title,
  date,
  time,
  onViewDetails,
}) => {
  const { wp, hp } = useResponsive();
  const Colors = useColor();
  const { translate } = useTranslate();
  const { getSize } = useSize();

  return (
    <View
      style={{
        width: wp(90),
        backgroundColor: '#F4EEFD',
        borderRadius: wp(5),
        marginTop: hp(3),
        alignSelf: 'center',
        borderWidth: wp(0.1),
        borderColor: Colors.default_001,
      }}>
      <CustomText
        text={title}
        fontFamily={FontsVariant.FigtreeSemiBold}
        fontSize={textSize.small_4x}
        color={Colors.secondary_003}
        style={{ marginTop: hp(2), paddingHorizontal: wp(5) }}
      />

      <BlankSpace height={hp(1.5)} />

      <View
        style={{
          width: wp(80),
          height: wp(10),
          borderRadius: wp(3),
          backgroundColor: '#F1EAFD',
          alignSelf: 'center',
          flexDirection: 'row',
          alignItems: 'center',
          paddingHorizontal: wp(5),
        }}>
        <CustomText
          text={translate(lngKey.ScheduleDate)}
          fontFamily={FontsVariant.FigtreeSemiBold}
          fontSize={textSize.small_4x}
          color={Colors.secondary_003}
        />
        <BlankSpace width={wp(2)} />
        <CustomImage
          source={images.calender}
          resizeMode="contain"
          height={wp(6)}
          width={wp(6)}
        />
        <BlankSpace width={wp(2)} />
        <CustomText
          text={date ? formatDateToMMDDYYYY(date) : translate(lngKey.NoDataFound)}
          fontFamily={FontsVariant.FigtreeRegular}
          fontSize={textSize.small_4x}
          color={Colors.secondary_004}
        />
      </View>

      <BlankSpace height={hp(1.5)} />

      <View
        style={{
          width: wp(80),
          height: wp(10),
          borderRadius: wp(3),
          backgroundColor: '#F1EAFD',
          alignSelf: 'center',
          flexDirection: 'row',
          alignItems: 'center',
          paddingHorizontal: wp(5),
        }}>
        <CustomText
          text={translate(lngKey.ScheduleTime)}
          fontFamily={FontsVariant.FigtreeSemiBold}
          fontSize={textSize.small_4x}
          color={Colors.secondary_003}
        />
        <BlankSpace width={wp(2)} />
        <CustomImage
          source={images.clock}
          resizeMode="contain"
          height={wp(6)}
          width={wp(6)}
        />
        <BlankSpace width={wp(2)} />
        <CustomText
          text={time ? formatToAmPm(time) : 'N/A'}
          fontFamily={FontsVariant.FigtreeRegular}
          fontSize={textSize.small_4x}
          color={Colors.secondary_004}
        />
      </View>

      <BlankSpace height={hp(2)} />

      {onViewDetails && (
        <>
          <View style={{ alignSelf: 'center' }}>
            <Button
              titleSize={getSize(SizeType.small_4x)}
              height={hp(5.5)}
              width={wp(83)}
              title="View Details"
              onPress={onViewDetails}
              variant={ButtonVariant.defaultBackground}
              isButtonDisabled={false}
            />
          </View>
          <BlankSpace height={hp(2)} />
        </>
      )}
    </View>
  );
};

export default AssesmentComp;
