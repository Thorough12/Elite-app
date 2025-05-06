import {FlatList, StyleSheet, TouchableOpacity, View} from 'react-native';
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
import {useNavigation} from '@react-navigation/native';
import {Screens} from '../../../../Adapter/Navigation/screenTypes';

const writtenNotes = [
  {id: 1, text: 'Inserting any fantasy text', icon: images.text},
  {id: 2, text: 'Inserting any fantasy text', icon: images.text},
  {id: 3, text: 'Inserting any fantasy text', icon: images.text},
  {id: 4, text: 'Inserting any fantasy text', icon: images.text},
];

const WrittenNoteComp = () => {
  const {wp, hp} = useResponsive();
  const Colors = useColor();
  const navigation = useNavigation();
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
      borderColor: '#BD9DF080',
      borderWidth: wp(0.1),
      backgroundColor: '#EBDEFD',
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
              text="Add Written Note"
              fontSize={textSize.small_5x}
              fontFamily={FontsVariant.FigtreeMedium}
              color={Colors.secondary_001}
            />

            <TouchableOpacity
              onPress={() => navigation.navigate(Screens.WrittenNote)}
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
                  source={images.noteadd}
                  height={wp(8)}
                  width={wp(8)}
                  resizeMode="contain"
                />
              </View>
            </TouchableOpacity>
          </LinearGradient>
          {/* <BlankSpace height={hp(4)} /> */}
          <CustomText
            text={'Add Note'}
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
    return (
      <>
        <View
          style={{
            backgroundColor: Colors.default_001,
            borderTopLeftRadius: wp(3),
            borderTopRightRadius: wp(3),
            width: wp(90),
            height: wp(10),
            justifyContent: 'center',
            alignSelf: 'center',
          }}>
          <CustomText
            text={'Written Note listing'}
            fontFamily={FontsVariant.FigtreeRegular}
            fontSize={textSize.small_4x}
            color={Colors.secondary_001}
            style={{marginLeft: wp(4)}}
          />
        </View>
        <BlankSpace height={hp(1.5)} />
        <FlatList
          data={writtenNotes}
          keyExtractor={item => item.id.toString()}
          contentContainerStyle={{
            paddingHorizontal: wp(5),
            paddingBottom: hp(2),
          }}
          renderItem={({item}) => (
            <View>
              <LinearGradient
                colors={['#F1E9FF', '#F7F2FF']}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  backgroundColor: Colors.default_001,
                  paddingVertical: hp(1.5),
                  paddingHorizontal: wp(4),
                  borderRadius: 15,
                  marginBottom: hp(1.5),
                }}>
                <TouchableOpacity
                  style={{
                    width: wp(8),
                    height: wp(8),
                    borderRadius: wp(4),
                    backgroundColor: '#9667E033',
                    justifyContent: 'center',
                    alignItems: 'center',
                    marginRight: wp(3),
                  }}>
                  <CustomImage
                    source={item.icon}
                    height={wp(4.5)}
                    width={wp(4.5)}
                    resizeMode="contain"
                  />
                </TouchableOpacity>
                <CustomText
                  text={item.text}
                  fontSize={textSize.small_2xl}
                  fontFamily={FontsVariant.FigtreeSemiBold}
                  color={Colors.secondary_006}
                />
              </LinearGradient>
            </View>
          )}
        />

        <View style={{alignSelf: 'center'}}>
          <Button
            titleSize={getSize(SizeType.small_5x)}
            height={hp(6)}
            width={wp(90)}
            title={'Cancel'}
            onPress={() => console.log('testw2e')}
            variant={ButtonVariant.defaultBackground}
          />
        </View>
      </>
    );
  };

  return (
    <>
      {renderSoundBox()}
      <BlankSpace height={hp(2)} />
      {renderSoundListing()}
    </>
  );
};

export default WrittenNoteComp;
