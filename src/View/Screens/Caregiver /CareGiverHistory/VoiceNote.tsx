import {StyleSheet, TouchableOpacity, View} from 'react-native';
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
    return <CommonHeader title={'Voice Note'} isBack={true} />;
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

  const renderBottomControls = () => {
    return (
      <View
        style={{
          position: 'absolute',
          bottom: hp(4),
          width: '100%',
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          paddingHorizontal: wp(10),
        }}>
        <View style={{alignItems: 'center'}}>
          <TouchableOpacity
            style={{
              width: wp(15),
              height: wp(15),
              borderRadius: wp(50),
              backgroundColor: '#F1E9FF',
              justifyContent: 'center',
              alignItems: 'center',
            }}>
            <CustomImage
              source={images.cross}
              height={wp(5)}
              width={wp(5)}
              resizeMode="contain"
            />
          </TouchableOpacity>
          <BlankSpace height={hp(1)} />
          <CustomText
            text="Stop"
            fontFamily={FontsVariant.FigtreeRegular}
            fontSize={textSize.small_1xl}
            color={Colors.secondary_006}
          />
        </View>

        <View style={{alignItems: 'center'}}>
          <TouchableOpacity
            style={{
              width: wp(14),
              height: wp(14),
              borderRadius: wp(7),
              backgroundColor: Colors.default_001,
              justifyContent: 'center',
              alignItems: 'center',
            }}>
            <CustomImage
              source={images.playpause}
              height={wp(5)}
              width={wp(5)}
              resizeMode="contain"
            />
          </TouchableOpacity>
          <BlankSpace height={hp(1)} />
          <CustomText
            text="Pause"
            fontFamily={FontsVariant.FigtreeRegular}
            fontSize={textSize.small_1xl}
            color={Colors.secondary_006}
          />
        </View>

        <View style={{alignItems: 'center'}}>
          <TouchableOpacity
            style={{
              width: wp(15),
              height: wp(15),
              borderRadius: wp(50),
              backgroundColor: '#F1E9FF',
              justifyContent: 'center',
              alignItems: 'center',
            }}>
            <CustomImage
              source={images.tick}
              height={wp(8)}
              width={wp(8)}
              resizeMode="contain"
            />
          </TouchableOpacity>
          <BlankSpace height={hp(1)} />
          <CustomText
            text="Done"
            fontFamily={FontsVariant.FigtreeRegular}
            fontSize={textSize.small_1xl}
            color={Colors.secondary_006}
          />
        </View>
      </View>
    );
  };

  return (
    <View style={{flex: 1}}>
      {renderHeader()}
      <BlankSpace height={hp(3)} />
      {renderVoiceSection()}
      {renderBottomControls()}
    </View>
  );
};

export default VoiceNote;
