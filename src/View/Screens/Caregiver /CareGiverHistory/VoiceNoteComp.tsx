import { Alert, EmitterSubscription, FlatList, Image, StyleSheet, TouchableOpacity, View } from 'react-native';
import React, { useEffect, useState } from 'react';
import { useResponsive } from '../../../../Controller/Styles/useResponsive';
import { useColor } from '../../../../Model/Color/useColor';
import { SizeType, useSize } from '../../../../Utils/useSize';
import LinearGradient from 'react-native-linear-gradient';
import { CustomText } from '../../../Components/CustomText';
import { textSize } from '../../../../Utils/textSize';
import { FontsVariant } from '../../../../Utils/fontsVariant';
import { CustomImage } from '../../../Components/CustomImage';
import { images } from '../../../../Utils/ImagePath';
import { BlankSpace } from '../../../Components/BlankSpace';
import { Button, ButtonVariant } from '../../../Components/Button';
import { useNavigation } from '@react-navigation/native';
import { Screens } from '../../../../Adapter/Navigation/screenTypes';
import { useAppSelector } from '../../../../Adapter/Redux/Store/useAppSelector';
import { VoiceNote } from '../../../../Types/AppointmentSchedule';
import SoundPlayer from "react-native-sound-player";
import { useTranslate } from '../../../../i18n/useTranslate';
import { lngKey } from '../../../../i18n/lngKey';
import { useFocusEffect } from '@react-navigation/native';

const VoiceNoteComp = () => {
  const { wp, hp } = useResponsive();
  const navigation = useNavigation();
  const Colors = useColor();
  const { translate } = useTranslate();

  const appointmentDetails = useAppSelector((state) => state.AppointmentSlice.APPOINTMENT_DETAILS);
  const { care_plan, schedule } = appointmentDetails;

  const [playingNoteId, setPlayingNoteId] = React.useState<string | null>(null);
  const [playbackState, setPlaybackState] = React.useState<'playing' | 'paused' | 'stopped'>('stopped');
  const [isLoading, setIsLoading] = React.useState<boolean>(false);
  
  // Store subscriptions in state
  const [subscriptions, setSubscriptions] = useState<EmitterSubscription[]>([]);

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
    profileSection: {
      alignItems: 'center',
      justifyContent: 'center',
    },
    locationRow: {
      flexDirection: 'row',
      alignItems: 'center',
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

  // Complete cleanup function
  const completeCleanup = async () => {
    console.log('Starting complete SoundPlayer cleanup...');
    
    try {
      await SoundPlayer.stop();
      console.log('SoundPlayer stopped successfully');
    } catch (error) {
      console.log('Error stopping SoundPlayer:', error);
    }

    cleanupEventListeners();
    
    setPlayingNoteId(null);
    setPlaybackState('stopped');
    setIsLoading(false);
    
    console.log('Complete cleanup finished');
  };

  // Clean up event listeners
  const cleanupEventListeners = () => {
    console.log('Cleaning up event listeners, count:', subscriptions.length);
    subscriptions.forEach(sub => {
      try {
        sub.remove();
      } catch (error) {
        console.log('Error removing subscription:', error);
      }
    });
    setSubscriptions([]);
  };

  // Setup event listeners
  const setupEventListeners = () => {
    cleanupEventListeners();

    const newSubscriptions: EmitterSubscription[] = [];

    try {
      const finishedSub = SoundPlayer.addEventListener('FinishedPlaying', (data) => {
        console.log('FinishedPlaying event:', data);
        setPlayingNoteId(null);
        setPlaybackState('stopped');
        setIsLoading(false);
      });
      newSubscriptions.push(finishedSub);

      const loadingSub = SoundPlayer.addEventListener('FinishedLoadingURL', (data) => {
        console.log('FinishedLoadingURL event:', data);
        setIsLoading(false);
      });
      newSubscriptions.push(loadingSub);

      const loadingFileSub = SoundPlayer.addEventListener('FinishedLoadingFile', (data) => {
        console.log('FinishedLoadingFile event:', data);
        setIsLoading(false);
      });
      newSubscriptions.push(loadingFileSub);

      const setupErrorSub = SoundPlayer.addEventListener('OnSetupError', (data) => {
        console.log('OnSetupError event:', data);
        setPlayingNoteId(null);
        setPlaybackState('stopped');
        setIsLoading(false);
        Alert.alert('Audio Error', 'Unable to setup audio playback. Please try again.');
      });
      newSubscriptions.push(setupErrorSub);

      // const loadErrorSub = SoundPlayer.addEventListener('OnLoadError', (data) => {
      //   console.log('OnLoadError event:', data);
      //   setPlayingNoteId(null);
      //   setPlaybackState('stopped');
      //   setIsLoading(false);
      //   Alert.alert('Loading Error', 'Failed to load audio file.');
      // });
      // newSubscriptions.push(loadErrorSub);

      setSubscriptions(newSubscriptions);
      console.log('Event listeners setup complete, count:', newSubscriptions.length);
    } catch (error) {
      console.log('Error setting up event listeners:', error);
    }
  };

  // FIXED: Audio playback with proper session management
  const onStartPlayFromUrl = async (url: string, id: string) => {
    try {
      console.log('=== STARTING AUDIO PLAYBACK ===');
      console.log('URL:', url, 'ID:', id);
      console.log('Current state - Playing ID:', playingNoteId, 'State:', playbackState);

      if (!url || !url.trim()) {
        console.log('Invalid URL provided');
        Alert.alert('Error', 'Invalid audio file URL');
        return;
      }

      // Handle pause/resume for same audio
      if (playingNoteId === id && playbackState === 'playing') {
        console.log('Pausing current audio');
        await SoundPlayer.pause();
        setPlaybackState('paused');
        return;
      }

      if (playingNoteId === id && playbackState === 'paused') {
        console.log('Resuming paused audio');
        await SoundPlayer.resume();
        setPlaybackState('playing');
        return;
      }

      // Stop any currently playing audio and clean up completely
      if (playbackState === 'playing' || playbackState === 'paused') {
        console.log('Stopping current audio');
        try {
          await SoundPlayer.stop();
          // Wait longer for complete cleanup
          await new Promise(resolve => setTimeout(resolve, 500));
        } catch (stopError) {
          console.log('Error stopping previous audio:', stopError);
        }
      }

      // Set loading state
      setIsLoading(true);
      setPlayingNoteId(id);
      setPlaybackState('stopped');

      // Clean and setup fresh listeners
      setupEventListeners();

      // Wait for listeners to be properly set up
      await new Promise(resolve => setTimeout(resolve, 200));

      // Format URL properly
      let playUrl = url;
      if (!playUrl.startsWith('http://') && !playUrl.startsWith('https://') && !playUrl.startsWith('file://')) {
        if (playUrl.startsWith('/')) {
          playUrl = `file://${playUrl}`;
        } else {
          playUrl = url.startsWith('//') ? `https:${url}` : `https://${url}`;
        }
      }

      console.log('Loading URL:', playUrl);

      // CRITICAL: Complete audio session reset before loading new audio
      try {
        // Force stop any existing playback
        await SoundPlayer.stop();
        await new Promise(resolve => setTimeout(resolve, 300));
        
        // Load the new URL
        await SoundPlayer.loadUrl(playUrl);
        
        // Wait for loading to complete
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // Set volume and play
        await SoundPlayer.setVolume(1.0);
        await SoundPlayer.play();
        
        setPlaybackState('playing');
        setIsLoading(false);
        
        console.log('=== AUDIO PLAYBACK STARTED SUCCESSFULLY ===');
        
      } catch (playError) {
        console.log('Detailed play error:', playError);
        throw playError;
      }

    } catch (error) {
      console.log('=== AUDIO PLAYBACK FAILED ===');
      console.log('Error details:', error);
      
      setPlayingNoteId(null);
      setPlaybackState('stopped');
      setIsLoading(false);
      
      try {
        await SoundPlayer.stop();
      } catch (stopError) {
        console.log('Error stopping player after error:', stopError);
      }
      
      Alert.alert(
        'Playback Error', 
        'Unable to play this audio file. This may happen after recording. Please restart the app if the issue persists.',
        [
          { text: 'OK', style: 'default' }
        ]
      );
    }
  };

  // ENHANCED: Focus effect with proper cleanup timing
  useFocusEffect(
    React.useCallback(() => {
      console.log('=== VOICE NOTE COMP FOCUSED ===');
      
      // Wait a bit before setting up to ensure any previous cleanup is complete
      const setupTimer = setTimeout(() => {
        setupEventListeners();
      }, 300);
      
      return () => {
        console.log('=== VOICE NOTE COMP LOSING FOCUS ===');
        clearTimeout(setupTimer);
        completeCleanup();
      };
    }, [])
  );

  // Component mount/unmount
  useEffect(() => {
    console.log('VoiceNoteComp mounted');
    
    return () => {
      console.log('VoiceNoteComp unmounting - final cleanup');
      completeCleanup();
    };
  }, []);

  // Navigation listener for back button/navigation changes
  useEffect(() => {
    const unsubscribe = navigation.addListener('beforeRemove', (e) => {
      console.log('Navigation beforeRemove - stopping audio');
      completeCleanup();
    });

    return unsubscribe;
  }, [navigation]);

  // ENHANCED: Listen for appointment details changes (when new recording is added)
  useEffect(() => {
    console.log('Appointment details changed - refreshing audio setup');
    // When new voice notes are added, refresh the audio system
    const refreshTimer = setTimeout(() => {
      if (playbackState === 'stopped') {
        setupEventListeners();
      }
    }, 1000);

    return () => clearTimeout(refreshTimer);
  }, [schedule?.notes]);

  const renderSoundBox = () => {
    return (
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={() => {
          // Stop any playing audio before navigating
          console.log('Navigating to VoiceNote - stopping audio');
          completeCleanup();
          
          // Small delay to ensure cleanup is complete
          setTimeout(() => {
            navigation.navigate(Screens.VoiceNote);
          }, 200);
        }}
      >
        <LinearGradient
          colors={[Colors.secondary_037, Colors.secondary_038]}
          style={styles.cardContainer}>
          <LinearGradient
            colors={[Colors.secondary_039, Colors.default_001]}
            style={styles.gradientHeader}>
            <CustomText
              text={translate(lngKey.AddVoiceNote)}
              fontSize={textSize.small_5x}
              fontFamily={FontsVariant.FigtreeMedium}
              color={Colors.secondary_001}
            />
          </LinearGradient>

          <View
            style={{
              width: wp(22),
              height: wp(22),
              backgroundColor: Colors.secondary_038,
              borderRadius: wp(22) / 2,
              position: 'absolute',
              top: 65,
              alignSelf: 'center',
              justifyContent: 'center',
              alignItems: 'center',
            }}>

            <View style={{
              width: wp(15),
              height: wp(15),
              backgroundColor: Colors.default_001,
              borderRadius: wp(15) / 2,
              alignSelf: 'center',
              justifyContent: 'center',
              alignItems: 'center',
            }}>
              <CustomImage
                source={images.microphone}
                height={wp(6)}
                width={wp(6)}
                resizeMode="contain"
              />
            </View>
          </View>

          <CustomText
            text={translate(lngKey.TapHere)}
            fontFamily={FontsVariant.FigtreeRegular}
            fontSize={textSize.small_2xl}
            color={Colors.secondary_006}
            style={{ textAlign: 'center', marginTop: hp(6) }}
          />
          <BlankSpace height={hp(6)} />
        </LinearGradient>
      </TouchableOpacity>
    );
  };

  const getPlaybackIcon = (id: string) => {
    // if (isLoading && playingNoteId === id) {
    //   return images.loading || images.play;
    // }
    if (playingNoteId === id && playbackState === 'playing') {
      return images.playpause;
    }
    if (playingNoteId === id && playbackState === 'paused') {
      return images.play;
    }
    return images.play;
  };

  const renderSoundListing = () => {
    const voiceNotes = schedule?.notes?.filter((item: VoiceNote) =>
      item?.voice_note_url !== null && item?.voice_note_text == null
    ) || [];

    if (voiceNotes.length === 0) {
      return null;
    }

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
            text={translate(lngKey.VoiceNotelisting)}
            fontFamily={FontsVariant.FigtreeRegular}
            fontSize={textSize.small_4x}
            color={Colors.secondary_001}
            style={{ marginLeft: wp(4) }}
          />
        </View>
        <BlankSpace height={hp(1.5)} />
        <FlatList
          data={voiceNotes}
          keyExtractor={item => item.id.toString()}
          contentContainerStyle={{
            paddingHorizontal: wp(5),
            paddingBottom: hp(2),
          }}
          extraData={`${playingNoteId}-${playbackState}-${isLoading}`} // Force re-render on state changes
          renderItem={({ item }: { item: VoiceNote }) => (
            <View>
              <LinearGradient
                colors={['#F1E9FF', '#F7F2FF']}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  backgroundColor: Colors.default_001,
                  paddingVertical: hp(1),
                  paddingHorizontal: wp(4),
                  borderRadius: 15,
                  marginBottom: hp(1.5),
                  // height:hp(7)
                }}>
                <TouchableOpacity
                  onPress={() => {
                    if (item?.voice_note_url) {
                      console.log('Play button pressed for:', item.title, item.voice_note_url);
                      onStartPlayFromUrl(item.voice_note_url, item?.id);
                    } else {
                      Alert.alert('Error', 'No audio URL available for this recording');
                    }
                  }}
                  disabled={isLoading && playingNoteId === item.id}
                  style={{
                    width: wp(8),
                    height: wp(8),
                    borderRadius: wp(4),
                    backgroundColor: Colors.default_001,
                    justifyContent: 'center',
                    alignItems: 'center',
                    marginRight: wp(3),
                    opacity: (isLoading && playingNoteId === item.id) ? 0.6 : 1,
                  }}>
                  <Image
                    source={getPlaybackIcon(item.id)}
                    tintColor={'white'}
                    style={{ height: wp(4.5), width: wp(4.5), resizeMode: 'contain' }}
                  />
                </TouchableOpacity>
                <View style={{ flex: 1}}>
                  <CustomText
                    text={item.title}
                    fontSize={textSize.small_2xl}
                    fontFamily={FontsVariant.FigtreeSemiBold}
                    color={Colors.secondary_006}
                  />
                 
                  {isLoading && playingNoteId === item.id && (
                    <CustomText
                      text="Loading..."
                      fontSize={textSize.small_1xl}
                      fontFamily={FontsVariant.FigtreeRegular}
                      color={Colors.secondary_006}
                      style={{height:hp(1.5) }}
                    />
                  )}
                  {playingNoteId === item.id && playbackState === 'playing' && (
                    <CustomText
                      text="♪ Playing..."
                      fontSize={textSize.small_1xl}
                      fontFamily={FontsVariant.FigtreeRegular}
                      color={Colors.default_001}
                      style={{ height:hp(1.5) }}
                    />
                  )}
                </View>
              </LinearGradient>
            </View>
          )}
        />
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

export default VoiceNoteComp;