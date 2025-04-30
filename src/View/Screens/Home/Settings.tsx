import {FlatList, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import React from 'react';
import Background from '../../Components/Background';
import {useResponsive} from '../../../Controller/Styles/useResponsive';
import {useColor} from '../../../Model/Color/useColor';
import {useSize} from '../../../Utils/useSize';
import CommonHeader from '../../Components/CommonHeader';
import {BlankSpace} from '../../Components/BlankSpace';
import {CustomImage} from '../../Components/CustomImage';
import {images} from '../../../Utils/ImagePath';
import {CustomText} from '../../Components/CustomText';
import {FontsVariant} from '../../../Utils/fontsVariant';
import {textSize} from '../../../Utils/textSize';
import {SettingsData} from '../../Components/Const';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {
  ScreenParamList,
  Screens,
} from '../../../Adapter/Navigation/screenTypes';

type Props = NativeStackScreenProps<ScreenParamList, Screens.Settings>;
const Settings = ({navigation}: Props): JSX.Element => {
  const {wp, hp} = useResponsive();
  const Colors = useColor();
  const {getSize} = useSize();

  const styles = StyleSheet.create({
    mainContainer: {
      backgroundColor: Colors.secondary_007,
      width: wp(44),
      height: wp(30),
      borderRadius: wp(8),
      borderWidth: wp(0.2),
      borderColor: Colors.secondary_013,
      borderBottomWidth: wp(0.7),
      alignItems: 'center',
      elevation: 8,
      shadowColor: Colors.default_001,
      paddingTop: wp(6),
      paddingHorizontal: wp(3),
    },
    iconCircle: {
      position: 'absolute',
      top: wp(3),
      left: wp(3),
      backgroundColor: '#F0E7FF',
      borderRadius: wp(50),
      width: wp(13),
      height: wp(13),
      borderWidth: wp(0.3),
      borderColor: '#9667E01A',
      elevation: 2,
      shadowColor: Colors.secondary_016,
      justifyContent: 'center',
      alignItems: 'center',
    },
    itemText: {
      textAlign: 'center',
      marginTop: wp(10),
      flexDirection: 'row',
      alignItems: 'center',
    },
  });

  const renderHeader = () => {
    return <CommonHeader title={'Settings'} isBack={true} />;
  };

  const renderProfileBar = () => {
    return (
      <View
        style={{
          backgroundColor: Colors.default_001,
          width: wp(90),
          height: wp(20),
          alignSelf: 'center',
          borderRadius: wp(5),
        }}>
        <View
          style={{
            flexDirection: 'row',
            marginTop: hp(2),
            alignItems: 'center',
            paddingHorizontal: wp(4),
          }}>
          <CustomImage
            source={images.staticuser4}
            resizeMode="contain"
            height={wp(12)}
            width={wp(12)}
          />
          <BlankSpace width={wp(3)} />
          <CustomText
            text={'Jane Doe'}
            fontFamily={FontsVariant.FigtreeSemiBold}
            fontSize={textSize.medium_1x}
            color={Colors.secondary_001}
          />
          <TouchableOpacity
            onPress={() => navigation.navigate(Screens.ProfileDetails)}
            style={{
              backgroundColor: Colors.secondary_007,
              borderRadius: wp(50),
              height: wp(10),
              width: wp(10),
              alignItems: 'center',
              justifyContent: 'center',
              position: 'absolute',
              right: wp(4),
            }}>
            <CustomImage
              source={images.rightarrow}
              resizeMode="contain"
              height={wp(4.5)}
              width={wp(4.5)}
            />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  const renderTabs = () => {
    return (
      <View style={{alignSelf: 'center'}}>
        <FlatList
          showsVerticalScrollIndicator={false}
          data={SettingsData}
          numColumns={2}
          keyExtractor={(item, index) => index.toString()}
          renderItem={({item}) => (
            <View style={{paddingHorizontal: wp(2), paddingVertical: wp(2)}}>
              <View style={styles.mainContainer}>
                {/* Icon Bubble */}
                <View style={styles.iconCircle}>
                  <CustomImage
                    source={item.icon}
                    resizeMode="contain"
                    height={wp(7)}
                    width={wp(7)}
                  />
                </View>
                <BlankSpace height={hp(0.5)} />
                {/* Title Text */}
                <View style={styles.itemText}>
                  <CustomText
                    text={item.title}
                    fontFamily={FontsVariant.FigtreeSemiBold}
                    fontSize={textSize.small_3x}
                    color={Colors.secondary_006}
                    style={{right: wp(3)}}
                  />
                  <TouchableOpacity
                    onPress={() => {
                      if (item.id === 3) {
                        navigation.navigate(Screens.LanguageSelection);
                      } else if (item.id === 2) {
                        navigation.navigate(Screens.ChangePassword);
                      } else if (item.id === 1) {
                        navigation.navigate(Screens.Support);
                      } else if (item.id === 5) {
                        navigation.navigate(Screens.History);
                      } else if (item.id === 6) {
                        navigation.navigate(Screens.Assesment);
                      }
                    }}
                    style={{
                      borderRadius: wp(50),
                      borderWidth: wp(0.4),
                      height: wp(9.5),
                      width: wp(9.5),
                      alignContent: 'center',
                      justifyContent: 'center',
                      borderColor: Colors.secondary_015,
                      backgroundColor:
                        item.id === 2
                          ? Colors.default_001
                          : Colors.secondary_007,
                      marginLeft: wp(5),
                      alignItems: 'center',
                      left: wp(4),
                    }}>
                    <CustomImage
                      source={images.sidearrow}
                      resizeMode="contain"
                      height={wp(4)}
                      width={wp(4)}
                      tintColor={
                        item.id === 2 ? Colors.secondary_001 : '#B78AFE'
                      }
                    />
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          )}
        />
      </View>
    );
  };

  return (
    <Background isFullWidthEnabled={true}>
      {renderHeader()}
      <BlankSpace height={hp(8)} />
      {renderProfileBar()}
      <BlankSpace height={hp(3)} />
      {renderTabs()}
    </Background>
  );
};

export default Settings;
