import { Platform, StyleSheet, Text, TouchableOpacity, View, Image, ActivityIndicator } from 'react-native';
import React from 'react';
import { useResponsive } from '../../../Controller/Styles/useResponsive';
import { useColor } from '../../../Model/Color/useColor';
import { useSize } from '../../../Utils/useSize';
import Defaultbackground from '../../Components/Defaultbackground';
import CommonHeader from '../../Components/CommonHeader';
import { CustomText } from '../../Components/CustomText';
import { textSize } from '../../../Utils/textSize';
import { FontsVariant } from '../../../Utils/fontsVariant';
import { BlankSpace } from '../../Components/BlankSpace';
import ComplianceForm from '../Caregiver /Notification/ComplianceForm';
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

const ChatList = () => {
  const { wp, hp } = useResponsive();
  const Colors = useColor();
  const { hasNotch } = useSafeArea();
  const insets = useSafeAreaInsets();
  type typeOfTab = 'Agency' | 'Client' | 'Caregiver'

  const userDetails: UserType = useAppSelector(state => state.AuthSlice.USER);
  const preSelectedTab = isCaregiver(userDetails?.role) ? 'Client' : 'Caregiver'
  const [selectedTab, setselectedTab] = React.useState<typeOfTab>(preSelectedTab);

  const navigation = useNavigation();
  const chatRooms = useChatList(userDetails?.id);
  const loading = !chatRooms;

  console.log('chatRooms.....', chatRooms,loading)

  // Helper to format Firestore timestamp
  const formatMessageTime = (timestamp: any) => {
    if (!timestamp) return '';
    const date = timestamp.seconds ? new Date(timestamp.seconds * 1000) : new Date(timestamp);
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
    } else if (diffDays === 1 || (diffHours < 48 && now.getDate() !== date.getDate())) {
      return 'Yesterday';
    } else if (diffDays < 7) {
      return date.toLocaleDateString([], { weekday: 'long' });
    } else {
      return date.toLocaleDateString([], { day: '2-digit', month: 'long', year: 'numeric' });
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
      flex: 1
    },
  });

  const handleTabPress = (
    tabName: typeOfTab,
  ) => {
    setselectedTab(tabName);
  };

  const renderHeader = () => {
    return (
      <>
        <CommonHeader title={'Chat List'} isBack={true} />
      </>
    );
  };

  const renderTopTab = () => {
    return (
      <View style={styles.tabContainer}>
        <TouchableOpacity
          onPress={() => handleTabPress(preSelectedTab)}
          style={[
            styles.tabButton,
            selectedTab === preSelectedTab && styles.activeTabButton,
          ]}>
          <CustomText
            text={preSelectedTab}
            fontSize={textSize.small_3x}
            style={[
              styles.tabText,
              selectedTab === preSelectedTab && styles.activeTabText,
            ]}
          />
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => handleTabPress('Agency')}
          style={[
            styles.tabButton,
            selectedTab === 'Agency' && styles.activeTabButton,
          ]}>
          <CustomText
            text={'Agency'}
            fontSize={textSize.small_3x}
            style={[
              styles.tabText,
              selectedTab === 'Agency' && styles.activeTabText,
            ]}
          />
        </TouchableOpacity>
      </View>
    );
  };

  const renderContent = () => {
    switch (selectedTab) {
      case preSelectedTab:
        return <RenderAllChatList />;
      case 'Agency':
        return <RenderAgentChatList />;
      default:
        return null;
    }
  };

  const RenderAllChatList = () => {
    return (
      <CustomPaginatedFlatList
        data={chatRooms || []}
        isLoading={loading}
        renderItem={({ item }) => {
          const otherUser = {
            id: item.receiver?.id,
            name: item.receiverData?.full_name || item.receiverData?.name,
            profilePhoto: item.receiverData?.profile_picture_url || item.receiverData?.avatarUrl,
          };

          console.log(otherUser)
          const unreadCount = typeof item?.unreadCount === 'number' ? item.unreadCount : 0;

          return (
            <TouchableOpacity
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                paddingVertical: hp(1.5),
                borderBottomWidth: 1,
                borderColor: '#eee',
              }}
              onPress={() => (navigation as any).navigate('ChatScreen', { chatId: item.chat.id, otherUserId: otherUser.id, otherUser })}
            >
              <CustomImage
                source={otherUser.profilePhoto ? { uri: otherUser.profilePhoto } : images.defultPlaceholder}
                style={{
                  // width: 40,
                  // height: 40,
                  borderRadius: 20,
                  backgroundColor: Colors.secondary_065,
                  // marginRight: wp(3),
                
                }}
                resizeMode="cover" 
                width={40} 
                height={40}              
                />
                <BlankSpace width={10}/>
              <View style={{ flex: 1 , }}>
                <CustomText text={otherUser.name || 'User'} fontSize={textSize.small_3x} fontFamily={FontsVariant.FigtreeSemiBold} />
                {item.lastMessageData?.text === '' &&  item.lastMessageData?.fileUrl !== '' ? 
               ( item.lastMessageData?.type === 'image' ? 
                <CustomText text={'Image'} fontSize={textSize.small_2x} color={'#888'} numberOfLines={1} /> :
                <CustomText text={'File'} fontSize={textSize.small_2x} color={'#888'} numberOfLines={1} />)
                :
                <CustomText text={item.lastMessageData?.text || ''} fontSize={textSize.small_2x} color={'#888'} numberOfLines={1} />}
              </View>
              <View style={{ marginLeft: wp(2), alignItems: 'flex-end' }}>
                <CustomText text={formatMessageTime(item.lastMessageData?.timestamp)} fontSize={textSize.small_2x} color={'#aaa'} />
                {

                  unreadCount > 0 ? (
                    <View style={{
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
                      <Text style={{ color: 'white', fontSize: 12, fontWeight: 'bold' }}>
                        {unreadCount.toString()}
                      </Text>
                    </View>
                  ) : null
                }
              </View>
            </TouchableOpacity>
          );
        }}
        // keyExtractor={item => item.chat.id}
      />
    );
  };

  const RenderAgentChatList = () => {
    return (
      <CustomPaginatedFlatList
        data={[]}
        renderItem={({ item }) => {
          return (
            <View></View>
          )
        }}
      />
    )
  }

  return (
    <View style={{ flex: 1, paddingTop: hasNotch() ? insets.top / 2 : 0, backgroundColor: 'white' }}>
      {renderHeader()}
      {/* {renderTopTab()} */}
      <BlankSpace height={hp(1.5)} />
      <View style={styles.contentContainer}><RenderAllChatList /></View>
    </View>
  );
};

export default ChatList;
