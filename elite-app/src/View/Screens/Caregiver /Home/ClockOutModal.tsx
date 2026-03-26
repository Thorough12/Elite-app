import React from 'react';
import { View, TouchableOpacity } from 'react-native';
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

interface ClockOutModalProps {
  visible: boolean;
  onClose: () => void;
  onConfirm?: () => void;
  isLoading?: boolean;
}

const ClockOutModal: React.FC<ClockOutModalProps> = ({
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
    <RBSheetWrapper height={hp(40)} visible={visible} onClose={onClose}>
      <View>
        <TouchableOpacity
          onPress={onClose}
          style={{
            backgroundColor: '#F4EEFD',
            height: wp(10),
            width: wp(10),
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
            height={wp(3.5)}
            width={wp(3.5)}
          />
        </TouchableOpacity>
        <View
          style={{
            backgroundColor: '#9667E01A',
            borderRadius: wp(50),
            height: wp(25),
            width: wp(25),
            alignItems: 'center',
            justifyContent: 'center',
            alignSelf: 'center',
            marginTop: hp(3),
          }}>
          <View
            style={{
              backgroundColor: 'rgba(236,226,248,255)',
              borderRadius: wp(50),
              height: wp(18),
              width: wp(18),
              alignItems: 'center',
              justifyContent: 'center',
            }}>
            <CustomImage
              source={images.privacyshield}
              resizeMode="contain"
              height={wp(10)}
              width={wp(10)}
            />
          </View>
        </View>
        <BlankSpace height={hp(2)} />
        <CustomText
          text={translate(lngKey.ConfirmClockOut)}
          fontFamily={FontsVariant.FigtreeSemiBold}
          fontSize={textSize.medium_3x}
          color={'black'}
          style={{ textAlign: 'center' }}
        />
        <BlankSpace height={hp(0.5)} />
        <CustomText
          text={translate(lngKey.Pleasecompletethecareplan)}
          fontFamily={FontsVariant.FigtreeRegular}
          fontSize={textSize.small_3x}
          color={Colors.secondary_004}
          style={{ textAlign: 'center' }}
        />
        <BlankSpace height={hp(2)} />

        <BlankSpace height={hp(2)} />
        <Button
          title={translate(lngKey.YesClockOut)}
          width={wp(90)}
          height={hp(6.9)}
          variant={ButtonVariant.defaultBackground}
          onPress={onConfirm || onClose}
          titleSize={getSize(SizeType.small_4x)}
          style={{ alignSelf: 'center' }}
          isButtonDisabled={isLoading}
          isButtonLoading={isLoading}
        />
      </View>
      <BlankSpace height={hp(2)} />
    </RBSheetWrapper>
  );
};

export default ClockOutModal;
