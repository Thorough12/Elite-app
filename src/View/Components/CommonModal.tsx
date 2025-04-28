/* eslint-disable react-native/no-inline-styles */
import React, { PropsWithChildren } from 'react';
import { ImageSourcePropType, View } from 'react-native';
import { lngKey } from '../../i18n/lngKey';
import { useColor } from '../../Model/Color/useColor';
import { useResponsive } from '../../Controller/Styles/useResponsive';
import { CustomImage } from './CustomImage';
import { FontsVariant } from '../../Utils/fontsVariant';
import { BlankSpace } from './BlankSpace';
import { textSize } from '../../Utils/textSize';
import { CustomText } from './CustomText';
import { Button, ButtonVariant } from './Button';
import { SizeType, useSize } from '../../Utils/useSize';
// import CustomModal from './CustomModal';
import NativeModal from './NativeModal';

type CommonModalPropType = {
  visible: boolean;
  modalOnpress: () => void;
  modalImage: string | ImageSourcePropType;
  title: string;
  subTitle: string;
  defaultBorderButtonText?: string;
  defaultBorderButtonOnpress: () => void;
  DeleteButtonOnpress?: () => void;
  CancelButtonOnpress?: () => void;
  isDeleteButton?: boolean;
  isSignOutButton?: boolean;
  signOutButtonOnPress?: () => void;
  isSureModal?: boolean;
  isAppliedJobs?: boolean;
  isMoreJobs?: boolean;
  isPending?: boolean;
  yesButtonOnPress?: () => void;
  appliedButtonOnpress?: () => void;
  moreJobsButtonOnpress?: () => void;
};

const CommonModal: React.FC<PropsWithChildren<CommonModalPropType>> = ({
  visible,
  modalOnpress,
  modalImage,
  title,
  subTitle,
  isAppliedJobs,
  defaultBorderButtonText,
  defaultBorderButtonOnpress,
  DeleteButtonOnpress,
  CancelButtonOnpress,
  signOutButtonOnPress,
  isDeleteButton,
  isSignOutButton,
  isSureModal,
  isPending,
  isMoreJobs,
  yesButtonOnPress,
  appliedButtonOnpress,
  moreJobsButtonOnpress,
}): JSX.Element => {
  const Colors = useColor();
  const { wp, hp } = useResponsive();
  const { getSize } = useSize();

  return (
    <NativeModal visible={visible} onClose={modalOnpress}>
      <View
        style={{
          backgroundColor: '#F0FCFE',
          borderRadius: wp(50),
          position: 'absolute',
          top: -hp(5),
          padding: wp(3),
          elevation: 15,
          width: wp(20),
          height: wp(20),
          shadowColor: Colors.secondary_0041,
          alignItems: 'center',
          justifyContent: 'center',
          
        }}>
        <CustomImage
          source={modalImage}
          height={wp(10)}
          width={wp(10)}
          resizeMode="contain"
        />
      </View>
      <BlankSpace height={hp(8)} />

      <View
        style={{
          // paddingVertical: hp(1),
          alignItems: 'center',
        }}>
        <CustomText
          text={title}
          style={{
            color: Colors.secondary_011,
            fontFamily: FontsVariant.InterSemiBold,
            fontSize: textSize.medium_3x,
            textAlign: 'center',
          }}
        />
        <BlankSpace height={hp(1)} />
        <CustomText
          text={subTitle}
          style={{
            color: Colors.secondary_007,
            fontFamily: FontsVariant.InterRegular,
            fontSize: textSize.small_4x,
            maxWidth: wp(80),
            textAlign: 'center',
          }}
        />
        <BlankSpace height={hp(3)} />
        {isDeleteButton ? (
          <View
            style={{
              width: wp(76),
              flexDirection: 'row',
              justifyContent: 'space-between',
            }}>
            <Button
              titleSize={getSize(SizeType.small_4x)}
              height={hp(6.9)}
              width={wp(36)}
              title={'lngKey.Delete'}
              variant={ButtonVariant.defaultBackground}
              onPress={() => DeleteButtonOnpress}
            />

            <Button
              titleSize={getSize(SizeType.small_4x)}
              height={hp(6.9)}
              width={wp(36)}
              title={'lngKey.Cancel'}
              variant={ButtonVariant.defaultBackground}
              onPress={() => CancelButtonOnpress}
            />
          </View>
        ) : isSignOutButton ? (
          <View
            style={{
              width: wp(76),
              flexDirection: 'row',
              justifyContent: 'space-between',
            }}>
            <Button
              titleSize={getSize(SizeType.small_4x)}
              height={hp(6.9)}
              width={wp(36)}
              title={'lngKey.SignOut'}
              variant={ButtonVariant.defaultBackground}
              onPress={() => signOutButtonOnPress}
            />

            <Button
              titleSize={getSize(SizeType.small_4x)}
              height={hp(6.9)}
              width={wp(36)}
              title={'lngKey.Cancel'}
              variant={ButtonVariant.defaultBackground}
              onPress={() => CancelButtonOnpress}
            />
          </View>
        ) : isSureModal ? (
          <View
            style={{
              width: wp(76),
              flexDirection: 'row',
              justifyContent: 'space-between',
            }}>
            <Button
              titleSize={getSize(SizeType.small_4x)}
              height={hp(6.9)}
              width={wp(36)}
              title={'No'}
              variant={ButtonVariant.defaultBackground}
              onPress={() => CancelButtonOnpress}
            />

            <Button
              titleSize={getSize(SizeType.small_4x)}
              height={hp(6.9)}
              width={wp(36)}
              title={'Yes'}
              variant={ButtonVariant.defaultBackground}
              onPress={() => yesButtonOnPress}
            />
          </View>
        ) : (
          <Button
            titleSize={getSize(SizeType.small_4x)}
            height={hp(7.5)}
            width={wp(90)}
            title={defaultBorderButtonText ? defaultBorderButtonText : 'OK'}
            variant={ButtonVariant.defaultBackground}
            onPress={defaultBorderButtonOnpress}
            isNext={true}
          />
        )}
        {/* {isAppliedJobs ? (
          <View
            style={{
              width: wp(76),
              flexDirection: 'row',
              justifyContent: 'space-between',
            }}>
            <Button
              titleSize={getSize(SizeType.small_4x)}
              height={hp(6.9)}
              width={wp(36)}
              title={'More Jobs'}
              variant={ButtonVariant.skyTransparent}
              onPress={() => moreJobsButtonOnpress}
            />

            <Button
              titleSize={getSize(SizeType.small_4x)}
              height={hp(6.9)}
              width={wp(36)}
              title={'Applied Jobs'}
              variant={ButtonVariant.defaultBackground}
              onPress={() => appliedButtonOnpress}
            />
          </View>
        ) : (
          <Button
            titleSize={getSize(SizeType.small_4x)}
            height={hp(6.9)}
            width={wp(75)}
            title={defaultBorderButtonText}
            variant={ButtonVariant.defaultBackground}
            onPress={() => defaultBorderButtonOnpress}
          />
        )} */}
        <BlankSpace height={hp(4)} />
      </View>
    </NativeModal>
  );
};

export default CommonModal;
