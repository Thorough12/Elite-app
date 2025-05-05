import {StyleSheet, Text, View} from 'react-native';
import React from 'react';
import {useResponsive} from '../../../../Controller/Styles/useResponsive';
import {useColor} from '../../../../Model/Color/useColor';
import {useSize} from '../../../../Utils/useSize';
import CommonHeader from '../../../Components/CommonHeader';
import {CustomImage} from '../../../Components/CustomImage';
import {images} from '../../../../Utils/ImagePath';
import {BlankSpace} from '../../../Components/BlankSpace';
import {CustomText} from '../../../Components/CustomText';
import {FontsVariant} from '../../../../Utils/fontsVariant';
import {textSize} from '../../../../Utils/textSize';

const VoiceNote = () => {
  const {wp, hp} = useResponsive();
  const Colors = useColor();
  const {getSize} = useSize();

  const styles = StyleSheet.create({});

  const renderHeader = () => {
    return (
      <>
        <CommonHeader title={'Voice Note'} isBack={true} />
      </>
    );
  };

  const renderVoiceSection = () => {
    return (
      <View style={{alignSelf: 'center'}}>
        <CustomImage
          source={images.soundrecord}
          resizeMode="contain"
          height={wp(100)}
          width={wp(100)}
        />
        <CustomText
          text={'00:15:00'}
          fontFamily={FontsVariant.FigtreeSemiBold}
          fontSize={textSize.medium_2x}
          color={Colors.secondary_006}
          style={{textAlign: 'center', bottom: hp(8)}}
        />
      </View>
    );
  };
  return (
    <View>
      {renderHeader()}
      <BlankSpace height={hp(3)} />
      {renderVoiceSection()}
    </View>
  );
};

export default VoiceNote;
