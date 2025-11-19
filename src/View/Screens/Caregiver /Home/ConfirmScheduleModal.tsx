import React from 'react';
import {View, TouchableOpacity, ScrollView} from 'react-native';
import RBSheetWrapper from '../../../../Adapter/BottomSheet/RBSheetWraper';
import {CustomImage} from '../../../Components/CustomImage';
import {images} from '../../../../Utils/ImagePath';
import {BlankSpace} from '../../../Components/BlankSpace';
import {CustomText} from '../../../Components/CustomText';
import {FontsVariant} from '../../../../Utils/fontsVariant';
import {textSize} from '../../../../Utils/textSize';
import { useColor } from '../../../../Model/Color/useColor';
import {Button, ButtonVariant} from '../../../Components/Button';
import {SizeType, useSize} from '../../../../Utils/useSize';
import {getResponsiveValue, useResponsive} from '../../../../Controller/Styles/useResponsive';
import {useTranslate} from '../../../../i18n/useTranslate';
import {lngKey} from '../../../../i18n/lngKey';

interface ConfirmScheduleModalProps {
  visible: boolean;
  onClose: () => void;
  onConfirm?: () => void;
  isLoading?: boolean;
}

const ConfirmScheduleModal: React.FC<ConfirmScheduleModalProps> = ({
  visible,
  onClose,
  onConfirm,
  isLoading = false,
}) => {
  const { wp, hp } = useResponsive();
  const { getSize } = useSize();
  const { translate } = useTranslate();
  const Colors = useColor();

  return (
    <RBSheetWrapper
     height={getResponsiveValue(hp(42),wp(42),hp(42),wp(36))}
      visible={visible} onClose={onClose}>
      <ScrollView style={{flex: 1 , paddingBottom : hp(8),top: getResponsiveValue(hp(2), hp(2), hp(0), hp(0))}}>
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
            backgroundColor: '#9667E01A',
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
              backgroundColor: 'rgba(236,226,248,255)',
              borderRadius: wp(50),
              height: getResponsiveValue(wp(18), wp(18), wp(18), wp(12)),
              width: getResponsiveValue(wp(18), wp(18), wp(18), wp(12)),
              alignItems: 'center',
              justifyContent: 'center',
            }}>
            <CustomImage
              source={images.clap}
              resizeMode="contain"
              height={getResponsiveValue(wp(8), wp(8), wp(8), wp(5.5))}
              width={getResponsiveValue(wp(8), wp(8), wp(8), wp(5.5))}
            />
          </View>
        </View>
        <BlankSpace height={hp(2)} />
        <CustomText
          text={translate(lngKey.ConfirmShiftAcceptance)}
          fontFamily={FontsVariant.FigtreeSemiBold}
          fontSize={getResponsiveValue(textSize.medium_3x, textSize.medium_3x, textSize.medium_3x, textSize.small_4x)}
          color={'black'}
          style={{ textAlign: 'center' }}
        />
        <BlankSpace height={hp(0.5)} />
        <CustomText
          text={translate(lngKey.Areyousureyouwanttoacceptthisshift)}
          fontFamily={FontsVariant.FigtreeRegular}
          fontSize={getResponsiveValue(textSize.small_3x, textSize.small_3x, textSize.small_3x, textSize.small_1x)}
          color={Colors.secondary_004}
          style={{ textAlign: 'center' }}
        />
        <BlankSpace height={hp(1)} />
        <CustomText
          text={translate(lngKey.Pleasefindthecertificate)}
          fontFamily={FontsVariant.FigtreeSemiBold}
          fontSize={getResponsiveValue(textSize.small_3x, textSize.small_3x, textSize.small_3x, textSize.small_1x)}
          color={'black'}
          style={{ textAlign: 'center' }}
        />
        <BlankSpace height={hp(2)} />
        <BlankSpace height={getResponsiveValue(hp(2), hp(2), hp(2), hp(10))} />
        <Button
          title={translate(lngKey.YesAcceptShift)}
          width={wp(90)}
          height={getResponsiveValue(hp(6.9), hp(6.9), hp(6.9), hp(10))}
          variant={ButtonVariant.defaultBackground}
          onPress={onConfirm || onClose}
          titleSize={getResponsiveValue(getSize(SizeType.small_4x), getSize(SizeType.small_4x), getSize(SizeType.small_4x), getSize(SizeType.medium_5x))}
          style={{alignSelf: 'center'}}
          isButtonDisabled={isLoading}
          isButtonLoading={isLoading}
        />
      </ScrollView>
      <BlankSpace height={hp(2)} />
    </RBSheetWrapper>
  );
};

export default ConfirmScheduleModal;
