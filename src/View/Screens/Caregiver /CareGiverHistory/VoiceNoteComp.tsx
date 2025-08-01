import { FlatList, Image, StyleSheet, TouchableOpacity, View } from 'react-native';
import React, { useState } from 'react';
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
import AudioRecorderPlayer from 'react-native-audio-recorder-player';
import { useTranslate } from '../../../../i18n/useTranslate';
import { lngKey } from '../../../../i18n/lngKey';


const audioRecorderPlayer = AudioRecorderPlayer;


const VoiceNoteComp = () => {
  const { wp, hp } = useResponsive();
  const navigation = useNavigation();
  const Colors = useColor();
  const {translate}=useTranslate();


  const appointmentDetails = useAppSelector((state) => state.AppointmentSlice.APPOINTMENT_DETAILS);

  const { care_plan, schedule } = appointmentDetails

  const [playingNoteId, setPlayingNoteId] = React.useState<string | null>(null);
  const [playbackState, setPlaybackState] = React.useState<'playing' | 'paused' | 'stopped'>('stopped');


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


  const onStartPlayFromUrl = async (url: string, id: string) => {
    try {
      // If same note and currently playing => pause
      if (playingNoteId === id && playbackState === 'playing') {
        await audioRecorderPlayer.pausePlayer();
        setPlaybackState('paused');
        return;
      }

      // If same note and currently paused => resume
      if (playingNoteId === id && playbackState === 'paused') {
        await audioRecorderPlayer.resumePlayer();
        setPlaybackState('playing');
        return;
      }

      // New or different note => stop previous and start new
      await audioRecorderPlayer.stopPlayer();
      audioRecorderPlayer.removePlayBackListener();

      await audioRecorderPlayer.startPlayer(url);
      audioRecorderPlayer.setVolume(1.0);
      setPlayingNoteId(id);
      setPlaybackState('playing');

      audioRecorderPlayer.addPlayBackListener((e) => {
        if (e.currentPosition >= e.duration) {
          audioRecorderPlayer.stopPlayer();
          audioRecorderPlayer.removePlayBackListener();
          setPlayingNoteId(null);
          setPlaybackState('stopped');
        }
        return;
      });
    } catch (e) {
      console.log('Error playing from URL:', e);
      setPlayingNoteId(null);
      setPlaybackState('stopped');
    }
  };

  const renderSoundBox = () => {
    return (
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={() => navigation.navigate(Screens.VoiceNote)}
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

          {/* <BlankSpace height={hp(4)} /> */}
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
    if (playingNoteId === id && playbackState === 'playing') return images.playpause;
    if (playingNoteId === id && playbackState === 'paused') return images.play;
    return images.play; // default icon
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
            text={translate(lngKey.VoiceNotelisting)}
            fontFamily={FontsVariant.FigtreeRegular}
            fontSize={textSize.small_4x}
            color={Colors.secondary_001}
            style={{ marginLeft: wp(4) }}
          />
        </View>
        <BlankSpace height={hp(1.5)} />
        <FlatList
          data={schedule?.notes?.filter((item: VoiceNote) =>
            item?.voice_note_url !== null && item?.voice_note_text == null
          )}
          keyExtractor={item => item.id.toString()}
          contentContainerStyle={{
            paddingHorizontal: wp(5),
            paddingBottom: hp(2),
          }}
          renderItem={({ item }: { item: VoiceNote }) => (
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
                  onPress={() => onStartPlayFromUrl(item?.voice_note_url, item?.id)}
                  style={{
                    width: wp(8),
                    height: wp(8),
                    borderRadius: wp(4),
                    backgroundColor: Colors.default_001,
                    justifyContent: 'center',
                    alignItems: 'center',
                    marginRight: wp(3),
                  }}>
                  <Image
                    source={getPlaybackIcon(item.id)}
                    tintColor={'white'}
                    style={{ height: wp(4.5), width: wp(4.5), resizeMode: 'contain' }}
                  />
                </TouchableOpacity>
                <CustomText
                  text={item.title}
                  fontSize={textSize.small_2xl}
                  fontFamily={FontsVariant.FigtreeSemiBold}
                  color={Colors.secondary_006}
                />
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
      {schedule?.notes?.filter((item: VoiceNote) =>
        item?.voice_note_url !== null && item?.voice_note_text == null
      ).length > 0 && renderSoundListing()}
    </>
  );
};

export default VoiceNoteComp;
