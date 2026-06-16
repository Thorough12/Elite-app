import {
  FlatList,
  StatusBar,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Linking,
  Image,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Alert,
  LayoutAnimation,
  UIManager,
  TouchableWithoutFeedback,
} from 'react-native';

const customLayoutAnimation = {
  duration: 200,
  update: {
    type: LayoutAnimation.Types.easeInEaseOut,
  },
  create: {
    type: LayoutAnimation.Types.easeInEaseOut,
    property: LayoutAnimation.Properties.opacity,
  },
  delete: {
    type: LayoutAnimation.Types.easeInEaseOut,
    property: LayoutAnimation.Properties.opacity,
  },
};

if (Platform.OS === 'android') {
  if (UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
  }
}
import React, { useEffect, useState, useRef, useCallback, JSX } from 'react';
import { Animated as RNAnimated } from 'react-native';
import { FontsVariant } from '../../../Utils/fontsVariant';
import { textSize } from '../../../Utils/textSize';
import { useSize } from '../../../Utils/useSize';
import { useColor } from '../../../Model/Color/useColor';
import { getResponsiveValue, useResponsive } from '../../../Controller/Styles/useResponsive';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useRoute } from '@react-navigation/native';
import {
  ScreenParamList,
  Screens,
} from '../../../Adapter/Navigation/screenTypes';
import Background from '../../Components/Background';
import CommonHeader from '../../Components/CommonHeader';
import { BlankSpace } from '../../Components/BlankSpace';
import { CustomText } from '../../Components/CustomText';
import { CustomImage } from '../../Components/CustomImage';
import { images } from '../../../Utils/ImagePath';
import ChatBackground from '../../Components/ChatBackground';
import firestore from '@react-native-firebase/firestore';
import { permission } from '../../../Utils/Permissions';
import { launchImageLibrary } from 'react-native-image-picker';
import { pick, saveDocuments } from '@react-native-documents/picker';
import { useAppSelector } from '../../../Adapter/Redux/Store/useAppSelector';
import { UserType } from '../../../Types/AuthTypes';
import { useMutation } from '@tanstack/react-query';
import { END_POINTS } from '../../../Utils/constants';
import { apiServices } from '../../../Adapter/Axios/axiosService';
import { colorLog } from '../../../Utils/colorLog';
import { errorTypes } from '../../../Types/types';
import { ErrorMethods } from '../../../Utils/ErrorHandler';
import { getOrCreateChatId, sendMessage as sendMessageHelper, markUnseenMessagesAsSeen, updateUserFcmToken, sendGroupMessage, deleteMessage, clearChatForUser, setUserActiveChatRoom, clearUserActiveChatRoom } from '../../../Utils/firebaseChatHelpers';
import Icon from '@react-native-vector-icons/material-design-icons';
import messaging from '@react-native-firebase/messaging';
import { ImageViewModal } from '../../Components/ImageViewModal';
import { useTranslate } from '../../../i18n/useTranslate';
import { lngKey } from '../../../i18n/lngKey';
import { useBehavior } from '../../../Hooks/useBehavior';
import { WWAnimatedView } from '../../Components/atoms';

type Props = NativeStackScreenProps<ScreenParamList, Screens.Chat>;

// FirestoreMessage type
interface FirestoreMessage {
  id?: string;
  senderId: string;
  text: string;
  timestamp: any;
  isSeen?: boolean;
  isDeleted?: boolean;
  senderName?: string;
  senderProfilePicture?: string;
  image?: string;
  doc?: string;
  type?: string;
  fileUrl?: string;
}

const AnimatedDeleteButton = ({ visible, onDelete }: { visible: boolean; onDelete: () => void }) => {
  const animValue = useRef(new RNAnimated.Value(0)).current;

  useEffect(() => {
    RNAnimated.timing(animValue, {
      toValue: visible ? 1 : 0,
      duration: 250,
      useNativeDriver: false,
    }).start();
  }, [visible]);

  const animatedWidth = animValue.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 42],
  });

  const animatedOpacity = animValue.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0, 0, 1],
  });

  return (
    <RNAnimated.View style={{ width: animatedWidth, opacity: animatedOpacity, overflow: 'hidden', justifyContent: 'center', alignItems: 'center' }}>
      <TouchableOpacity
        onPress={onDelete}
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          backgroundColor: '#FFEBEE',
          borderRadius: 20,
          padding: 6,
        }}
      >
        <Image source={images.delete} style={{ width: 20, height: 20, tintColor: '#D32F2F' }} resizeMode="contain" />
      </TouchableOpacity>
    </RNAnimated.View>
  );
};

const ChatScreen = ({ navigation }: Props): JSX.Element => {
  const { wp, hp } = useResponsive();
  const Colors = useColor();
  const route = useRoute<any>();
  const { translate } = useTranslate();
  const behaviour = useBehavior();
  const { chatId: navChatId, otherUserId, otherUser, groupDetails, isGroup } = route.params || {};




  const [messages, setMessages] = useState<FirestoreMessage[]>([]);
  const [input, setInput] = useState('');
  const flatListRef = useRef<FlatList>(null);
  const [showAttachmentOptions, setShowAttachmentOptions] = useState(false);
  const [selectedFile, setSelectedFile] = useState<any>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [activeChatId, setActiveChatIdState] = useState(navChatId);
  const [modalVisible, setModalVisible] = React.useState(false);
  const [imageUrl, setImageUrl] = React.useState('');
  const [expandedMessages, setExpandedMessages] = useState<Set<string>>(new Set());
  const [selectedMessageId, setSelectedMessageId] = useState<string | null>(null);
  const [clearedAt, setClearedAt] = useState<any>(null);
  const clearedAtRef = useRef<any>(null);

  // Keep ref in sync with state so the messages listener always has the latest value
  useEffect(() => {
    clearedAtRef.current = clearedAt;
  }, [clearedAt]);

  // Helper to filter messages based on clearedAt
  const filterMessagesByClearedAt = (msgs: FirestoreMessage[], cleared: any): FirestoreMessage[] => {
    if (!cleared) return msgs;
    const clearedAtMs = cleared.seconds ? cleared.seconds * 1000 + (cleared.nanoseconds || 0) / 1e6 : 0;
    return msgs.filter(msg => {
      if (!msg.timestamp || !msg.timestamp.seconds) return false;
      const msgMs = msg.timestamp.seconds * 1000 + (msg.timestamp.nanoseconds || 0) / 1e6;
      return msgMs > clearedAtMs;
    });
  };

  const toggleMessageExpand = (id: string) => {
    setExpandedMessages(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };


  const userDetails: UserType = useAppSelector(state => state.AuthSlice.USER);
  const token = useAppSelector(state => state.AuthSlice.TOKEN);
  const FCM_Token = useAppSelector(state => state.AuthSlice.FCM_TOKEN);

  const userId = userDetails?.id;

  // Track active chat room in Firestore so sender knows not to send notification
  useEffect(() => {
    if (activeChatId && userId) {
      setUserActiveChatRoom(userId, activeChatId);
    }
    return () => {
      if (userId) {
        clearUserActiveChatRoom(userId);
      }
    };
  }, [activeChatId, userId]);


  // Setup chatId if not present
  useEffect(() => {
    const setupChat = async () => {
      if ((!activeChatId || activeChatId === '') && userId && otherUserId) {
        const userInfo = {
          [userId]: {
            name: userDetails.full_name,
            avatarUrl: userDetails.profile_picture_url,
          },
          [otherUserId]: {
            name: otherUser.name,
            avatarUrl: otherUser.profilePhoto,
          },
        };
        const newChatId = await getOrCreateChatId(userId, otherUserId, userInfo, FCM_Token);
        setActiveChatIdState(newChatId);
      }
    };
    setupChat();
  }, [navChatId, userId, otherUserId]);

  // Listen to clearedAt from the user's chat ref
  useEffect(() => {
    if (!activeChatId || !userId) return;
    const unsubscribe = firestore()
      .collection('users')
      .doc(userId)
      .collection('chats')
      .doc(activeChatId)
      .onSnapshot(snapshot => {
        const data = snapshot.data();
        const newClearedAt = data?.clearedAt || null;
        setClearedAt(newClearedAt);
        clearedAtRef.current = newClearedAt;
        // Immediately re-filter messages when clearedAt changes (no listener restart needed)
        if (newClearedAt) {
          setMessages(prev => filterMessagesByClearedAt(prev, newClearedAt));
        }
      });
    return () => unsubscribe();
  }, [activeChatId, userId]);

  // Listen to messages — does NOT depend on clearedAt to avoid listener restart flash
  useEffect(() => {
    if (!activeChatId) return;
    const unsubscribe = firestore()
      .collection('chats')
      .doc(activeChatId)
      .collection('messages')
      .orderBy('timestamp', 'asc')
      .onSnapshot(snapshot => {
        const msgs: FirestoreMessage[] = snapshot.docs.map(doc => {
          const data = doc.data();

          return {
            id: doc.id,
            senderId: data.senderId || '',
            text: data.text || '',
            timestamp: data.timestamp || null,
            isSeen: data.isSeen,
            senderName: data.senderName,
            senderProfilePicture: data.senderProfilePicture,
            image: data.image,
            doc: data.doc,
            type: data.type,
            fileUrl: data.fileUrl,
            isDeleted: data.isDeleted ?? false,
          };
        });
        // Use ref to get the latest clearedAt without depending on it
        const currentClearedAt = clearedAtRef.current;
        setMessages(filterMessagesByClearedAt(msgs, currentClearedAt));
      });
    return () => unsubscribe();
  }, [activeChatId]);

  // Mark messages as seen
  useEffect(() => {
    if (activeChatId && userId && messages.length > 0) {
      markUnseenMessagesAsSeen(activeChatId, userId);
    }
  }, [activeChatId, userId, messages.length]);



  // Send message
  const handleSendMessage = async () => {
    if ((input.trim() === '' && !selectedFile) || isUploading || !activeChatId) return;
    setIsUploading(true);
    if (userId && FCM_Token) {
      await updateUserFcmToken(userId, FCM_Token);
    }
    let fileUrl = '';
    let type = 'text';
    // If a file is selected, upload it first
    if (selectedFile) {
      try {
        const formData = new FormData();
        formData.append('file', {
          uri: selectedFile.uri,
          name: selectedFile.fileName || selectedFile.name,
          type: selectedFile.type,
        });
        const response: any = await apiServices.postCall(
          END_POINTS.FILE_UPLOAD,
          formData,
          {},
          {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'multipart/form-data',
          }
        );
        fileUrl = response.data?.image_url || response.data?.file_url;
        type = selectedFile.type?.startsWith('image') ? 'image' : 'file';
      } catch (error) {
        ErrorMethods.errorHandler(error);
        setIsUploading(false);
        return;
      }
    }
    setInput('');
    setSelectedFile(null);
    await sendMessageHelper(
      activeChatId,
      userId,
      otherUserId,
      input,
      type,
      fileUrl
    );
    // setInput('');
    // setSelectedFile(null);
    setIsUploading(false);
  };


  const handleSendGroupMessage = async () => {
    if ((input.trim() === '' && !selectedFile) || isUploading || !activeChatId) return;
    setIsUploading(true);

    if (userId && FCM_Token) {
      await updateUserFcmToken(userId, FCM_Token);
    }

    let fileUrl = '';
    let type = 'text';

    // If a file is selected, upload it first
    if (selectedFile) {
      try {
        const formData = new FormData();
        formData.append('file', {
          uri: selectedFile.uri,
          name: selectedFile.fileName || selectedFile.name,
          type: selectedFile.type,
        });

        const response: any = await apiServices.postCall(
          END_POINTS.FILE_UPLOAD,
          formData,
          {},
          {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'multipart/form-data',
          }
        );

        fileUrl = response.data?.image_url || response.data?.file_url;
        type = selectedFile.type?.startsWith('image') ? 'image' : 'file';
      } catch (error) {
        ErrorMethods.errorHandler(error);
        setIsUploading(false);
        return;
      }
    }

    setInput('');
    setSelectedFile(null);
    // Send group message using the group message helper
    await sendGroupMessage(
      activeChatId,
      userId,
      groupDetails?.members, // Pass group members array
      input,
      type,
      fileUrl
    );


    setIsUploading(false);
  };


  // Placeholder handlers for selecting image and file
  const handleSelectImage = () => {
    setShowAttachmentOptions(false);
    onImageGalleryClick();
  };

  const handleSelectFile = () => {
    setShowAttachmentOptions(false);
    handleFilePick();
  };

  const onImageGalleryClick = useCallback(async () => {
    const isGalleryPermitted = await permission.getGalleryPermission();
    if (!isGalleryPermitted) return;
    setTimeout(() => {
      launchImageLibrary(
        {
          selectionLimit: 1,
          mediaType: 'photo',
          includeBase64: false,
          maxWidth: 2000,
          maxHeight: 2000,
          quality: 0.5,
        },
        res => {
          if (res.didCancel) {
            // User cancelled
          } else if (res.errorCode) {
            // Error
          } else {
            setSelectedFile(res?.assets?.[0]);
          }
        },
      );
    }, 200);
  }, []);

  const handleFilePick = async () => {
    try {
      const [file] = await pick({
        mode: 'import',
        type: [
          'com.adobe.pdf',
          'com.microsoft.word.doc',
          'org.openxmlformats.wordprocessingml.document',
          'application/msword',
          'application/pdf',
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
        ],
      });
      setSelectedFile(file);
    } catch (error: any) {
      setSelectedFile(null);
    }
  };

  const handleClearChat = () => {
    Alert.alert(
      'Clear Chat',
      'Are you sure you want to clear all messages? This will clear messages only for you.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: async () => {
            // Immediately clear messages from UI to prevent any flash
            setMessages([]);
            setSelectedMessageId(null);
            await clearChatForUser(activeChatId, userId);
          },
        },
      ]
    );
  };

  const renderHeader = () => {
    return (
      <WWAnimatedView type="zoomIn" duration={300} delay={100}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <View style={{ flex: 1 }}>
            <CommonHeader title={isGroup ? `${groupDetails?.name} . ${groupDetails?.members?.length} members` : otherUser?.name} isBack={true} isThreedot={false} />
          </View>
          {!isGroup && (
            <TouchableOpacity
              onPress={handleClearChat}
              style={{
                position: 'absolute',
                right: 16,
                top: 16,
                padding: 8,
              }}
            >
              <Image source={images.broom} style={{ width: 24, height: 24, tintColor: '#D32F2F' }} resizeMode="contain" />
            </TouchableOpacity>
          )}
        </View>
      </WWAnimatedView>
    );
  };


  const getProfilePicture = (userId: string, usersObject: any) => {
    if (!userId || !usersObject || !usersObject[userId]) {
      return null;
    }

    const userData = usersObject[userId];
    return userData.profilePicture || userData.avatarUrl || null;
  };


  const getSenderName = (senderId: string, usersObject: any) => {
    if (!senderId || !usersObject || !usersObject[senderId]) {
      return null;
    }

    const userData = usersObject[senderId];
    return userData.name || userData.full_name || userData.displayName || null;
  };


  /* Messages are displayed in an inverted FlatList (bottom to top).
     * To properly visualize "groups" of messages (where the top-most message of a group has the avatar),
     * we need to look at the chronological order.
     * In an inverted list:
     * - Index 0 is the NEWEST message (Bottom).
     * - Index N is the OLDEST message (Top).
     *
     * A message is the "First" (Top) of a group if the message BEFORE it (Chronologically Previous)
     * is from a different sender.
     * Chronologically Previous = Index + 1 in the inverted list.
     */
  const reversedMessages = React.useMemo(() => [...messages].reverse(), [messages]);


  console.log('reversedMessages', reversedMessages);

  const renderChat = () => {
    return (
      <FlatList
        ref={flatListRef}
        data={reversedMessages}
        inverted
        keyExtractor={(item) => item.id}
        onScrollBeginDrag={() => setSelectedMessageId(null)}
        renderItem={({ item, index }) => {
          // console.log('item', item);
          const isMe = item.senderId === userId;
          const showImage = !item.isDeleted && item.type === 'image' && item.fileUrl;
          const showDoc = !item.isDeleted && item.type === 'file' && item.fileUrl;
          let timeString = '';
          if (item.timestamp?.seconds) {
            const date = new Date(item.timestamp.seconds * 1000);
            let hours = date.getHours();
            const minutes = date.getMinutes();
            const ampm = hours >= 12 ? 'pm' : 'am';
            hours = hours % 12;
            hours = hours ? hours : 12;
            const strMinutes = minutes < 10 ? '0' + minutes : minutes;
            timeString = `${hours}:${strMinutes} ${ampm}`;
          }

          // Check if previous message (chronologically older, so index + 1 in inverted list)
          // was from data same sender.
          const prevMessage = reversedMessages[index + 1];
          const isFirstInSequence = !prevMessage || prevMessage.senderId !== item.senderId;

          // Check if next message (chronologically newer, so index - 1 in inverted list)
          // is from the same sender.
          const nextMessage = reversedMessages[index - 1];
          const isLastInSequence = !nextMessage || nextMessage.senderId !== item.senderId;

          const showMetadata = isLastInSequence || (item.id && expandedMessages.has(item.id));

          // Date divider logic
          const getMessageDate = (msg: FirestoreMessage) => {
            if (!msg?.timestamp?.seconds) return null;
            return new Date(msg.timestamp.seconds * 1000);
          };

          const formatDateLabel = (date: Date) => {
            const today = new Date();
            const yesterday = new Date();
            yesterday.setDate(today.getDate() - 1);

            const isSameDay = (d1: Date, d2: Date) =>
              d1.getFullYear() === d2.getFullYear() &&
              d1.getMonth() === d2.getMonth() &&
              d1.getDate() === d2.getDate();

            if (isSameDay(date, today)) return 'Today';
            if (isSameDay(date, yesterday)) return 'Yesterday';
            return date.toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            });
          };

          const currentDate = getMessageDate(item);
          const olderMessage = reversedMessages[index + 1];
          const olderDate = olderMessage ? getMessageDate(olderMessage) : null;

          // Show divider if this is the oldest message OR if the older message is from a different day
          const showDateDivider = currentDate && (
            !olderMessage ||
            !olderDate ||
            currentDate.toDateString() !== olderDate.toDateString()
          );

          return (
            // <WWAnimatedView key={`message-${item.id}`} type="zoomIn" duration={100} delay={index * 10}>
            <TouchableWithoutFeedback
              disabled={item.isDeleted}
              onPress={() => setSelectedMessageId(null)}>
              <View>
                {showDateDivider && currentDate && (
                  <View
                    style={{
                      alignItems: 'center',
                      marginVertical: 12,
                      paddingHorizontal: wp(10),
                    }}>
                    <View
                      style={{
                        backgroundColor: '#E8E8E8',
                        borderRadius: 8,
                        paddingHorizontal: 14,
                        paddingVertical: 5,
                      }}>
                      <Text
                        style={{
                          fontSize: 12,
                          color: '#6B6B6B',
                          fontFamily: FontsVariant.FigtreeSemiBold,
                        }}>
                        {formatDateLabel(currentDate)}
                      </Text>
                    </View>
                  </View>
                )}
                <View
                  style={{
                    width: wp(100),
                    alignItems: isMe ? 'flex-end' : 'flex-start',
                    paddingHorizontal: wp(5),
                    flexDirection: 'row',
                    justifyContent: isMe ? 'flex-end' : 'flex-start',
                    marginBottom: isLastInSequence ? 6 : 6, // Tight spacing for groups, normal for separate
                  }}>
                  {isMe ? (
                    <React.Fragment>
                      {/* Message Bubble Wrapper - adding delete icon here */}


                      {isFirstInSequence ? (
                        <CustomImage
                          source={
                            userDetails.profile_picture_url && userDetails.profile_picture_url !== ''
                              ? { uri: userDetails?.profile_picture_url }
                              : images.defultPlaceholder
                          }
                          resizeMode="cover"
                          height={getResponsiveValue(wp(11), wp(11), wp(7), wp(5))}
                          width={getResponsiveValue(wp(11), wp(11), wp(7), wp(5))}
                          style={{
                            borderRadius: wp(11) / 2,
                            backgroundColor: Colors.secondary_031,
                          }}
                        />
                      ) : (
                        <View style={{ width: getResponsiveValue(wp(11), wp(11), wp(7), wp(5)) }} />
                      )}
                    </React.Fragment>
                  ) : (
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                      {isFirstInSequence ? (
                        <CustomImage
                          source={
                            isGroup
                              ? (() => {
                                // For group chats, try to get profile from the users object using user ID
                                const profilePic = getProfilePicture(item?.senderId, groupDetails?.userDetails);
                                return profilePic && (profilePic.startsWith('http') || profilePic.startsWith('https'))
                                  ? { uri: profilePic }
                                  : images.user;
                              })()
                              : (otherUser?.profilePhoto && (otherUser.profilePhoto.startsWith('http') || otherUser.profilePhoto.startsWith('https'))
                                ? { uri: otherUser.profilePhoto }
                                : images.user)
                          }
                          resizeMode="cover"
                          height={getResponsiveValue(wp(11), wp(11), wp(7), wp(5))}
                          width={getResponsiveValue(wp(11), wp(11), wp(7), wp(5))}
                          style={{
                            padding: getResponsiveValue(hp(0), wp(1), hp(2), wp(1)),
                            borderRadius: wp(11) / 2,
                            backgroundColor: Colors.secondary_061
                          }}
                        />
                      ) : (
                        <View style={{ width: getResponsiveValue(wp(11), wp(11), wp(7), wp(5)) }} />
                      )}
                      {/* Show sender name for group chats */}
                      {isGroup && isFirstInSequence && (
                        <View style={{ marginLeft: wp(2), flex: 1 }}>
                          <CustomText
                            text={getSenderName(item?.senderId, groupDetails?.userDetails) || 'Unknown User'}
                            fontFamily={FontsVariant.FigtreeSemiBold}
                            fontSize={getResponsiveValue(textSize.small_2x, textSize.small_2x, textSize.small_2x, textSize.extraSmall_4x)}
                            color={Colors.secondary_006}
                            numberOfLines={1}
                          />
                        </View>
                      )}
                    </View>
                  )}
                </View>
                {/* Removed BlankSpace, controlled by marginBottom above */}
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() => {
                    if (isMe && !item.isDeleted && item.id) {
                      setSelectedMessageId(prev => prev === item.id ? null : item.id);
                    }
                  }}
                  style={{
                    width: wp(100),
                    alignSelf: 'center',
                    paddingHorizontal: wp(5),
                  }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: isMe ? 'flex-end' : 'flex-start' }}>
                    <View
                      style={{
                        maxWidth: wp(80),
                        elevation: 3,
                        paddingHorizontal: getResponsiveValue(wp(2), wp(2), wp(2), wp(2)),
                        paddingVertical: getResponsiveValue(wp(2), hp(1), wp(2), hp(1)), // Slightly reduced vert padding
                        borderBottomLeftRadius: getResponsiveValue(wp(3), wp(3), wp(3), wp(2.5)),
                        borderTopRightRadius: getResponsiveValue(wp(3), wp(3), wp(3), wp(2.5)),
                        borderTopLeftRadius: getResponsiveValue(wp(3), wp(3), wp(3), wp(2.5)),
                        backgroundColor: isMe ? Colors.default_001 : Colors.secondary_001,
                        // marginBottom handled by parent view
                        alignSelf: isMe ? 'flex-end' : 'flex-start',
                      }}>
                      {/* Message Text */}
                      <CustomText
                        text={item.isDeleted ? 'This message is deleted' : item.text}
                        fontFamily={FontsVariant.FigtreeRegular}
                        fontSize={getResponsiveValue(textSize.small_3x, textSize.small_3x, textSize.small_1x, textSize.extraSmall_4x)}
                        color={isMe ? Colors.secondary_001 : Colors.secondary_006}
                        style={item.isDeleted ? { fontStyle: 'italic', opacity: 0.7 } : {}}
                      />
                      {/* Image */}
                      {showImage && (
                        <TouchableOpacity
                          onPress={() => {
                            setModalVisible(true);
                            setImageUrl(item.fileUrl)

                          }}
                        >

                          <CustomImage
                            source={{ uri: item.fileUrl }}
                            width={120}
                            height={120}
                            style={{ borderRadius: 8, marginTop: 8 }}
                            resizeMode='cover'
                          />
                        </TouchableOpacity>
                      )}
                      {/* Document */}
                      {showDoc && (
                        <TouchableOpacity
                          onPress={() => Linking.openURL(item.fileUrl)}
                          style={{ flexDirection: 'row', alignItems: 'center', marginTop: 8 }}>
                          <Text style={{ fontSize: 24 }}>📄</Text>
                          <Text style={{ color: isMe ? '#FFFFFF' : Colors.default_001, marginLeft: 8 }}>
                            {item.fileUrl.split('/').pop()}
                          </Text>
                        </TouchableOpacity>
                      )}

                    </View>
                    {isMe && (
                      <AnimatedDeleteButton
                        visible={selectedMessageId === item.id}
                        onDelete={() => {
                          deleteMessage(activeChatId, item.id || '');
                          setSelectedMessageId(null);
                        }}
                      />
                    )}
                  </View>

                  {/* Metadata Footer (Time & Ticks) */}
                  {showMetadata && (
                    <View style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: isMe ? 'flex-end' : 'flex-start',
                      marginTop: 4,
                      opacity: 0.8,
                    }}>
                      <CustomText
                        text={timeString}
                        fontFamily={FontsVariant.FigtreeRegular}
                        fontSize={getResponsiveValue(textSize.small_1x, textSize.small_1x, textSize.small_1x, textSize.extraSmall_2x)} // Smaller text
                        color={isMe ? Colors.secondary_014 : Colors.secondary_009}
                        style={{ marginRight: 4 }}
                      />
                      {isMe && !item.isDeleted && (
                        <Image
                          source={images.doubleCheck}
                          style={{
                            width: getResponsiveValue(wp(3.5), wp(3.5), wp(3.5), wp(2.5)),
                            height: getResponsiveValue(wp(3.5), wp(3.5), wp(3.5), wp(2.5)),
                            resizeMode: 'contain',
                          }}
                          tintColor={item.isSeen ? Colors.secondary_009 : Colors.secondary_002} // On blue bg, white or light gray checks
                        />
                      )}
                    </View>
                  )}
                </TouchableOpacity>
              </View>
            </TouchableWithoutFeedback>
            // </WWAnimatedView>
          );
        }}
      />
    );
  };

  const renderChatTypingSection = () => {
    return (
      <WWAnimatedView type="zoomIn" duration={300} delay={100}>
        <View
          style={{
            backgroundColor: '#fff',
            // backgroundColor: 'yellow', // For testing
            width: wp(100),
            minHeight: hp(10), // Use minHeight instead of fixed height
            shadowColor: 'gray',
            shadowOffset: { width: 0, height: -3 },
            shadowOpacity: 0.5,
            paddingHorizontal: getResponsiveValue(undefined, wp(1), wp(3), wp(4)),
            shadowRadius: 4,
            elevation: 8,
            // paddingBottom: Platform.OS === 'ios' ? hp(2) : hp(3),
            position: 'relative', // Ensure proper positioning
            zIndex: 10, // Add z-index to ensure it stays on top
          }}>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center', // Changed from 'center' to 'flex-end'
              marginHorizontal: getResponsiveValue(wp(5), wp(5), wp(2), wp(2)),
              // marginBottom: hp(2),
              borderRadius: wp(10),
              paddingHorizontal: getResponsiveValue(wp(2), wp(2), wp(2), wp(1)),
              // paddingVertical: getResponsiveValue(undefined, hp(1), undefined, hp(1)),
              // backgroundColor: Colors.secondary_001,
              borderWidth: wp(0.3),
              minHeight: getResponsiveValue(wp(13), hp(13), wp(13), hp(13)), // Use minHeight for dynamic height
              marginTop: hp(1.5),
              borderColor: Colors.secondary_002,
              // backgroundColor: 'red'
            }}>

            {/* Plus Button */}
            <View style={{
              position: 'relative',
              // marginBottom: wp(1.5), // Add margin to align with text input
            }}>
              <TouchableOpacity
                style={{
                  height: getResponsiveValue(wp(10), wp(10), wp(8), wp(6)),
                  width: getResponsiveValue(wp(10), wp(10), wp(8), wp(6)),
                  borderRadius: wp(5),
                  backgroundColor: Colors.secondary_024,
                  justifyContent: 'center',
                  alignItems: 'center',
                  borderWidth: 1,
                  borderColor: Colors.secondary_002,
                }}
                onPress={() => setShowAttachmentOptions(!showAttachmentOptions)}
              >
                <CustomImage
                  source={images.add}
                  resizeMode="contain"
                  height={getResponsiveValue(wp(5), wp(5), wp(4), wp(3))}
                  width={getResponsiveValue(wp(5), wp(5), wp(4), wp(3))}
                />
              </TouchableOpacity>

              {showAttachmentOptions && (
                <View
                  style={{
                    position: 'absolute',
                    left: getResponsiveValue(-wp(5), -wp(5), -wp(5), -wp(0)),
                    bottom: wp(12) + 8,
                    width: wp(100),
                    height: hp(100),
                    zIndex: 1000, // Increased z-index
                    justifyContent: 'flex-end',
                    alignItems: 'flex-start',
                  }}
                >
                  <TouchableOpacity
                    style={{
                      position: 'absolute',
                      width: '100%',
                      height: '100%',
                    }}
                    activeOpacity={1}
                    onPress={() => setShowAttachmentOptions(false)}
                  />

                  {/* Floating Menu */}
                  <View
                    style={{
                      width: 160,
                      alignSelf: 'flex-start',
                    }}
                  >
                    <TouchableOpacity
                      onPress={handleSelectImage}
                      style={{
                        marginBottom: 12,
                        borderRadius: 12,
                        backgroundColor: '#fff',
                        elevation: 8,
                        shadowColor: '#000',
                        shadowOffset: { width: 0, height: 2 },
                        shadowOpacity: 0.2,
                        shadowRadius: 8,
                        paddingVertical: 12,
                        paddingHorizontal: 16,
                      }}
                    >
                      <Text style={{ color: '#333', fontWeight: '500', fontSize: getResponsiveValue(textSize.small_3x, textSize.small_3x, textSize.medium_1x, textSize.small_1x) }}>{translate(lngKey.SelectImage)}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={handleSelectFile}
                      style={{
                        borderRadius: 12,
                        backgroundColor: '#fff',
                        elevation: 8,
                        shadowColor: '#000',
                        shadowOffset: { width: 0, height: 2 },
                        shadowOpacity: 0.2,
                        shadowRadius: 8,
                        paddingVertical: 12,
                        paddingHorizontal: 16,
                      }}
                    >
                      <Text style={{ color: '#333', fontWeight: '500', fontSize: getResponsiveValue(textSize.small_3x, textSize.small_3x, textSize.medium_1x, textSize.small_1x) }}>{translate(lngKey.SelectFile)}</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}
            </View>

            {/* TextInput Area */}
            <View
              style={{
                flex: 1,
                backgroundColor: '#FFFFFF',
                // backgroundColor: 'red',
                borderRadius: wp(10),
                paddingHorizontal: getResponsiveValue(wp(3), wp(3), wp(3), wp(0)),
                // paddingVertical: getResponsiveValue(wp(2), wp(2), wp(2), wp(0.3)), // Reduced padding
                marginHorizontal: getResponsiveValue(wp(2), wp(2), wp(0), wp(2)),
                height: getResponsiveValue(hp(5), wp(5), hp(5), wp(5)), // Add maxHeight to prevent excessive growth
              }}>
              <TextInput
                placeholder={translate(lngKey.TypeYourMessage)}
                placeholderTextColor={'#ACACAC'}
                style={{
                  fontFamily: FontsVariant.FigtreeRegular,
                  fontSize: getResponsiveValue(textSize.small_3x, textSize.small_3x, textSize.medium_3x, textSize.medium_3x),
                  color: Colors.secondary_006,
                  // paddingVertical: wp(1),
                  paddingHorizontal: 0,
                  top: hp(0.5),
                  textAlignVertical: 'center', // For Android
                  // minHeight: wp(8), // Minimum height for text input
                  // maxHeight: wp(20), // Maximum height before scrolling
                }}
                multiline={true}
                value={input}
                onChangeText={setInput}
                onFocus={() => setSelectedMessageId(null)}
                scrollEnabled={true} // Allow scrolling when text exceeds maxHeight
              />
            </View>

            {/* Send Button */}
            <TouchableOpacity
              style={{
                height: getResponsiveValue(wp(10), wp(10), wp(8), wp(6)),
                width: getResponsiveValue(wp(10), wp(10), wp(8), wp(6)),
                borderRadius: wp(5),
                backgroundColor: Colors.default_001,
                justifyContent: 'center',
                alignItems: 'center',
                // marginBottom: wp(1.5), // Add margin to align with text input
              }}
              onPress={() => {
                isGroup ? handleSendGroupMessage() : handleSendMessage()
              }}
              disabled={isUploading}
            >
              {isUploading ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <CustomImage
                  source={images.share}
                  resizeMode="contain"
                  height={getResponsiveValue(wp(5), wp(5), wp(4), wp(3))}
                  width={getResponsiveValue(wp(5), wp(5), wp(4), wp(3))}
                />
              )}
            </TouchableOpacity>
          </View>
        </View >
      </WWAnimatedView>
    );
  };

  const renderSelectFile = () => {
    return (
      <View
        style={{
          width: '100%',
          minHeight: hp(10),
          backgroundColor: '#fff',
          marginBottom: hp(1),
          flexDirection: 'row',
          alignItems: 'center',
          paddingHorizontal: 16,
          borderRadius: 12,
          elevation: 4,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.1,
          shadowRadius: 4,
        }}
      >
        {/* Preview */}
        {selectedFile?.uri && selectedFile?.type && selectedFile.type.startsWith('image') ? (
          <CustomImage
            source={{ uri: selectedFile.uri }}
            width={60}
            height={60}
            style={{ borderRadius: 8, marginRight: 16 }}
            resizeMode="cover"
          />
        ) : (
          <View style={{ marginRight: 16 }}>
            <Text style={{ fontSize: 32 }}>📄</Text>
          </View>
        )}
        {/* File name or info */}
        <View style={{ flex: 1 }}>
          <Text numberOfLines={1} style={{ fontWeight: '500', color: '#333' }}>
            {selectedFile?.fileName || selectedFile?.name || 'Selected File'}
          </Text>
          {selectedFile?.type && !selectedFile.type.startsWith('image') && (
            <Text style={{ color: '#888', fontSize: 12 }}>{selectedFile.type}</Text>
          )}
        </View>
        {/* Cross button */}
        <TouchableOpacity onPress={() => setSelectedFile(null)}>
          <Text style={{ fontSize: 24, color: '#888', marginLeft: 12 }}>✕</Text>
        </TouchableOpacity>
      </View>
    )
  }

  return (
    <ChatBackground isFullWidthEnabled={true}>
      <ImageViewModal visible={modalVisible} imageUrl={imageUrl} onClose={() => {
        setModalVisible(false);
        setImageUrl('')
      }} />
      <StatusBar barStyle="dark-content" hidden={true} />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={behaviour}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
      >
        {renderHeader()}
        {renderChat()}
        {selectedFile && renderSelectFile()}
        {renderChatTypingSection()}
      </KeyboardAvoidingView>
    </ChatBackground>
  );
};

export default ChatScreen;
