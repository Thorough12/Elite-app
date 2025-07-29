import {Animated, Platform, StyleSheet, TouchableOpacity, View} from 'react-native';
import React, { useRef, useState } from 'react';
import {useResponsive} from '../../../../Controller/Styles/useResponsive';
import {useColor} from '../../../../Model/Color/useColor';
import {useSize} from '../../../../Utils/useSize';
import CommonHeader from '../../../Components/CommonHeader';
import {CustomImage} from '../../../Components/CustomImage';
import {images} from '../../../../Utils/ImagePath';
import {BlankSpace} from '../../../Components/BlankSpace';
import {CustomText} from '../../../Components/CustomText';
import {FontsVariant} from '../../../../Utils/fontsVariant';
import {textSize} from '../../../../Utils/textSize';

const VoiceNote = () => {
  const {wp, hp} = useResponsive();
  const Colors = useColor();
  const {getSize} = useSize();

  const styles = StyleSheet.create({});
  const progressAnim = useRef(new Animated.Value(0)).current;
  const rippleAnim = useRef(new Animated.Value(0)).current;
  const [isRecording, setIsRecording] = useState(false);

  
  const renderHeader = () => {
    return <CommonHeader title={'Voice Note'} isBack={true} />;
  };

  const stopRecordingAnimations = () => {
    setIsRecording(false);
    progressAnim.setValue(0);
    rippleAnim.stopAnimation();
    rippleAnim.setValue(0);
  };
  const startRecordingAnimations = () => {
    setIsRecording(true);
  
    // Start 2-minute progress animation
    Animated.timing(progressAnim, {
      toValue: 1,
      duration: 2 * 60 * 1000,
      useNativeDriver: false,
    }).start();
  
    // Start ripple loop
    Animated.loop(
      Animated.sequence([
        Animated.timing(rippleAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(rippleAnim, {
          toValue: 0,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  };
  
  const renderCircularProgress = () => {
    const rotate = progressAnim.interpolate({
      inputRange: [0, 1],
      outputRange: ['0deg', '360deg'],
    });
  
    const opacity = progressAnim.interpolate({
      inputRange: [0, 0.01],
      outputRange: [0, 1],
      extrapolate: 'clamp',
    });
  
    return (
      <View style={{ width: wp(40), height: wp(40), justifyContent: 'center', alignItems: 'center' }}>
        {/* Background circle (gray) */}
        <View
          style={{
            position: 'absolute',
            width: wp(40),
            height: wp(40),
            borderRadius: wp(20),
            borderWidth: 5,
            borderColor: '#E0E0E0',
          }}
        />
  
        {/* Rotating progress ring */}
        <Animated.View
          style={{
            position: 'absolute',
            width: wp(40),
            height: wp(40),
            borderRadius: wp(20),
            borderWidth: 5,
            borderTopColor: Colors.default_001,
            borderRightColor: 'transparent',
            borderBottomColor: 'transparent',
            borderLeftColor: 'transparent',
            transform: [{ rotate }],
            opacity, // 👈 fade in after animation starts
          }}
        />
      </View>
    );
  };
  
  

  const renderVoiceSection = () => {
    const rightRotation = progressAnim.interpolate({
      inputRange: [0, 0.5],
      outputRange: ['0deg', '180deg'],
      extrapolate: 'clamp',
    });
  
    const leftRotation = progressAnim.interpolate({
      inputRange: [0.5, 1],
      outputRange: ['0deg', '180deg'],
      extrapolate: 'clamp',
    });
  
    return (
      <View style={{ alignSelf: 'center', justifyContent: 'center', flex: 0.6 }}>
        <View style={{ alignItems: 'center', justifyContent: 'center' }}>
          {/* Background circle */}
          <View
            style={{
              width: wp(40),
              height: wp(40),
              borderRadius: wp(20),
              borderWidth: 5,
              borderColor: '#E0E0E0',
              position: 'absolute',
            }}
          />
  
          {/* Right Half Progress */}
          <View
            style={{
              width: wp(40),
              height: wp(40),
              borderRadius: wp(20),
              position: 'absolute',
              overflow: 'hidden',
            }}
          >
            <Animated.View
              style={{
                width: wp(40),
                height: wp(40),
                borderRadius: wp(20),
                borderRightWidth: 5,
                borderTopWidth: 5,
                borderColor: Colors.default_001,
                position: 'absolute',
                transform: [{ rotate: rightRotation }],
              }}
            />
          </View>
  
          {/* Left Half Progress */}
          <View
            style={{
              width: wp(40),
              height: wp(40),
              borderRadius: wp(20),
              position: 'absolute',
              overflow: 'hidden',
              transform: [{ rotate: '180deg' }],
            }}
          >
            <Animated.View
              style={{
                width: wp(40),
                height: wp(40),
                borderRadius: wp(20),
                borderRightWidth: 5,
                borderTopWidth: 5,
                borderColor: Colors.default_001,
                position: 'absolute',
                transform: [{ rotate: leftRotation }],
              }}
            />
          </View>
  
          {/* Ripple */}
          {isRecording && (
            <Animated.View
              style={{
                position: 'absolute',
                width: wp(34),
                height: wp(34),
                borderRadius: wp(17),
                backgroundColor: '#6C63FF33',
                transform: [
                  {
                    scale: rippleAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [1, 1.6],
                    }),
                  },
                ],
                opacity: rippleAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.6, 0],
                }),
              }}
            />
          )}
  
          {/* Mic Button */}
          <TouchableOpacity
            onPress={startRecordingAnimations}
            style={{
              width: wp(30),
              height: wp(30),
              borderRadius: wp(15),
              backgroundColor: Colors.default_001,
              justifyContent: 'center',
              alignItems: 'center',
              position: 'absolute',
            }}
          >
            <CustomImage
              source={images.microphone}
              height={wp(10)}
              width={wp(10)}
              resizeMode="contain"
            />
          </TouchableOpacity>
        </View>
      </View>
    );
  };
  
  

  const renderBottomControls = () => {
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
        }}>
        <View style={{alignItems: 'center'}}>
          <TouchableOpacity
            style={{
              width: wp(15),
              height: wp(15),
              borderRadius: wp(50),
              backgroundColor: '#F1E9FF',
              justifyContent: 'center',
              alignItems: 'center',
            }}>
            <CustomImage
              source={images.cross}
              height={wp(5)}
              width={wp(5)}
              resizeMode="contain"
            />
          </TouchableOpacity>
          <BlankSpace height={hp(1)} />
          <CustomText
            text="Stop"
            fontFamily={FontsVariant.FigtreeRegular}
            fontSize={textSize.small_1xl}
            color={Colors.secondary_006}
          />
        </View>

        <View style={{alignItems: 'center'}}>
          <TouchableOpacity
            style={{
              width: wp(14),
              height: wp(14),
              borderRadius: wp(7),
              backgroundColor: Colors.default_001,
              justifyContent: 'center',
              alignItems: 'center',
            }}>
            <CustomImage
              source={images.playpause}
              height={wp(5)}
              width={wp(5)}
              resizeMode="contain"
            />
          </TouchableOpacity>
          <BlankSpace height={hp(1)} />
          <CustomText
            text="Pause"
            fontFamily={FontsVariant.FigtreeRegular}
            fontSize={textSize.small_1xl}
            color={Colors.secondary_006}
          />
        </View>

        <View style={{alignItems: 'center'}}>
          <TouchableOpacity
            style={{
              width: wp(15),
              height: wp(15),
              borderRadius: wp(50),
              backgroundColor: '#F1E9FF',
              justifyContent: 'center',
              alignItems: 'center',
            }}>
            <CustomImage
              source={images.tick}
              height={wp(8)}
              width={wp(8)}
              resizeMode="contain"
            />
          </TouchableOpacity>
          <BlankSpace height={hp(1)} />
          <CustomText
            text="Done"
            fontFamily={FontsVariant.FigtreeRegular}
            fontSize={textSize.small_1xl}
            color={Colors.secondary_006}
          />
        </View>
      </View>
    );
  };

  return (
    <View style={{flex: 1}}>
      {Platform.OS == 'ios' && <BlankSpace height={hp(3)} />}
      {renderHeader()}
      <BlankSpace height={hp(3)} />
      {renderVoiceSection()}
      {renderBottomControls()}
    </View>
  );
};

export default VoiceNote;


// import React, { useState, useRef, useEffect } from 'react';
// import {
//   View,
//   Text,
//   TouchableOpacity,
//   StyleSheet,
//   StatusBar,
//   Dimensions,
//   Alert,
//   Platform,
//   PermissionsAndroid,
//   Animated,
// } from 'react-native';
// import AudioRecorderPlayer from 'react-native-audio-recorder-player';

// const { width } = Dimensions.get('window');
// const audioRecorderPlayer = AudioRecorderPlayer;

// const VoiceNoteScreen = () => {
//   const [recordingUri, setRecordingUri] = useState('');
//   const [isRecording, setIsRecording] = useState(false);
//   const [isPlaying, setIsPlaying] = useState(false);
//   const [duration, setDuration] = useState(0);
//   const [position, setPosition] = useState(0);
//   const [recordingTime, setRecordingTime] = useState(0);

//   // Animation values for ripple effect
//   const rippleAnim1 = useRef(new Animated.Value(0)).current;
//   const rippleAnim2 = useRef(new Animated.Value(0)).current;
//   const rippleAnim3 = useRef(new Animated.Value(0)).current;
//   const scaleAnim = useRef(new Animated.Value(1)).current;

//   // Start ripple animation
//   const startRippleAnimation = () => {
//     const createRipple = (animValue, delay = 0) => {
//       return Animated.loop(
//         Animated.sequence([
//           Animated.delay(delay),
//           Animated.timing(animValue, {
//             toValue: 1,
//             duration: 1500,
//             useNativeDriver: true,
//           }),
//           Animated.timing(animValue, {
//             toValue: 0,
//             duration: 0,
//             useNativeDriver: true,
//           }),
//         ])
//       );
//     };

//     // Start multiple ripples with different delays
//     Animated.parallel([
//       createRipple(rippleAnim1, 0),
//       createRipple(rippleAnim2, 500),
//       createRipple(rippleAnim3, 1000),
//     ]).start();

//     // Pulsing effect for the main button
//     Animated.loop(
//       Animated.sequence([
//         Animated.timing(scaleAnim, {
//           toValue: 1.1,
//           duration: 800,
//           useNativeDriver: true,
//         }),
//         Animated.timing(scaleAnim, {
//           toValue: 1,
//           duration: 800,
//           useNativeDriver: true,
//         }),
//       ])
//     ).start();
//   };

//   // Stop ripple animation
//   const stopRippleAnimation = () => {
//     rippleAnim1.stopAnimation(() => rippleAnim1.setValue(0));
//     rippleAnim2.stopAnimation(() => rippleAnim2.setValue(0));
//     rippleAnim3.stopAnimation(() => rippleAnim3.setValue(0));
//     scaleAnim.stopAnimation(() => scaleAnim.setValue(1));
//   };

//   const onStartRecord = async () => {
//     try {
//       if (Platform.OS === 'android') {
//         const granted = await PermissionsAndroid.request(
//           PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
//           {
//             title: 'Microphone Permission',
//             message: 'App needs access to your microphone',
//             buttonNeutral: 'Ask Me Later',
//             buttonNegative: 'Cancel',
//             buttonPositive: 'OK',
//           }
//         );
//         if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
//           Alert.alert('Permission Denied', 'Microphone permission is required');
//           return;
//         }
//       }

//       // Reset timer
//       setRecordingTime(0);
//       setPosition(0);
//       setDuration(0);

//       const result = await audioRecorderPlayer.startRecorder();
      
//       audioRecorderPlayer.addRecordBackListener((e) => {
//         setRecordingTime(e.currentPosition || 0);
//         return;
//       });

//       setRecordingUri(result);
//       setIsRecording(true);
//       startRippleAnimation();
//     } catch (e) {
//       console.log('Error starting recording:', e);
//       Alert.alert('Error', 'Failed to start recording');
//     }
//   };

//   const onStopRecord = async () => {
//     try {
//       const result = await audioRecorderPlayer.stopRecorder();
//       audioRecorderPlayer.removeRecordBackListener();
//       setIsRecording(false);
//       setRecordingUri(result);
//       stopRippleAnimation();
      
//       // Set duration to the final recording time
//       setDuration(recordingTime);
//     } catch (e) {
//       console.log('Error stopping recording:', e);
//       Alert.alert('Error', 'Failed to stop recording');
//     }
//   };

//   const onStartPlay = async () => {
//     try {
//       await audioRecorderPlayer.startPlayer(recordingUri);
//       audioRecorderPlayer.setVolume(1.0);
      
//       audioRecorderPlayer.addPlayBackListener((e) => {
//         setPosition(e.currentPosition || 0);
//         setDuration(e.duration || duration);
        
//         if (e.currentPosition >= e.duration) {
//           onStopPlay();
//         }
//         return;
//       });
      
//       setIsPlaying(true);
//     } catch (e) {
//       console.log('Error playing recording:', e);
//       Alert.alert('Error', 'Failed to play recording');
//     }
//   };

//   const onPausePlay = async () => {
//     try {
//       await audioRecorderPlayer.pausePlayer();
//       setIsPlaying(false);
//     } catch (e) {
//       console.log('Error pausing playback:', e);
//     }
//   };

//   const onStopPlay = async () => {
//     try {
//       await audioRecorderPlayer.stopPlayer();
//       audioRecorderPlayer.removePlayBackListener();
//       setIsPlaying(false);
//       setPosition(0);
//     } catch (e) {
//       console.log('Error stopping playback:', e);
//     }
//   };

//   const handleStartStop = () => {
//     if (isRecording) {
//       onStopRecord();
//     } else {
//       onStartRecord();
//     }
//   };

//   const handlePlayPause = () => {
//     if (recordingUri) {
//       if (isPlaying) {
//         onPausePlay();
//       } else {
//         onStartPlay();
//       }
//     }
//   };

//   const handleReset = () => {
//     if (isRecording) {
//       onStopRecord();
//     } else if (isPlaying) {
//       onStopPlay();
//     }
    
//     setRecordingUri('');
//     setDuration(0);
//     setPosition(0);
//     setRecordingTime(0);
//     stopRippleAnimation();
//   };

//   // API call function
//   const uploadRecording = async (audioUri) => {
//     try {
//       const formData = new FormData();
      
//       // Determine the correct MIME type based on platform
//       const audioType = Platform.OS === 'ios' ? 'audio/m4a' : 'audio/mp4';
//       const fileName = Platform.OS === 'ios' ? 'recording.m4a' : 'recording.mp4';
      
//       formData.append('audio', {
//         uri: audioUri,
//         type: audioType,
//         name: fileName,
//       });

//       const response = await fetch('YOUR_API_ENDPOINT_HERE', {
//         method: 'POST',
//         headers: {
//           'Content-Type': 'multipart/form-data',
//           // Add any additional headers like authorization
//           // 'Authorization': 'Bearer your-token',
//         },
//         body: formData,
//       });

//       if (response.ok) {
//         const result = await response.json();
//         Alert.alert('Success', 'Recording uploaded successfully!');
//         return result;
//       } else {
//         throw new Error('Upload failed');
//       }
//     } catch (error) {
//       console.log('Upload error:', error);
//       Alert.alert('Error', 'Failed to upload recording');
//       throw error;
//     }
//   };

//   const handleSave = async () => {
//     if (recordingUri) {
//       try {
//         await uploadRecording(recordingUri);
//         // Optionally reset the recorder after successful upload
//         // handleReset();
//       } catch (error) {
//         // Error already handled in uploadRecording
//       }
//     } else {
//       Alert.alert('No Recording', 'Please record a voice note first.');
//     }
//   };

//   const formatTime = (millis) => {
//     if (!millis || isNaN(millis)) return '00:00';
    
//     const totalSeconds = Math.floor(millis / 1000);
//     const minutes = Math.floor(totalSeconds / 60)
//       .toString()
//       .padStart(2, '0');
//     const seconds = (totalSeconds % 60).toString().padStart(2, '0');
//     return `${minutes}:${seconds}`;
//   };

//   const getMainButtonIcon = () => {
//     if (isRecording) return 'stop';
//     if (isPlaying) return 'pause';
//     return recordingUri ? 'play' : 'mic';
//   };

//   const getDisplayTime = () => {
//     if (isRecording) return formatTime(recordingTime);
//     if (recordingUri && isPlaying) return formatTime(position);
//     if (recordingUri) return formatTime(duration);
//     return '00:00';
//   };

//   const getStartStopButtonText = () => {
//     return isRecording ? 'Stop' : 'Start';
//   };

//   // Render ripple circles
//   const renderRipples = () => {
//     if (!isRecording) return null;

//     const ripples = [rippleAnim1, rippleAnim2, rippleAnim3];
    
//     return ripples.map((ripple, index) => (
//       <Animated.View
//         key={index}
//         style={[
//           styles.ripple,
//           {
//             transform: [
//               {
//                 scale: ripple.interpolate({
//                   inputRange: [0, 1],
//                   outputRange: [0.8, 2.5],
//                 }),
//               },
//             ],
//             opacity: ripple.interpolate({
//               inputRange: [0, 0.7, 1],
//               outputRange: [0.7, 0.3, 0],
//             }),
//           },
//         ]}
//       />
//     ));
//   };

//   return (
//     <View style={styles.container}>
//       <StatusBar barStyle="dark-content" backgroundColor="#f8f7ff" />
//       <View style={styles.header}>
//         <TouchableOpacity style={styles.backButton}>
//           {/* <Ionicons name="chevron-back" size={24} color="#333" /> */}
//         </TouchableOpacity>
//         <Text style={styles.headerTitle}>Voice Note</Text>
//         <View style={styles.placeholder} />
//       </View>

//       <View style={styles.content}>
//         <View style={styles.micContainer}>
//           {renderRipples()}
//           <Animated.View
//             style={[
//               styles.micButton,
//               isRecording && styles.micButtonRecording,
//               recordingUri && !isRecording && styles.micButtonPlaying,
//               {
//                 transform: [{ scale: isRecording ? scaleAnim : 1 }],
//               },
//             ]}
//           >
//             <TouchableOpacity
//               style={styles.micButtonTouchable}
//               onPress={handlePlayPause}
//             >
//               {/* <Ionicons name={getMainButtonIcon()} size={32} color="#fff" /> */}
//             </TouchableOpacity>
//           </Animated.View>
//         </View>
//         <Text style={styles.timer}>{getDisplayTime()}</Text>
//       </View>

//       <View style={styles.bottomControls}>
//         <TouchableOpacity style={styles.controlButton} onPress={handleReset}>
//           {/* <Ionicons name="close" size={24} color="#666" /> */}
//           <Text style={styles.controlText}>Reset</Text>
//         </TouchableOpacity>
        
//         <TouchableOpacity
//           style={[styles.controlButton, styles.startStopButton]}
//           onPress={handleStartStop}
//         >
//           {/* <Ionicons name={isRecording ? 'stop' : 'mic'} size={24} color="#fff" /> */}
//           <Text style={styles.startStopText}>
//             {getStartStopButtonText()}
//           </Text>
//         </TouchableOpacity>
        
//         <TouchableOpacity style={styles.controlButton} onPress={handleSave}>
//           {/* <Ionicons name="checkmark" size={24} color="#666" /> */}
//           <Text style={styles.controlText}>Save</Text>
//         </TouchableOpacity>
//       </View>

//       <View style={styles.homeIndicator} />
//     </View>
//   );
// };

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: '#f8f7ff',
//   },
//   header: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     paddingHorizontal: 20,
//     paddingTop: 60,
//     paddingBottom: 20,
//     alignItems: 'center',
//   },
//   backButton: {
//     padding: 8,
//   },
//   headerTitle: {
//     fontSize: 18,
//     fontWeight: '600',
//     color: '#333',
//   },
//   placeholder: {
//     width: 40,
//   },
//   content: {
//     flex: 1,
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   micContainer: {
//     width: 200,
//     height: 200,
//     justifyContent: 'center',
//     alignItems: 'center',
//     marginBottom: 40,
//   },
//   micButton: {
//     width: 120,
//     height: 120,
//     borderRadius: 60,
//     backgroundColor: '#8B5CF6',
//     justifyContent: 'center',
//     alignItems: 'center',
//     elevation: 4,
//     position: 'absolute',
//   },
//   micButtonTouchable: {
//     width: '100%',
//     height: '100%',
//     justifyContent: 'center',
//     alignItems: 'center',
//     borderRadius: 60,
//   },
//   micButtonRecording: {
//     backgroundColor: '#EF4444',
//   },
//   micButtonPlaying: {
//     backgroundColor: '#10B981',
//   },
//   ripple: {
//     position: 'absolute',
//     width: 120,
//     height: 120,
//     borderRadius: 60,
//     backgroundColor: '#9667E0',
//     borderWidth: 2,
//     borderColor: '#9667E0',
//   },
//   timer: {
//     fontSize: 28,
//     color: '#333',
//     fontWeight: '300',
//   },
//   bottomControls: {
//     flexDirection: 'row',
//     justifyContent: 'space-around',
//     paddingBottom: 40,
//     paddingHorizontal: 40,
//   },
//   controlButton: {
//     alignItems: 'center',
//     paddingVertical: 12,
//     paddingHorizontal: 16,
//   },
//   controlText: {
//     fontSize: 12,
//     color: '#666',
//     marginTop: 4,
//   },
//   startStopButton: {
//     backgroundColor: '#9667E0',
//     paddingVertical: 16,
//     paddingHorizontal: 20,
//     borderRadius: 25,
//   },
//   startStopText: {
//     fontSize: 12,
//     color: 'white',
//     marginTop: 4,
//     fontWeight: '600',
//   },
//   homeIndicator: {
//     width: 134,
//     height: 5,
//     backgroundColor: '#000',
//     borderRadius: 2.5,
//     alignSelf: 'center',
//     marginBottom: 8,
//     opacity: 0.3,
//   },
// });

// export default VoiceNoteScreen;