import React, { useState, useEffect } from 'react';
import { View, TouchableOpacity, TextInput, ScrollView, Dimensions, Keyboard } from 'react-native';
import RBSheetWrapper from '../../../../Adapter/BottomSheet/RBSheetWraper';
import { CustomImage } from '../../../Components/CustomImage';
import { images } from '../../../../Utils/ImagePath';
import { BlankSpace } from '../../../Components/BlankSpace';
import { CustomText } from '../../../Components/CustomText';
import { FontsVariant } from '../../../../Utils/fontsVariant';
import { textSize } from '../../../../Utils/textSize';
import { Button, ButtonVariant } from '../../../Components/Button';
import { SizeType, useSize } from '../../../../Utils/useSize';
import { useResponsive } from '../../../../Controller/Styles/useResponsive';
import { useTranslate } from '../../../../i18n/useTranslate';
import { lngKey } from '../../../../i18n/lngKey';
import { useColor } from '../../../../Model/Color/useColor';
import { getResponsiveValue } from '../../../../Controller/Styles/useResponsive';

interface RejectScheduleModalProps {
  visible: boolean;
  onClose: () => void;
  onReject: (reason: string) => void;
  isLoading?: boolean;
}

const RejectScheduleModal: React.FC<RejectScheduleModalProps> = ({
  visible,
  onClose,
  onReject,
  isLoading = false,
}) => {
  const { wp, hp } = useResponsive();
  const { getSize } = useSize();
  const { translate } = useTranslate();
  const [reason, setReason] = useState('');
  const Colors = useColor();

  useEffect(() => {
    const handleOrientationChange = () => {
      onClose();
      Keyboard.dismiss();
    };

    const subscription = Dimensions.addEventListener('change', handleOrientationChange);

    return () => {
      subscription?.remove?.();
    };
  }, []);

  return (
    <RBSheetWrapper 
     height={getResponsiveValue(hp(42),wp(42),hp(42),wp(36))}
      // height={hp(40)}
      visible={visible}
      onClose={onClose}>
        <View>
      {/* <View style={{ flex: 1, paddingBottom: hp(8), top: getResponsiveValue(hp(0), hp(0), hp(0), hp(0)) }}> */}
        <TouchableOpacity
          onPress={onClose}
          style={{
            backgroundColor: '#F4EEFD',
            height: getResponsiveValue(wp(10), wp(10), wp(10), wp(5)),
            width: getResponsiveValue(wp(10), wp(10), wp(10), wp(5)),
            position: 'absolute',
            top: hp(2),
            right: wp(5),
            zIndex: 1,
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: wp(50),
            
          }}>
          <CustomImage
            source={images.cross}
            resizeMode="contain"
            height={getResponsiveValue(hp(3.5), hp(3.5), hp(3.5), hp(3))}
            width={getResponsiveValue(wp(3.5), wp(3.5), wp(3.5), wp(3))}
          />
        </TouchableOpacity>
        <View
          style={{
            backgroundColor: '#FFCDD2',
            borderRadius: wp(50),
            height: getResponsiveValue(wp(25), wp(25), wp(15), wp(15)),
            width: getResponsiveValue(wp(25), wp(25), wp(15), wp(15)),
            alignItems: 'center',
            justifyContent: 'center',
            alignSelf: 'center',
            marginTop: hp(3),
          }}>
          <View
            style={{
              backgroundColor: '#FFF0F0',
              borderRadius: wp(50),
              height: getResponsiveValue(wp(18), wp(18), wp(18), wp(12)),
              width: getResponsiveValue(wp(18), wp(18), wp(18), wp(12)),
              alignItems: 'center',
              justifyContent: 'center',
            }}>
            <CustomImage
              source={images.cross}
              resizeMode="contain"
              height={getResponsiveValue(wp(8), wp(8), wp(8), wp(5.5))}
              width={getResponsiveValue(wp(8), wp(8), wp(8), wp(5.5))}
            />
          </View>
        </View>
        <BlankSpace height={hp(2)} />
        <CustomText
          text={translate(lngKey.RejectShift)}
          fontFamily={FontsVariant.FigtreeSemiBold}
          fontSize={getResponsiveValue(textSize.medium_3x, textSize.medium_3x, textSize.medium_3x, textSize.small_4x)}
          color={'black'}
          style={{ textAlign: 'center' }}
        />
        <BlankSpace height={hp(0.5)} />
        <CustomText
          text={translate(lngKey.Pleaseprovideareason)}
          fontFamily={FontsVariant.FigtreeRegular}
          fontSize={getResponsiveValue(textSize.small_3x, textSize.small_3x, textSize.small_3x, textSize.small_1x)}
          color={Colors.secondary_004}
          style={{ textAlign: 'center' }}
        />
        <BlankSpace height={hp(1)} />
        <TextInput
          value={reason}
          onChangeText={setReason}
          placeholder="Enter reason"
          style={{
            borderWidth: 1,
            borderColor: '#ccc',
            borderRadius: 8,
            padding: 10,
            
            minHeight: getResponsiveValue(wp(15),wp(60),wp(10),wp(60)),
            marginHorizontal: wp(5),
            fontSize: getResponsiveValue(textSize.small_3x, textSize.small_3x, textSize.medium_1x, textSize.medium_1x),
            backgroundColor: '#fff',
            textAlignVertical: 'top',
          }}
          multiline
          numberOfLines={3}
        />
        <BlankSpace height={hp(2)} />
        <BlankSpace height={getResponsiveValue(hp(2), hp(2), hp(2), hp(10))} />
        <Button
          isButtonLoading={isLoading}
          isButtonDisabled={isLoading || reason.trim().length === 0}
          title={translate(lngKey.RejectShift)}
          width={wp(90)}
          height={getResponsiveValue(hp(6.9), hp(6.9), hp(6.9), hp(10))}
          variant={ButtonVariant.defaultBackground}
          onPress={() => onReject(reason)}
          titleSize={getResponsiveValue(getSize(SizeType.small_4x), getSize(SizeType.small_4x), getSize(SizeType.small_4x), getSize(SizeType.medium_5x))}
          style={{ alignSelf: 'center' }}
        />
      {/* </View> */}
      <BlankSpace height={hp(2)} />
      </View>
    </RBSheetWrapper>
  );
};

export default RejectScheduleModal;
