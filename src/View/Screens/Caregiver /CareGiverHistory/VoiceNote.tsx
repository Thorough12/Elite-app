import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  TouchableOpacity,
  Platform,
  Alert,
  PermissionsAndroid,
  Animated,
  StyleSheet,
  Image,
  ActivityIndicator,
  NativeModules,
} from 'react-native';
import AudioRecord from 'react-native-audio-record';
import { getResponsiveValue, useResponsive } from '../../../../Controller/Styles/useResponsive';
import { useColor } from '../../../../Model/Color/useColor';
import { useSize } from '../../../../Utils/useSize';
import CommonHeader from '../../../Components/CommonHeader';
import { CustomImage } from '../../../Components/CustomImage';
import { images } from '../../../../Utils/ImagePath';
import { BlankSpace } from '../../../Components/BlankSpace';
import { CustomText } from '../../../Components/CustomText';
import { FontsVariant } from '../../../../Utils/fontsVariant';
import { textSize } from '../../../../Utils/textSize';
import Svg, { Circle } from 'react-native-svg';
import { END_POINTS } from '../../../../Utils/constants';
import { apiServices } from '../../../../Adapter/Axios/axiosService';
import { useAppSelector } from '../../../../Adapter/Redux/Store/useAppSelector';
import { useNavigation } from '@react-navigation/native';
import { errorTypes, NavigationProp } from '../../../../Types/types';
import { useAppDispatch } from '../../../../Adapter/Redux/Store/useAppDispatch';
import { ToastMessage } from '../../../../Adapter/Alert/ToastMessage';
import { addNoteInAppointmentDetails } from '../../../../Model/Appointment/appointmentSlice';
import { ErrorMethods } from '../../../../Utils/ErrorHandler';
import { useMutation } from '@tanstack/react-query';
import { useTranslate } from '../../../../i18n/useTranslate';
import { lngKey } from '../../../../i18n/lngKey';
import AudioSession from 'react-native-audio-session';

const VoiceNote = () => {
  const { wp, hp } = useResponsive();
  const Colors = useColor();
  const { translate } = useTranslate();
  const { getSize } = useSize();
  const dispatch = useAppDispatch();
  const navigation = useNavigation<NavigationProp>();

  const accessToken = useAppSelector((state) => state.AuthSlice.TOKEN);
  const appointmentDetails = useAppSelector((state) => state.AppointmentSlice.APPOINTMENT_DETAILS);

  const { care_plan, schedule } = appointmentDetails

  // States
  const [recordingUri, setRecordingUri] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [totalRecordingTime, setTotalRecordingTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [svgProgress, setSvgProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);

  // Recording timer ref
  const recordingTimer = useRef(null);
  const startTime = useRef(0);

  console.log('state.......', recordingUri, isRecording, totalRecordingTime, duration, svgProgress, isUploading)

  // Animation refs
  const progressAnim = useRef(new Animated.Value(0)).current;
  const rippleAnim = useRef(new Animated.Value(0)).current;
  const svgProgressAnim = useRef(new Animated.Value(0)).current;

  const styles = StyleSheet.create({});

  // Function to reset audio session for playback
  const resetAudioSessionForPlayback = () => {
    if (Platform.OS === 'ios') {
      console.log('Resetting audio session for playback...');

      // Method 1: Using NativeModules (if available)
      // const { AudioSession } = NativeModules;
      if (AudioSession && AudioSession.setCategory) {
        AudioSession.setCategory('Playback')
          .then(() => AudioSession.setActive(true))
          .catch(error => console.log('Error:', error));
      } else {
        // Method 2: Alternative approach
        console.log('AudioSession NativeModule not available, using alternative method');

        // Clear any existing audio record instance
        try {
          AudioRecord.stop();
        } catch (e) {
          // Ignore error, just ensuring cleanup
        }

        // Re-initialize with fresh settings after delay
        setTimeout(() => {
          try {
            const playbackOptions = {
              sampleRate: 44100,
              channels: 2,
              bitsPerSample: 16,
              audioSource: 6,
              wavFile: 'temp_playback.wav',
            };
            AudioRecord.init(playbackOptions);

            // Immediately stop to reset session
            setTimeout(() => {
              try {
                AudioRecord.stop();
                console.log('Audio session reset completed');
              } catch (e) {
                console.log('Cleanup after reset:', e);
              }
            }, 100);
          } catch (error) {
            console.log('Error in alternative audio session reset:', error);
          }
        }, 100);
      }
    }
  };

  // Initialize AudioRecord with proper options
  const initializeAudioRecord = () => {
    const options = {
      sampleRate: 16000,
      channels: 1,
      bitsPerSample: 16,
      audioSource: 6,
      wavFile: 'recording.wav',
    };

    try {
      AudioRecord.init(options);
      console.log('AudioRecord initialized successfully');
    } catch (error) {
      console.log('AudioRecord initialization error:', error);
    }
  };

  // Cleanup on unmount
  useEffect(() => {
    console.log('call the use effect...........')
    return () => {
      try {
        AudioRecord.stop();
      } catch (error) {
        console.log('Error stopping AudioRecord on unmount:', error);
      }
      if (recordingTimer.current) {
        clearInterval(recordingTimer.current);
      }

      // Reset audio session on unmount
      resetAudioSessionForPlayback();
    };
  }, []);

  // Auto-stop recording after 1 minute
  useEffect(() => {
    let timer;
    if (isRecording) {
      timer = setTimeout(() => {
        onStopRecord();
        // Reset audio session before auto-save
        setTimeout(() => {
          resetAudioSessionForPlayback();
          setTimeout(() => {
            handleSave();
          }, 300);
        }, 500);
      }, (1 * 60 * 1000) - totalRecordingTime);
    }
    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [isRecording, totalRecordingTime]);

  // Timer for recording duration
  const startRecordingTimer = () => {
    startTime.current = Date.now() - totalRecordingTime;
    recordingTimer.current = setInterval(() => {
      const currentTime = Date.now() - startTime.current;
      setRecordingTime(currentTime);
    }, 100);
  };

  const stopRecordingTimer = () => {
    if (recordingTimer.current) {
      clearInterval(recordingTimer.current);
      recordingTimer.current = null;
    }
  };

  const renderHeader = () => {
    return <CommonHeader title={'Voice Note'} isBack={true} />;
  };

  const stopRecordingAnimations = () => {
    setIsRecording(false);
    progressAnim.setValue(0);
    svgProgressAnim.stopAnimation();
    rippleAnim.stopAnimation();
    rippleAnim.setValue(0);
  };

  const startRecordingAnimations = () => {
    setIsRecording(true);

    // Calculate remaining duration and current progress
    const maxTime = 1 * 60 * 1000; // 1 minute
    const currentTotalTime = totalRecordingTime;
    const remainingDuration = maxTime - currentTotalTime;
    const startValue = currentTotalTime / maxTime;

    // Set initial values
    progressAnim.setValue(startValue);
    svgProgressAnim.setValue(startValue);

    // Start progress animation from current position
    Animated.timing(progressAnim, {
      toValue: 1,
      duration: remainingDuration,
      useNativeDriver: false,
    }).start();

    // Start SVG progress animation
    Animated.timing(svgProgressAnim, {
      toValue: 1,
      duration: remainingDuration,
      useNativeDriver: false,
    }).start();

    // Start ripple loop
    Animated.loop(
      Animated.sequence([
        Animated.timing(rippleAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(rippleAnim, {
          toValue: 0,
          duration: 800,
          useNativeDriver: true,
        }),
      ])
    ).start();
  };

  // Recording functions
  const onStartRecord = async () => {
    try {
      if (Platform.OS === 'android') {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
          {
            title: 'Microphone Permission',
            message: 'App needs access to your microphone',
            buttonNeutral: 'Ask Me Later',
            buttonNegative: 'Cancel',
            buttonPositive: 'OK',
          }
        );
        if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
          Alert.alert('Permission Denied', 'Microphone permission is required');
          return;
        }
      }

      // Initialize AudioRecord after permission is granted
      initializeAudioRecord();

      // Small delay to ensure initialization is complete
      setTimeout(() => {
        try {
          AudioRecord.start();
          startRecordingTimer();
          startRecordingAnimations();
        } catch (error) {
          console.log('Error starting recording after init:', error);
          Alert.alert('Error', 'Failed to start recording');
        }
      }, 100);

    } catch (e) {
      console.log('Error starting recording:', e);
      Alert.alert('Error', 'Failed to start recording');
    }
  };

  const onStopRecord = async () => {
    try {
      const audioFile = await AudioRecord.stop();
      stopRecordingTimer();
      setRecordingUri(audioFile);
      setTotalRecordingTime(recordingTime);
      stopRecordingAnimations();

      // Reset audio session after recording stops
      setTimeout(() => {
        resetAudioSessionForPlayback();
      }, 500);
    } catch (e) {
      console.log('Error stopping recording:', e);
      Alert.alert('Error', 'Failed to stop recording');
    }
  };

  // API call function
  const uploadRecording = async (audioUri: string) => {
    console.log('audioUri', audioUri)
    try {
      const formData = new FormData();

      const audioType = 'audio/wav';
      const fileName = 'recording.wav';

      formData.append(`file`, {
        uri: Platform.OS === 'android' ? `file://${audioUri}` : audioUri,
        name: fileName,
        type: audioType,
      });

      const response = await apiServices.postCall(
        END_POINTS.UPLOAD_VOICE_URL,
        formData,
        {},
        {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${accessToken}`,
        }
      );

      console.log('response.....', response)

      const { sucess, data, message } = response
      if (response?.sucess) {
        // resetAudioSessionForPlayback();
        mutate({
          body: {
            title: generateVoiceNoteFunctionName(),
            voice_note_url: data?.audio_url,
            schedule_id: schedule?.id
          }
        })
      }
    } catch (error) {
      console.log('Upload error:', error);
      handleReset();
      Alert.alert('Error', 'Failed to upload recording');
      throw error;
    }
  };

  function generateVoiceNoteFunctionName() {
    const timestamp = Date.now();
    return `Voice_note${timestamp}`;
  }

  const { mutate, isPending } = useMutation({
    mutationKey: [END_POINTS.SAVE_NOTE],
    mutationFn: async ({
      body
    }: {
      body: {
        title: string;
        voice_note_url?: string;
        voice_note_text?: string;
        schedule_id: string;
      }
    }): Promise<any> => {
      return await apiServices.postCall(END_POINTS.SAVE_NOTE, body, {}, {
        Authorization: `Bearer ${accessToken}`,
      });
    },
    onSuccess: (data) => {
      resetAudioSessionForPlayback();
      ToastMessage.TOAST_LONG_BOTTOM(data?.message);
      dispatch(addNoteInAppointmentDetails(data?.data))
      navigation.goBack();
    },
    onError: (error) => {
      ErrorMethods.errorHandler(error);
    },
  });

  const handleSave = async () => {
    if (isUploading) return; // Prevent multiple save attempts

    let uriToUpload = recordingUri;
    console.log('uriToUpload........', uriToUpload)

    // If currently recording, stop it first to get the URI
    if (isRecording) {
      try {
        const result = await AudioRecord.stop();
        stopRecordingTimer();
        setRecordingUri(result);
        setTotalRecordingTime(recordingTime);
        stopRecordingAnimations();
        uriToUpload = result;

        // Reset audio session after stopping recording for save

      } catch (e) {
        console.log('Error stopping recording for save:', e);
        Alert.alert('Error', 'Failed to save recording');
        return;
      }
    }

    if (uriToUpload) {
      setIsUploading(true);
      try {
        console.log('file url uriToUpload ........', uriToUpload)
        await uploadRecording(uriToUpload);
        // Reset everything after successful upload
        handleReset();
      } catch (error) {
        // Error already handled in uploadRecording
      } finally {
        setIsUploading(false);
      }
    } else {
      Alert.alert('No Recording', 'Please record a voice note first.');
    }
  };

  const handleReset = () => {
    console.log('handel reset................')
    if (isRecording) {
      AudioRecord.stop();
      stopRecordingTimer();
    }

    // Reset all states
    setRecordingUri('');
    setDuration(0);
    setRecordingTime(0);
    setTotalRecordingTime(0);
    setSvgProgress(0);
    setIsUploading(false);
    stopRecordingAnimations();

    // Reset all animations
    progressAnim.setValue(0);
    svgProgressAnim.setValue(0);

    // Reset audio session when resetting
    setTimeout(() => {
      resetAudioSessionForPlayback();
    }, 200);
  };

  // Fixed handleMicPress function
  const handleMicPress = async () => {
    // Don't allow mic actions while uploading
    if (isUploading) return;
    if (isRecording) return;

    onStartRecord();
  };

  // Generic Animated SVG Progress Circle Component
  const AnimatedProgressCircle = ({
    progress,
    size,
    strokeWidth = 5,
    backgroundColor = "#E0E0E0",
    progressColor,
    children
  }) => {
    const sizeValue = size;
    const radius = (size - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference - (circumference * progress);
    const center = size / 2;

    return (
      <View style={{ width: sizeValue, height: sizeValue, justifyContent: 'center', alignItems: 'center', }}>
        <Svg width={sizeValue} height={sizeValue} style={{ position: 'absolute' }}>
          {/* Background circle */}
          <Circle
            cx={center}
            cy={center}
            r={radius}
            stroke={backgroundColor}
            strokeWidth={strokeWidth}
            fill="transparent"
          />
          {/* Progress circle */}
          <Circle
            cx={center}
            cy={center}
            r={radius}
            stroke={progressColor}
            strokeWidth={strokeWidth}
            fill="transparent"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            transform={`rotate(-90 ${center} ${center})`}
          />
        </Svg>
        {/* Children (like mic button) */}
        {children}
      </View>
    );
  };

  const renderVoiceSection = () => {
    // Update SVG progress when animation value changes
    useEffect(() => {
      const listener = svgProgressAnim.addListener(({ value }) => {
        setSvgProgress(value);
      });

      return () => {
        svgProgressAnim.removeListener(listener);
      };
    }, []);

    return (
      <View style={{ alignSelf: 'center', justifyContent: 'center', flex: 0.6 }}>
        <View style={{ alignItems: 'center', justifyContent: 'center' }}>
          {/* Generic Animated Progress Circle */}
          <AnimatedProgressCircle
            progress={svgProgress}
            size={getResponsiveValue(wp(40), hp(40), wp(40), wp(18))}
            strokeWidth={getResponsiveValue(5, 3, 3, 2)}
            backgroundColor="#E0E0E0"
            progressColor={Colors.default_001}
          >
            {/* Mic Button */}
            <TouchableOpacity
              disabled={isUploading || isRecording}
              onPress={() => handleMicPress()}
              style={{
                width: getResponsiveValue(wp(30), hp(28), wp(30), wp(14)),
                height: getResponsiveValue(wp(30), hp(28), wp(30), wp(14)),
                borderRadius: wp(15),
                backgroundColor: Colors.default_001,
                justifyContent: 'center',
                alignItems: 'center',
                opacity: (isUploading || isRecording) ? 0.7 : 1,
              }}
            >
              <CustomImage
                source={images.microphone}
                height={getResponsiveValue(wp(10), wp(5), wp(10), wp(5))}
                width={getResponsiveValue(wp(10), wp(5), wp(10), wp(5))}
                resizeMode="contain"

              />
            </TouchableOpacity>
          </AnimatedProgressCircle>

          {/* Multiple ripple effects during recording */}
          {isRecording && (
            <>
              <Animated.View
                style={{
                  position: 'absolute',
                  width: getResponsiveValue(wp(45), hp(45), wp(45), wp(20)),
                  height: getResponsiveValue(wp(45), hp(45), wp(45), wp(20)),
                  borderRadius: wp(22.5),
                  backgroundColor: Colors.default_001 + '20',
                  transform: [
                    {
                      scale: rippleAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [1, 1.8],
                      }),
                    },
                  ],
                  opacity: rippleAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.8, 0],
                  }),
                }}
              />
              <Animated.View
                style={{
                  position: 'absolute',
                  width: getResponsiveValue(wp(50), hp(50), wp(50), wp(25)),
                  height: getResponsiveValue(wp(50), hp(50), wp(50), wp(25)),
                  borderRadius: wp(25),
                  backgroundColor: Colors.default_001 + '15',
                  transform: [
                    {
                      scale: rippleAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [1, 2.2],
                      }),
                    },
                  ],
                  opacity: rippleAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.6, 0],
                  }),
                }}
              />
              <Animated.View
                style={{
                  position: 'absolute',
                  width: getResponsiveValue(wp(55), hp(55), wp(55), wp(30)),
                  height: getResponsiveValue(wp(55), hp(55), wp(55), wp(30)),
                  borderRadius: wp(27.5),
                  backgroundColor: Colors.default_001 + '10',
                  transform: [
                    {
                      scale: rippleAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [1, 2.5],
                      }),
                    },
                  ],
                  opacity: rippleAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.4, 0],
                  }),
                }}
              />
            </>
          )}
        </View>
      </View >
    );
  };

  const renderBottomControls = () => {
    // Show loader instead of controls when uploading
    if (isUploading) {
      return (
        <View
          style={{
            position: 'absolute',
            bottom: hp(4),
            // bottom: getResponsiveValue(hp(4), hp(6), hp(4), hp(2)),
            width: '100%',
            alignItems: 'center',
            justifyContent: 'center',
            paddingHorizontal: wp(10),
          }}
        >
          <View style={{ alignItems: 'center' }}>
            <ActivityIndicator size="large" color={Colors.default_001} />
            <BlankSpace height={hp(1)} />
            <CustomText
              text="Uploading..."
              fontFamily={FontsVariant.FigtreeRegular}
              fontSize={textSize.small_4x}
              color={Colors.secondary_006}
            />
          </View>
        </View>
      );
    }

    const canSave = recordingUri || isRecording;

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
        }}
      >
        {/* Reset Button */}
        <View style={{ alignItems: 'center' }}>
          <TouchableOpacity
            onPress={handleReset}
            style={{
              width: getResponsiveValue(wp(15), wp(10), wp(15), wp(7)),
              height: getResponsiveValue(wp(15), wp(10), wp(15), wp(7)),
              borderRadius: wp(50),
              backgroundColor: '#F1E9FF',
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            <CustomImage
              source={images.cross}
              height={getResponsiveValue(wp(5), wp(3.5), wp(5), wp(2.5))}
              width={getResponsiveValue(wp(5), wp(3.5), wp(5), wp(2.5))}
              resizeMode="contain"
            />
          </TouchableOpacity>
          <BlankSpace height={hp(1)} />
          <CustomText
            text="Reset"
            fontFamily={FontsVariant.FigtreeRegular}
            fontSize={textSize.small_1xl}
            color={Colors.secondary_006}
          />
        </View>

        {/* Save Button */}
        <View style={{ alignItems: 'center' }}>
          <TouchableOpacity
            onPress={handleSave}
            disabled={!canSave}
            style={{
              width: getResponsiveValue(wp(15), wp(9), wp(15), wp(7)),
              height: getResponsiveValue(wp(15), wp(9), wp(15), wp(7)),
              borderRadius: wp(50),
              backgroundColor: canSave ? '#F1E9FF' : '#F0F0F0',
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            <CustomImage
              source={images.tick}
              height={getResponsiveValue(wp(8), wp(5), wp(8), wp(3.5))}
              width={getResponsiveValue(wp(8), wp(5), wp(8), wp(3.5))}
              resizeMode="contain"
            />
          </TouchableOpacity>
          <BlankSpace height={hp(1)} />
          <CustomText
            text={translate(lngKey.Save)}
            fontFamily={FontsVariant.FigtreeRegular}
            fontSize={getResponsiveValue(textSize.small_1xl, textSize.small_2x, textSize.small_1xl, textSize.small_1x)}
            color={canSave ? Colors.secondary_006 : '#B0B0B0'}
          />
        </View>
      </View>
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: 'white' }}>
      {Platform.OS == 'ios' && <BlankSpace height={hp(3)} />}
      {renderHeader()}
      <BlankSpace height={hp(3)} />
      {renderVoiceSection()}
      {renderBottomControls()}
    </View>
  );
};

export default VoiceNote;
