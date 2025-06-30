import { StyleSheet, Text, View } from 'react-native';
import React, { PropsWithChildren } from 'react';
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
import { Schedule } from '../../Types/AppointmentSchedule';
import { formatDate, formatToAmPm } from '../../Utils/utilsMethods';

type AssesmentCompProp = {
  title: string;
  item?: Schedule
};

const AssesmentComp: React.FC<PropsWithChildren<AssesmentCompProp>> = ({
  title,
  item
}) => {
  const { wp, hp } = useResponsive();
  const Colors = useColor();
  const { getSize } = useSize();

  const styles = StyleSheet.create({});
  return (
    <>
      <View
        style={{
          width: wp(90),
          backgroundColor: '#F4EEFD',
           height: wp(55),
          borderRadius: wp(5),
          //margin top should be settled according to the style//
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
          }}>
          <View style={{ flexDirection: 'row' }}>
            <CustomText
              text={'Schedule Date: '}
              fontFamily={FontsVariant.FigtreeSemiBold}
              fontSize={textSize.small_4x}
              color={Colors.secondary_003}
              style={{ paddingHorizontal: wp(5), marginTop: hp(1) }}
            />
            <CustomImage
              source={images.calender}
              // tintColor={Colors.default_001}
              resizeMode="contain"
              height={wp(6)}
              width={wp(6)}
              style={{ marginTop: hp(1) }}
            />
            <BlankSpace width={wp(2)} />
            <CustomText
              text={item?.schedule_days?.[0]?.date ? 
                formatDate(item.schedule_days[0].date) :
                 '13/12/2020'}
              fontFamily={FontsVariant.FigtreeRegular}
              fontSize={textSize.small_4x}
              color={Colors.secondary_004}
              style={{ marginTop: hp(1) }}
            />
          </View>
        </View>
        <BlankSpace height={hp(1.5)} />
        <View
          style={{
            width: wp(80),
            height: wp(10),
            borderRadius: wp(3),
            backgroundColor: '#F1EAFD',
            alignSelf: 'center',
          }}>
          <View style={{ flexDirection: 'row' }}>
            <CustomText
              text={'Schedule Time: '}
              fontFamily={FontsVariant.FigtreeSemiBold}
              fontSize={textSize.small_4x}
              color={Colors.secondary_003}
              style={{ paddingHorizontal: wp(5), marginTop: hp(1) }}
            />
            <CustomImage
              source={images.clock}
              // tintColor={Colors.default_001}
              resizeMode="contain"
              height={wp(6)}
              width={wp(6)}
              style={{ marginTop: hp(1) }}
            />
            <BlankSpace width={wp(2)} />
            <CustomText
              text={
                item?.schedule_days?.[0]?.start_time
                  ? formatToAmPm(item.schedule_days[0].start_time)
                  : '02:20 AM'
              }
              fontFamily={FontsVariant.FigtreeRegular}
              fontSize={textSize.small_4x}
              color={Colors.secondary_004}
              style={{ marginTop: hp(1) }}
            />
          </View>
        </View>
        <BlankSpace height={hp(2)} />
        <View style={{ alignSelf: 'center' }}>
          <Button
            titleSize={getSize(SizeType.small_4x)}
            height={hp(5.5)}
            width={wp(83)}
            title={'View Details'}
            onPress={() => console.log('test1')}
            variant={ButtonVariant.defaultBackground}
            isButtonDisabled={false} />
        </View>
      
      </View>
    </>
  );
};

export default AssesmentComp;
