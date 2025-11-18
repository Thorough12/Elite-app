/* eslint-disable react-native/no-inline-styles */
import {
  Image,
  ImageSourcePropType,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import React, { useState } from 'react';
import { getResponsiveValue, useResponsive } from '../../Controller/Styles/useResponsive';
import { useColor } from '../../Model/Color/useColor';
import { CustomText } from './CustomText';
import { textSize } from '../../Utils/textSize';
import { FontsVariant } from '../../Utils/fontsVariant';
import { CustomImage } from './CustomImage';
import { images } from '../../Utils/ImagePath';
import { useNavigation } from '@react-navigation/native';
import { BlankSpace } from './BlankSpace';
import { UserType } from '../../Types/AuthTypes';
import { useAppSelector } from '../../Adapter/Redux/Store/useAppSelector';
import { useTranslate } from '../../i18n/useTranslate';
import { lngKey } from '../../i18n/lngKey';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type CommonHeaderPropType = {
  userName: string;
  isSearch?: boolean;
  onChatPress?: () => void;
  onBellPress?: () => void;
  onIconPress?: () => void;
  image?: ImageSourcePropType;
  hideChatIcon?: boolean;
};

// SOUGATA SET NAME ACCORDING TO USER TYPE
const DashboardHeader: React.FC<CommonHeaderPropType> = ({
  userName = 'Jane Deo',
  isSearch,
  onChatPress,
  onIconPress,
  onBellPress,
  image,
  hideChatIcon = false,
}) => {
  const { hp, wp } = useResponsive();
  const { top } = useSafeAreaInsets();
  const Colors = useColor();
  const [searchText, setSearchText] = useState('');
  const navigation = useNavigation();
  const { translate } = useTranslate();

  const userDetails: UserType = useAppSelector(state => state.AuthSlice.USER);
  const newNotification: boolean = useAppSelector(
    state => state.NotificationSlice.NEW_NOTIFICATION,
  );
  const newChatMessage: boolean = useAppSelector(
    state => state.NotificationSlice.NEW_CHAT_MESSAGE,
  );

  return (
    <View style={{
      paddingTop: hp(2),
      width: wp(90)
    }}>
      {/* Top Section */}
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}>
        {/* Greeting Text */}
        <View>
          <CustomText
            text={translate(lngKey.hello)}
            fontSize={getResponsiveValue(textSize.small_5x, textSize.small_3x, textSize.small_5x, textSize.small_2xl)}
            fontFamily={FontsVariant.FigtreeMedium}
            style={{ color: Colors.secondary_006 }}
          />
          <CustomText
            text={userName}
            fontSize={getResponsiveValue(textSize.medium_3x, textSize.small_5x, textSize.medium_3x, textSize.small_5xl)}
            fontFamily={FontsVariant.FigtreeExtraBold}
            style={{ color: Colors.default_001 }}
          />
        </View>

        {/* Icons and Profile Image */}
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: 'white',
            borderRadius: wp(7),
            height: getResponsiveValue(wp(11), wp(6.7), wp(9), wp(6)),
            paddingLeft: getResponsiveValue(wp(4), wp(2.5), wp(4), wp(2.5)),
            justifyContent: 'space-between',
          }}>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: getResponsiveValue(wp(4), wp(2), wp(3.3), wp(3)),
            }}>
            {/* Chat Icon */}

            {!hideChatIcon && (
              <TouchableOpacity onPress={onChatPress}>
                <View>
                  <CustomImage
                    source={images.chaton}
                    height={getResponsiveValue(wp(7), wp(4), wp(5), wp(3))}
                    width={getResponsiveValue(wp(7), wp(4), wp(5), wp(3))}
                    resizeMode="contain"
                  />
                  {/* Purple dot */}
                  {newChatMessage && (
                    <View
                      style={{
                        position: 'absolute',
                        top: -1,
                        right: 2,
                        height: getResponsiveValue(wp(2.8), wp(1.5), wp(2), wp(1)),
                        width: getResponsiveValue(wp(2.8), wp(1.5), wp(2), wp(1)),
                        borderRadius: wp(2.8) / 2,
                        backgroundColor: Colors.default_001,
                        borderWidth: 0.5,
                        borderColor: 'white',
                      }}
                    />
                  )}
                </View>
              </TouchableOpacity>
            )}

            {/* Bell Icon */}
            <TouchableOpacity onPress={onBellPress}>
              <View>
                <CustomImage
                  source={images.notificationbell}
                  height={getResponsiveValue(wp(7), wp(4), wp(5), wp(3))}
                  width={getResponsiveValue(wp(7), wp(4), wp(5), wp(3))}
                  resizeMode="contain"
                />
                {/* Purple dot */}
                {newNotification && (
                  <View
                    style={{
                      position: 'absolute',
                      top: -1,
                      right: 2,
                      height: getResponsiveValue(wp(2.8), wp(1.5), wp(2), wp(1)),
                      width: getResponsiveValue(wp(2.8), wp(1.5), wp(2), wp(1)),
                      borderRadius: wp(2.8) / 2,
                      backgroundColor: Colors.default_001,
                      borderWidth: 0.5,
                      borderColor: 'white',
                    }}
                  />
                )}
              </View>
            </TouchableOpacity>

            <TouchableOpacity onPress={onIconPress}>
              <CustomImage
                source={
                  userDetails?.profile_picture_url != ''
                    ? { uri: userDetails?.profile_picture_url }
                    : images.emptyProfile
                }
                resizeMode="cover"
                height={getResponsiveValue(wp(12.5), wp(7.5), wp(10.5), wp(7.5))}
                width={getResponsiveValue(wp(12.5), wp(7.5), wp(10.5), wp(7.5))}
                style={{
                  borderRadius: hp(7.5) / 2,
                  // borderWidth: 2,
                  // borderColor: Colors.secondary_001,
                }}
              />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Search Input */}
      {isSearch && (
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: '#fff',
            borderWidth: wp(0.3),
            borderColor: Colors.secondary_025,
            borderRadius: wp(20),
            paddingHorizontal: wp(4),
            paddingVertical: hp(0.8),
            marginTop: hp(2),
            height: hp(6.2),
          }}>
          <Image
            source={images.search}
            style={{ width: 20, height: 20, marginRight: 10 }}
          />
          <TextInput
            style={{
              flex: 1,
              fontSize: 16,
              color: Colors.secondary_002,
              fontWeight: '500',
              fontFamily: FontsVariant.FigtreeMedium,
            }}
            placeholder={translate(lngKey.Search)}
            placeholderTextColor="#7C7C7C"
            value={searchText}
            onChangeText={setSearchText}
          />
        </View>
      )}
    </View>
  );
};

export default DashboardHeader;
