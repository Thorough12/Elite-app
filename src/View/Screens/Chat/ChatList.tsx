/* eslint-disable react/no-unstable-nested-components */
/* eslint-disable react-native/no-inline-styles */
import {
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Image,
  ActivityIndicator,
} from 'react-native';
import React from 'react';
import { getResponsiveValue, useResponsive } from '../../../Controller/Styles/useResponsive';
import { useColor } from '../../../Model/Color/useColor';
import { useSize } from '../../../Utils/useSize';
import Defaultbackground from '../../Components/Defaultbackground';
import CommonHeader from '../../Components/CommonHeader';
import { CustomText } from '../../Components/CustomText';
import { textSize } from '../../../Utils/textSize';
import { FontsVariant } from '../../../Utils/fontsVariant';
import { BlankSpace } from '../../Components/BlankSpace';
import { useSafeArea } from '../../../Adapter/SafeAreaView/useSafeArea';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import General from '../Caregiver /Notification/General';
import JobPost from '../Caregiver /Notification/JobPost';
import { isCaregiver } from '../../../Utils/utilsMethods';
import { UserType } from '../../../Types/AuthTypes';
import { useAppSelector } from '../../../Adapter/Redux/Store/useAppSelector';
import { CustomPaginatedFlatList } from '../../Components/CustomPaginatedFlatList';
import { useNavigation } from '@react-navigation/native';
import { useChatList } from '../../../Utils/firebaseChatHelpers';
import { images } from '../../../Utils/ImagePath';
import { CustomImage } from '../../Components/CustomImage';
import ChatListSkeleton from '../../../Model/Skeleton/ChatListSkeleton';
import { useTranslate } from '../../../i18n/useTranslate';
import { lngKey } from '../../../i18n/lngKey';
import { WWAnimatedView } from '../../Components/atoms';

const ChatList = () => {
  const { wp, hp } = useResponsive();
  const Colors = useColor();
  const { hasNotch } = useSafeArea();
  const insets = useSafeAreaInsets();
  const { translate } = useTranslate();

  const userDetails: UserType = useAppSelector(state => state.AuthSlice.USER);

  const navigation = useNavigation();
  const chatRooms = useChatList(userDetails?.id);
  const loading = !chatRooms;

  console.log('chatRooms.....', chatRooms, loading);

  // Helper to format Firestore timestamp
  const formatMessageTime = (timestamp: any) => {
    if (!timestamp) return '';
    const date = timestamp.seconds
      ? new Date(timestamp.seconds * 1000)
      : new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffMins < 1) {
      return 'Just now';
    } else if (diffMins < 60) {
      return `${diffMins} min ago`;
    } else if (diffHours < 24 && now.getDate() === date.getDate()) {
      return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    } else if (
      diffDays === 1 ||
      (diffHours < 48 && now.getDate() !== date.getDate())
    ) {
      return 'Yesterday';
    } else if (diffDays < 7) {
      return date.toLocaleDateString([], { weekday: 'long' });
    } else {
      return date.toLocaleDateString([], {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      });
    }
  };

  const styles = StyleSheet.create({
    tabContainer: {
      marginTop: hp(1),
      flexDirection: 'row',
      backgroundColor: '#F4EEFD',
      borderColor: Colors.secondary_043,
      borderRadius: wp(8),
      paddingVertical: hp(0.8),
      alignSelf: 'center',
      width: wp(95),
      borderWidth: wp(0.4),
      elevation: 5,
    },
    tabButton: {
      flex: 1,
      paddingVertical: wp(3.5),
      borderRadius: wp(7),
      alignItems: 'center',
      justifyContent: 'center',
    },
    activeTabButton: {
      backgroundColor: '#a879ee',
      width: wp(20),
      marginLeft: wp(2),
      marginRight: wp(2),
      borderRadius: wp(7),
      alignSelf: 'center',
    },
    tabText: {
      color: Colors.default_001,
      fontSize: textSize.small_3x,
      fontFamily: FontsVariant.FigtreeSemiBold,
    },
    activeTabText: {
      color: 'white',
    },
    contentContainer: {
      paddingHorizontal: wp(5),
      flex: 1,
    },
  });

  const renderHeader = () => {
    return (
      <WWAnimatedView type="zoomIn" duration={400} delay={100}>
        <CommonHeader title={translate(lngKey.ChatList)} isBack={true} />
      </WWAnimatedView>
    );
  };

  const RenderAllChatList = () => {
    if (loading && (!chatRooms || (chatRooms as any)?.length === 0)) {
      return <ChatListSkeleton />;
    }
    return (
      <CustomPaginatedFlatList
        data={chatRooms || []}
        isLoading={loading}
        renderItem={({ item, index }) => {
          console.log('item.....', item);
          let groupDetails = null;
          let otherUser = null;

          const isGroup = item?.isGroup || false;

          if (isGroup) {
            groupDetails = item?.groupData;
          } else {
            otherUser = {
              id: item.receiver?.id || item.receiverData?.id,
              name:
                item.receiverData?.full_name ||
                item.receiverData?.name ||
                'User',
              profilePhoto:
                item.receiverData?.profile_picture_url ||
                item.receiverData?.avatarUrl,
            };
          }

          const unreadCount =
            typeof item?.unreadCount === 'number' ? item.unreadCount : 0;
          const profilePhoto = isGroup
            ? groupDetails?.groupPicture
            : otherUser?.profilePhoto;
          const name = isGroup
            ? groupDetails?.name || 'Group Chat'
            : otherUser?.name || 'User';

          const getImageSource = () => {
            if (
              profilePhoto &&
              profilePhoto.trim() !== '' &&
              profilePhoto !== null &&
              profilePhoto !== undefined &&
              profilePhoto.includes('https')
            ) {
              return { uri: profilePhoto };
            } else {
              // Use group placeholder for group chats, default placeholder for individual chats
              return isGroup
                ? images.groupPlaceHolder
                : images.defultPlaceholder;
            }
          };

          console.log('profilePhoto', profilePhoto);
          return (
            <WWAnimatedView key={`chat-${item.chat.id}`} type="slideScale" duration={200} delay={index * 50}>
              <TouchableOpacity
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  paddingVertical: hp(1.5),
                  borderBottomWidth: 1,
                  gap: getResponsiveValue(1, 2, 3, 6),
                  paddingHorizontal: wp(2),
                  borderColor: '#eee',
                }}
                onPress={() =>
                  (navigation as any).navigate('ChatScreen', {
                    chatId: item.chat.id,
                    otherUserId: otherUser?.id,
                    otherUser: otherUser,
                    groupDetails: groupDetails,
                    isGroup: isGroup,
                  })
                }>
                <CustomImage
                  source={getImageSource()}
                  style={{
                    borderRadius: 20,
                    backgroundColor: Colors.secondary_001,
                    borderWidth: 0.4,
                    borderColor: Colors.secondary_009,
                  }}
                  resizeMode="cover"
                  width={getResponsiveValue(hp(4), wp(4.5), hp(4), wp(4))}
                  height={getResponsiveValue(hp(4), wp(4.5), hp(4), wp(4))}
                />
                <BlankSpace width={10} />
                <View style={{ flex: 1 }}>
                  <CustomText
                    text={name || 'User'}
                    fontSize={getResponsiveValue(textSize.small_5x, textSize.small_2xl, textSize.small_4x, textSize.small_2x)}
                    fontFamily={FontsVariant.FigtreeSemiBold}
                    color={Colors.default_001}
                  />
                  {item.lastMessageData?.isDeleted ? (
                    <CustomText
                      text={'This message is deleted'}
                      fontSize={getResponsiveValue(textSize.small_2x, textSize.extraSmall_4x, textSize.small_1x, textSize.extraSmall_4x)}
                      color={'#888'}
                      numberOfLines={1}
                      style={{ fontStyle: 'italic' }}
                    />
                  ) : item.lastMessageData?.text === '' &&
                    item.lastMessageData?.fileUrl !== '' ? (
                    item.lastMessageData?.type === 'image' ? (
                      <CustomText
                        text={translate(lngKey.Image)}
                        fontSize={getResponsiveValue(textSize.small_2x, textSize.small_1x, textSize.small_2x, textSize.extraSmall_4x)}
                        color={'#888'}
                        numberOfLines={1}
                      />
                    ) : (
                      <CustomText
                        text={translate(lngKey.File)}
                        fontSize={getResponsiveValue(textSize.small_2x, textSize.small_1x, textSize.small_2x, textSize.extraSmall_4x)}
                        color={'#888'}
                        numberOfLines={1}
                      />
                    )
                  ) : (
                    <CustomText
                      text={item.lastMessageData?.text || ''}
                      fontSize={getResponsiveValue(textSize.small_2x, textSize.extraSmall_4x, textSize.small_1x, textSize.extraSmall_4x)}
                      color={'#888'}
                      numberOfLines={1}
                    />
                  )}
                </View>
                <View style={{ marginLeft: wp(2), alignItems: 'flex-end' }}>
                  <CustomText
                    text={formatMessageTime(item.lastMessageData?.timestamp)}
                    fontSize={getResponsiveValue(textSize.small_2x, textSize.extraSmall_4x, textSize.small_1x, textSize.extraSmall_4x)}
                    color={'#aaa'}
                  />
                  {unreadCount > 0 ? (
                    <View
                      style={{
                        marginTop: 4,
                        alignSelf: 'center',
                        backgroundColor: Colors.default_001,
                        borderRadius: 10,
                        minWidth: 18,
                        height: 18,
                        justifyContent: 'center',
                        alignItems: 'center',
                        paddingHorizontal: 6,
                      }}>
                      <Text
                        style={{
                          color: 'white',
                          fontSize: 12,
                          fontWeight: 'bold',
                        }}>
                        {unreadCount.toString()}
                      </Text>
                    </View>
                  ) : null}
                </View>
              </TouchableOpacity>
            </WWAnimatedView>
          );
        }}
      // keyExtractor={item => item.chat.id}
      />
    );
  };

  return (
    <View
      style={{
        flex: 1,
        paddingTop: hasNotch() ? insets.top / 2 : 0,
        backgroundColor: 'white',
      }}>
      {renderHeader()}
      <BlankSpace height={hp(1.5)} />
      <View style={styles.contentContainer}>
        <RenderAllChatList />
      </View>
    </View>
  );
};

export default ChatList;
