import React from 'react';
import {View, StyleSheet, Image, TouchableOpacity} from 'react-native';
import {getResponsiveValue, useResponsive} from '../../../Controller/Styles/useResponsive';
import {useColor} from '../../../Model/Color/useColor';
import {CustomText} from '../CustomText';
import {textSize} from '../../../Utils/textSize';
import {FontsVariant} from '../../../Utils/fontsVariant';
import {SizeType, useSize} from '../../../Utils/useSize';
import {Button, ButtonVariant} from '../Button';
import {ColorObject} from '../../../Model/Color/ColorName';
import {BlankSpace} from '../BlankSpace';
import LinearGradient from 'react-native-linear-gradient';
import {useNavigation} from '@react-navigation/native';
import {NavigationProp} from '../../../Types/CommonTypes';
import {Screens} from '../../../Adapter/Navigation/screenTypes';
import {
  CourseDetails,
  OngoingCourseDetails,
  Course,
} from '../../../Types/TrainingType';
import {CustomImage} from '../CustomImage';
import {useTranslate} from '../../../i18n/useTranslate';
import {lngKey} from '../../../i18n/lngKey';

const TrainingCard = ({
  itemWidth,
  hideProgressBar = false,
  item,
}: {
  itemWidth?: number;
  hideProgressBar?: boolean;
  item: CourseDetails | OngoingCourseDetails | Course;
}) => {
  const {hp, wp} = useResponsive();
  const Colors = useColor();
  const {getSize} = useSize();
  const cardWidth = itemWidth ?? wp(78);
  const {translate} = useTranslate();
  const styles = makeStyles(Colors, hp, wp, cardWidth);
  const navigation = useNavigation<NavigationProp>();

  // Helper function to get course data regardless of type
  const getCourseData = () => {
    if ('course' in item) {
      return item.course;
    }
    return item as Course;
  };

  const courseData = getCourseData();
  //
  return (
    <View style={[styles.card, {shadowColor: Colors.secondary_001}]}>
      <CustomImage
        source={
          courseData?.banner_url
            ? {uri: courseData?.banner_url}
            : require('../../../Assets/Images/training_image.png')
        } // Replace with your actual image
        style={{
          borderTopLeftRadius: 15,
          borderTopRightRadius: 15,
          zIndex: 999,
          borderRadius: 30,
        }}
        resizeMode="cover"
        width={cardWidth}
        height={hp(20)}
      />

      <View style={styles.content}>
        <BlankSpace height={hp(2)} />
        <View style={styles.headerRow}>
          <CustomText
            text={courseData?.course_name}
            fontSize={getResponsiveValue(textSize.small_4x,textSize.small_2xl,textSize.small_3xl,textSize.small_2x)}
            fontFamily={FontsVariant.FigtreeMedium}
            color={Colors.secondary_003}
          />

          <Button
            titleSize={getSize(SizeType.small_4x)}
            height={getResponsiveValue(hp(3.6),wp(3.6),hp(4),wp(4))}
            width={getResponsiveValue(wp(20),hp(20),wp(18),hp(18))}
            title={translate(lngKey.View)}
            isButtonDisabled={false}
            onPress={() =>
              navigation.navigate(Screens.TrainingDetailsScreen, {
                courseId: courseData?.course_id,
              })
            }
            variant={ButtonVariant.defaultBackground}
          />
        </View>
        <BlankSpace height={hp(1)} />
        <CustomText
          text={courseData?.course_description}
          fontSize={getResponsiveValue(textSize.small_3x,textSize.small_1xl,textSize.small_2x,textSize.small_1x)}
          numberOfLines={2}
          ellipsizeMode="tail"
          fontFamily={FontsVariant.FigtreeRegular}
          color={Colors.secondary_004}
        />
        <BlankSpace height={hp(1.5)} />
        {!hideProgressBar && (
          <View style={styles.progressBarContainer}>
            <View
              style={[
                styles.progressTrack,
                {backgroundColor: 'rgba(224, 212, 243, 0.9)'},
              ]}>
              <LinearGradient
                style={[
                  styles.progressFill,
                  {
                    width: `${
                      'total_videos' in item &&
                      'watched_videos' in item &&
                      item?.total_videos > 0
                        ? Math.round(
                            (item?.watched_videos / item?.total_videos) * 100,
                          )
                        : 0
                    }%`,
                  },
                ]}
                colors={[Colors.secondary_031, Colors.secondary_032]}
              />
            </View>
            <BlankSpace height={hp(1)} />
            <CustomText
              text={`${translate('Completed')} ${
                'watched_videos' in item ? item?.watched_videos : 0
              } ${translate('modulesof')} ${
                'total_videos' in item ? item?.total_videos : 0
              }`}
              fontSize={getResponsiveValue(textSize.small_2xl,textSize.small_1xl,textSize.small_2x,textSize.small_1x)}
              fontFamily={FontsVariant.FigtreeRegular}
              color={Colors.secondary_004}
              style={{alignSelf: 'center'}}
            />
          </View>
        )}
      </View>
    </View>
  );
};

const makeStyles = (Colors: ColorObject, hp: any, wp: any, cardWidth: number) =>
  StyleSheet.create({
    card: {
      width: cardWidth,
      alignItems: 'center',
      marginRight: wp(2),
    },
    image: {
      borderTopLeftRadius: 15,
      borderTopRightRadius: 15,
      zIndex: 999,
    },
    content: {
      width: cardWidth,
      padding: 15,
      borderBottomLeftRadius: 30,
      borderBottomRightRadius: 30,
      backgroundColor: 'white',
      shadowOffset: {width: 0, height: 2},
      shadowOpacity: 0.1,
      shadowRadius: 5,
      elevation: 5,
      top: -20,
      shadowColor: 'rgba(150, 103, 224, 0.6)',
    },
    headerRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    viewButton: {
      paddingHorizontal: 15,
      paddingVertical: 6,
      borderRadius: 20,
    },
    progressBarContainer: {
      // marginTop: 10,
    },
    progressTrack: {
      height: 15,
      borderRadius: 8,
      overflow: 'hidden',
    },
    progressFill: {
      height: 15,
      borderRadius: 8,
    },
  });

export default TrainingCard;
