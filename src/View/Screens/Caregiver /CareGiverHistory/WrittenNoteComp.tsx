import {
  FlatList,
  StyleSheet,
  TouchableOpacity,
  View,
  Animated,
  LayoutAnimation,
  Platform,
  UIManager,
} from 'react-native';
import React, {useState, useRef, useEffect} from 'react';
import {useResponsive} from '../../../../Controller/Styles/useResponsive';
import {useColor} from '../../../../Model/Color/useColor';
import {SizeType, useSize} from '../../../../Utils/useSize';
import LinearGradient from 'react-native-linear-gradient';
import {CustomText} from '../../../Components/CustomText';
import {textSize} from '../../../../Utils/textSize';
import {FontsVariant} from '../../../../Utils/fontsVariant';
import {CustomImage} from '../../../Components/CustomImage';
import {images} from '../../../../Utils/ImagePath';
import {BlankSpace} from '../../../Components/BlankSpace';
import {Button, ButtonVariant} from '../../../Components/Button';
import {useNavigation} from '@react-navigation/native';
import {Screens} from '../../../../Adapter/Navigation/screenTypes';
import {useAppSelector} from '../../../../Adapter/Redux/Store/useAppSelector';
import {VoiceNote} from '../../../../Types/AppointmentSchedule';
import {useTranslate} from '../../../../i18n/useTranslate';
import {lngKey} from '../../../../i18n/lngKey';

// Enable LayoutAnimation for Android
if (
  Platform.OS === 'android' &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const WrittenNoteComp = () => {
  const {wp, hp} = useResponsive();
  const Colors = useColor();
  const {translate} = useTranslate();
  const navigation = useNavigation();
  const {getSize} = useSize();

  const appointmentDetails = useAppSelector(
    state => state.AppointmentSlice.APPOINTMENT_DETAILS,
  );

  const {care_plan, schedule} = appointmentDetails;

  // State to track expanded items
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());

  // Custom LayoutAnimation configuration
  const customLayoutAnimation = {
    duration: 300,
    create: {
      type: LayoutAnimation.Types.easeInEaseOut,
      property: LayoutAnimation.Properties.opacity,
    },
    update: {
      type: LayoutAnimation.Types.easeInEaseOut,
      springDamping: 0.7,
    },
  };

  // Function to toggle item expansion with animation
  const toggleItemExpansion = (itemId: string) => {
    LayoutAnimation.configureNext(customLayoutAnimation);
    setExpandedItems(prev => {
      const newSet = new Set(prev);
      if (newSet.has(itemId)) {
        newSet.delete(itemId);
      } else {
        newSet.add(itemId);
      }
      return newSet;
    });
  };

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
    iconCircle: {
      width: 70,
      height: 70,
      borderColor: '#BD9DF080',
      borderWidth: wp(0.1),
      backgroundColor: '#EBDEFD',
      borderRadius: 35,
      justifyContent: 'center',
      alignItems: 'center',
      elevation: 10,
      shadowColor: Colors.secondary_042,
      shadowOffset: {
        width: 0,
        height: 2,
      },
      shadowOpacity: 0.2,
      shadowRadius: 4,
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
    noteItem: {
      marginBottom: hp(1.5),
      borderRadius: 20,
      overflow: 'hidden',
      elevation: 3,
      shadowColor: '#9667E0',
      shadowOffset: {
        width: 0,
        height: 4,
      },
      shadowOpacity: 0.15,
      shadowRadius: 8,
    },
    noteHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: hp(1.3),
      paddingHorizontal: wp(3),
    },
    iconContainer: {
      width: wp(12),
      height: wp(12),
      borderRadius: wp(6),
      backgroundColor: '#9667E015',
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: wp(4),
      borderWidth: 1,
      borderColor: '#9667E025',
    },
    expandedContent: {
      backgroundColor: 'transparent',
      paddingHorizontal: wp(5),
      paddingBottom: hp(2.5),
      paddingTop: hp(1),
    },
    contentText: {
      lineHeight: 22,
      textAlign: 'left',
      backgroundColor: 'transparent',
      padding: wp(4),
      borderRadius: 12,
      borderLeftWidth: 3,
      borderLeftColor: '#9667E0',
    },
    separator: {
      height: 1,
      backgroundColor: '#E8E0FF',
      marginBottom: hp(1.5),
      marginHorizontal: wp(2),
    },
    chevronContainer: {
      padding: wp(2),
      borderRadius: wp(4),
      backgroundColor: '#9667E010',
    },
  });

  // Animated Chevron Component
  const AnimatedChevron = ({isExpanded}: {isExpanded: boolean}) => {
    const rotateAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
      Animated.timing(rotateAnim, {
        toValue: isExpanded ? 1 : 0,
        duration: 300,
        useNativeDriver: true,
      }).start();
    }, [isExpanded]);

    const rotation = rotateAnim.interpolate({
      inputRange: [0, 1],
      outputRange: ['0deg', '180deg'],
    });

    return (
      <Animated.View
        style={[styles.chevronContainer, {transform: [{rotate: rotation}]}]}>
        <CustomText
          text="▼"
          fontSize={textSize.small_1xl}
          color="#9667E0"
          fontFamily={FontsVariant.FigtreeMedium}
        />
      </Animated.View>
    );
  };

  const renderWriteBox = () => {
    return (
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={() => navigation.navigate(Screens.WrittenNote)}
        style={{
          transform: [{scale: 1}],
        }}>
        <LinearGradient
          colors={[Colors.secondary_037, Colors.secondary_038]}
          style={styles.cardContainer}>
          <LinearGradient
            colors={[Colors.secondary_039, Colors.default_001]}
            style={styles.gradientHeader}>
            <CustomText
              text={translate(lngKey.AddWrittenNote)}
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
            <View
              style={{
                width: wp(15),
                height: wp(15),
                backgroundColor: 'rgba(235, 222, 253, 1)',
                borderRadius: wp(15) / 2,
                alignSelf: 'center',
                justifyContent: 'center',
                alignItems: 'center',
                borderWidth: 1,
                borderColor: 'rgba(189, 157, 240, 0.5)',
              }}>
              <CustomImage
                source={images.noteadd}
                height={wp(6)}
                width={wp(6)}
                resizeMode="contain"
              />
            </View>
          </View>

          <CustomText
            text={translate(lngKey.AddNote)}
            fontFamily={FontsVariant.FigtreeRegular}
            fontSize={textSize.small_2xl}
            color={Colors.secondary_006}
            style={{textAlign: 'center', marginTop: hp(6)}}
          />
          <BlankSpace height={hp(6)} />
        </LinearGradient>
      </TouchableOpacity>
    );
  };

  const renderWriteNotes = () => {
    return (
      <>
        <View
          style={{
            backgroundColor: Colors.default_001,
            borderTopLeftRadius: wp(5),
            borderTopRightRadius: wp(5),
            width: wp(90),
            height: wp(12),
            justifyContent: 'center',
            alignSelf: 'center',
            elevation: 2,
            shadowColor: '#9667E0',
            shadowOffset: {width: 0, height: 2},
            shadowOpacity: 0.1,
            shadowRadius: 4,
          }}>
          <CustomText
            text={translate(lngKey.WrittenNoteListing)}
            fontFamily={FontsVariant.FigtreeSemiBold}
            fontSize={textSize.small_4x}
            color={Colors.secondary_001}
            style={{marginLeft: wp(5)}}
          />
        </View>
        <BlankSpace height={hp(2)} />

        <FlatList
          data={schedule?.notes?.filter(
            (item: VoiceNote) =>
              item?.voice_note_text !== null && item?.voice_note_url == null,
          )}
          keyExtractor={item => item.id.toString()}
          contentContainerStyle={{
            paddingHorizontal: wp(5),
            paddingBottom: hp(2),
          }}
          showsVerticalScrollIndicator={false}
          renderItem={({item, index}: {item: VoiceNote; index: number}) => {
            const isExpanded = expandedItems.has(item.id);

            return (
              <Animated.View style={[styles.noteItem]}>
                <LinearGradient
                  colors={
                    isExpanded
                      ? ['#F8F4FF', '#F1E9FF', '#EDE0FF']
                      : ['#F1E9FF', '#F7F2FF']
                  }
                  style={{
                    borderRadius: 20,
                    overflow: 'hidden',
                  }}>
                  {/* Header Section - Always visible */}
                  <TouchableOpacity
                    activeOpacity={0.6}
                    onPress={() => toggleItemExpansion(item.id)}
                    style={styles.noteHeader}>
                    <View style={styles.iconContainer}>
                      <CustomImage
                        source={images.text}
                        height={wp(6)}
                        width={wp(6)}
                        resizeMode="contain"
                        // style={{ tintColor: '#9667E0' }}
                      />
                    </View>

                    <View style={{flex: 1}}>
                      <CustomText
                        text={item.title}
                        fontSize={textSize.small_3xl}
                        fontFamily={FontsVariant.FigtreeSemiBold}
                        color={Colors.secondary_006}
                        style={{marginBottom: 2}}
                      />
                      <CustomText
                        text={
                          isExpanded
                            ? translate(lngKey.Taptocollapse)
                            : translate(lngKey.Taptoexpand)
                        }
                        fontSize={textSize.small_1xl}
                        fontFamily={FontsVariant.FigtreeRegular}
                        color="#9667E080"
                      />
                    </View>

                    {/* Animated Chevron */}
                    <AnimatedChevron isExpanded={isExpanded} />
                  </TouchableOpacity>

                  {/* Expanded Content - Only visible when expanded */}
                  {isExpanded && (
                    <>
                      <View style={styles.separator} />
                      <View style={styles.expandedContent}>
                        {/* <View style={styles.contentText}> */}
                        <CustomText
                          text={
                            item.voice_note_text ||
                            translate(lngKey.Nocontentavailable)
                          }
                          fontSize={textSize.small_2xl}
                          fontFamily={FontsVariant.FigtreeRegular}
                          color={Colors.secondary_006}
                          style={styles.contentText}
                        />
                        {/* </View> */}
                      </View>
                    </>
                  )}
                </LinearGradient>
              </Animated.View>
            );
          }}
        />
      </>
    );
  };

  return (
    <>
      {renderWriteBox()}
      <BlankSpace height={hp(2)} />
      {schedule?.notes?.filter(
        (item: VoiceNote) =>
          item?.voice_note_text !== null && item?.voice_note_url == null,
      )?.length > 0 && renderWriteNotes()}
    </>
  );
};

export default WrittenNoteComp;
