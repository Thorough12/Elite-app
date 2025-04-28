import {
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import React from 'react';
import {FontsVariant} from '../../../Utils/fontsVariant';
import {textSize} from '../../../Utils/textSize';
import {useSize} from '../../../Utils/useSize';
import {useColor} from '../../../Model/Color/useColor';
import {useResponsive} from '../../../Controller/Styles/useResponsive';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {
  ScreenParamList,
  Screens,
} from '../../../Adapter/Navigation/screenTypes';
import Background from '../../Components/Background';
import CommonHeader from '../../Components/CommonHeader';
import {ChatData} from '../../Components/Const';
import {BlankSpace} from '../../Components/BlankSpace';
import {CustomText} from '../../Components/CustomText';
import {CustomImage} from '../../Components/CustomImage';
import {images} from '../../../Utils/ImagePath';
import ChatBackground from '../../Components/ChatBackground';

type Props = NativeStackScreenProps<ScreenParamList, Screens.Chat>;
const Chat = ({navigation}: Props): JSX.Element => {
  const {wp, hp} = useResponsive();
  const Colors = useColor();
  const {getSize} = useSize();

  const styles = StyleSheet.create({});

  const renderHeader = () => {
    return (
      <View>
        <CommonHeader title={'Elite'} isBack={true} isThreedot={true} />
      </View>
    );
  };

  const renderChat = () => {
    return (
      <>
        <FlatList
          data={ChatData}
          renderItem={({item}) => (
            <View>
              <View
                style={{
                  width: wp(100),
                  alignItems: item?.isSender ? 'flex-end' : 'flex-start',
                  // alignContent: 'flex-end',
                  paddingHorizontal: wp(5),
                }}>
                <View style={{flexDirection: 'row'}}>
                  <CustomImage
                    source={item?.isSender ? images.staticuser4 : images.user}
                    resizeMode="contain"
                    height={item.isSender ? wp(10) : wp(8)}
                    width={item.isSender ? wp(10) : wp(8)}
                    // style={{left: !item?.isSender?wp(5):0, paddingRight: wp(20)}}
                    tintColor={!item.isSender ? Colors.default_001 : null}
                  />
                  <BlankSpace width={wp(2)} />
                  <View
                    style={{
                      position: item.isSender ? 'absolute' : 'relative',
                      right: item.isSender ? wp(15) : 0,
                      // backgroundColor:'green',
                      flexDirection: 'row',
                      justifyContent: 'space-around',
                      top: hp(2),
                      alignItems: 'center',
                    }}>
                    <Text
                      style={{
                        bottom: !item.isSender ? wp(2) : 0,
                      }}>
                      {item.time}
                    </Text>
                    <BlankSpace width={wp(1)} />
                    {item.isSender ? (
                      <Text
                        style={{
                          //
                          bottom: wp(1),
                        }}>
                        .
                      </Text>
                    ) : null}
                    <BlankSpace width={wp(1)} />
                    {item.isSender ? (
                      <CustomImage
                        source={item.tickmark}
                        resizeMode="contain"
                        height={wp(4)}
                        width={wp(4)}
                      />
                    ) : null}
                  </View>
                </View>
              </View>
              <BlankSpace height={hp(1)} />
              <View
                style={{
                  width: wp(100),
                  alignSelf: 'center',
                  // backgroundColor: 'red',
                  paddingHorizontal: wp(5),
                }}>
                <View
                  style={{
                    maxWidth: wp(80),
                    elevation: 5,
                    paddingHorizontal: wp(2),
                    paddingVertical: wp(2),
                    borderBottomLeftRadius: wp(3),
                    borderTopRightRadius: wp(3),
                    borderTopLeftRadius: wp(3),
                    backgroundColor: item.isSender
                      ? Colors.default_001
                      : Colors.secondary_001,
                    marginBottom: wp(6),
                    alignSelf: item.isSender ? 'flex-end' : 'flex-start',
                  }}>
                  <CustomText
                    text={item.text}
                    fontFamily={FontsVariant.FigtreeRegular}
                    fontSize={textSize.small_3x}
                    color={
                      item.isSender
                        ? Colors.secondary_001
                        : Colors.secondary_006
                    }
                  />
                </View>
              </View>
            </View>
          )}
        />
      </>
    );
  };

  const renderChatTypingSection = () => {
    return (
      <View
        style={{
          backgroundColor: '#fff',
          width: wp(100),
          height: hp(9),
          shadowColor: '#000',
          shadowOffset: {width: 0, height: -3},
          shadowOpacity: 0.1,
          shadowRadius: 4,
          elevation: 8,
        }}>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',

            marginHorizontal: wp(5),
            marginBottom: hp(2),
            borderRadius: wp(10),
            paddingHorizontal: wp(2),
            backgroundColor: Colors.secondary_001,
            borderWidth: wp(0.3),
            height: wp(12),
            marginTop: hp(1.5),
            borderColor: Colors.secondary_002,
          }}>
          {/* Plus Button */}
          <TouchableOpacity
            style={{
              height: wp(10),
              width: wp(10),
              borderRadius: wp(5),
              backgroundColor: Colors.secondary_024,
              justifyContent: 'center',
              alignItems: 'center',
              borderWidth: 1,
              borderColor: Colors.secondary_002,
            }}>
            <CustomImage
              source={images.add} 
              resizeMode="contain"
              height={wp(5)}
              width={wp(5)}
            />
          </TouchableOpacity>

          {/* TextInput Area */}
          <View
            style={{
              flex: 1,
              backgroundColor: '#FFFFFF',
              borderRadius: wp(10),
              paddingHorizontal: wp(3),
              justifyContent: 'center',
            }}>
            <TextInput
              placeholder="Type Your Message..."
              placeholderTextColor={'#ACACAC'}
              style={{
                fontFamily: FontsVariant.FigtreeRegular,
                fontSize: textSize.small_3x,
                color: Colors.secondary_006,
                paddingVertical: 0,
              }}
              multiline={true}
            />
          </View>

          <BlankSpace width={wp(2)} />

          {/* Send Button */}
          <TouchableOpacity
            style={{
              height: wp(10),
              width: wp(10),
              borderRadius: wp(5),
              backgroundColor: Colors.default_001,
              justifyContent: 'center',
              alignItems: 'center',
            }}>
            <CustomImage
              source={images.share}
              resizeMode="contain"
              height={wp(5)}
              width={wp(5)}
              tintColor={Colors.secondary_001}
            />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <ChatBackground isFullWidthEnabled={true}>
      {renderHeader()}
      <BlankSpace height={hp(10)} />
      {renderChat()}
      {renderChatTypingSection()}
    </ChatBackground>
  );
};

export default Chat;
