import {StyleSheet, TouchableOpacity, View} from 'react-native';
import React from 'react';
import {useResponsive} from '../../../../Controller/Styles/useResponsive';
import {useColor} from '../../../../Model/Color/useColor';
import {SizeType, useSize} from '../../../../Utils/useSize';
import LinearGradient from 'react-native-linear-gradient';
import {CustomText} from '../../../Components/CustomText';
import {textSize} from '../../../../Utils/textSize';
import {FontsVariant} from '../../../../Utils/fontsVariant';
import {CustomImage} from '../../../Components/CustomImage';
import {images} from '../../../../Utils/ImagePath';
import {BlankSpace} from '../../../Components/BlankSpace';
import {Button, ButtonVariant} from '../../../Components/Button';

const voiceNotes = [
  {id: 1, text: 'Inserting any fantasy text'},
  {id: 2, text: 'Inserting any fantasy text'},
  {id: 3, text: 'Inserting any fantasy text'},
  {id: 4, text: 'Inserting any fantasy text'},
];

const VoiceNoteComp = () => {
  const {wp, hp} = useResponsive();
  const Colors = useColor();
  const {getSize} = useSize();

  const styles = StyleSheet.create({
    cardContainer: {
      backgroundColor: 'white',
      borderRadius: 20,
      borderBottomRightRadius: 30,
      borderBottomLeftRadius: 30,
      overflow: 'hidden',
      alignItems: 'center',
      borderRightWidth: 1,
      borderLeftWidth: 1,
      width: wp(90),
      alignSelf: 'center',
      borderBottomWidth: 1,
      borderColor: Colors.secondary_040,
      elevation: 2,
      shadowColor: Colors.secondary_041,
      shadowOffset: {
        width: 0,
        height: 2,
      },
      shadowOpacity: 0.2,
      shadowRadius: 4,
    },
    gradientHeader: {
      width: '100%',
      height: hp(11),
      borderTopLeftRadius: 20,
      borderTopRightRadius: 20,
      alignItems: 'center',
      paddingTop: 20,
      borderRadius: 20,
    },
    iconCircle: {
      width: 70,
      height: 70,
      backgroundColor: Colors.default_001,
      borderRadius: 35,
      justifyContent: 'center',
      alignItems: 'center',
      elevation: 10,
      shadowColor: Colors.secondary_042,
      shadowOffset: {
        width: 0,
        height: 2,
      },
      shadowOpacity: 0.2,
      shadowRadius: 4,
    },
    profileSection: {
      //   marginTop: 40,
      alignItems: 'center',
      justifyContent: 'center',
      //   paddingHorizontal: 10,
    },
    locationRow: {
      flexDirection: 'row',
      alignItems: 'center',
      //   marginTop: 5,
    },
    buttonRow: {
      flexDirection: 'row',
      marginTop: 15,
      marginBottom: 20,
      justifyContent: 'space-around',
      width: '100%',
      paddingHorizontal: 15,
    },
  });

  const renderSoundBox = () => {
    return (
      <>
        <LinearGradient
          colors={[Colors.secondary_037, Colors.secondary_038]}
          style={styles.cardContainer}>
          <LinearGradient
            colors={[Colors.secondary_039, Colors.default_001]}
            style={styles.gradientHeader}>
            <CustomText
              text="Add Voice Note"
              fontSize={textSize.small_5x}
              fontFamily={FontsVariant.FigtreeMedium}
              color={Colors.secondary_001}
            />

            <TouchableOpacity
              style={{
                width: 83,
                height: 83,
                backgroundColor: Colors.secondary_037,
                borderRadius: 41,
                position: 'absolute',
                bottom: -50,
                alignSelf: 'center',
                justifyContent: 'center',
                alignItems: 'center',
              }}>
              <View style={styles.iconCircle}>
                <CustomImage
                  source={images.microphone}
                  height={wp(8)}
                  width={wp(8)}
                  resizeMode="contain"
                />
              </View>
            </TouchableOpacity>
          </LinearGradient>
          {/* <BlankSpace height={hp(4)} /> */}
          <CustomText
            text={'Tap Here'}
            fontFamily={FontsVariant.FigtreeRegular}
            fontSize={textSize.small_2xl}
            color={Colors.secondary_006}
            style={{textAlign: 'center', marginTop: hp(6)}}
          />
          <BlankSpace height={hp(6)} />
        </LinearGradient>
      </>
    );
  };

  const renderSoundListing = () => {
    return <>
        
    </>;
  };

  return (
    <>
      {renderSoundBox()}

      {renderSoundListing()}
    </>
  );
};

export default VoiceNoteComp;
