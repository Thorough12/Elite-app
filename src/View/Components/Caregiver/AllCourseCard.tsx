import { Image, StyleSheet, TouchableOpacity, View, ViewStyle } from 'react-native';
import { CustomText } from '../CustomText';
import { BlankSpace } from '../BlankSpace';
import { textSize } from '../../../Utils/textSize';
import { FontsVariant } from '../../../Utils/fontsVariant';
import { getResponsiveValue, useResponsive } from '../../../Controller/Styles/useResponsive';
import { useColor } from '../../../Model/Color/useColor';
import { ColorObject } from '../../../Model/Color/ColorName';
import { Course } from '../../../Types/TrainingType';
import { CustomImage } from '../CustomImage';

const AllCourseCard = ({ containerStyle, onPress, item }: { containerStyle: ViewStyle, onPress?: () => void, item: Course }) => {
  const { hp, wp } = useResponsive();
  const Colors = useColor();
  const styles = makeStyles(Colors, hp, wp);
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[{
        flexDirection: 'row',
        flex: 1,
        alignItems: 'center',
        padding: 15,
        minHeight: getResponsiveValue(hp(13),wp(13),hp(21),wp(21)),
        backgroundColor: Colors.secondary_001,
        borderWidth: 1,
        borderColor: 'rgba(150, 103, 224, 0.15)',
        borderRadius: 20,
      }, containerStyle]}>
      <View style={{ flex: 1, marginRight: 15 }}>
        {/* <Image
          source={item?.banner_url ? item?.banner_url : require('../../../Assets/Images/training_image.png')}
          style={{ height: '100%', width: '100%', borderRadius: 15 }}
          resizeMode="cover"
        /> */}

        <CustomImage
          width={'100%'}
          height={'100%'}
          source={item?.banner_url ? { uri: item?.banner_url } : require('../../../Assets/Images/training_image.png')}
          style={{ borderRadius: 10 }}
          resizeMode="cover"
        />
      </View>
      <View style={styles.content}>
        <View style={styles.headerRow}>
          <CustomText
            text={item?.course_name}
            fontSize={getResponsiveValue(textSize.small_4x,textSize.small_3x,textSize.small_3xl,textSize.small_2xl)}
            fontFamily={FontsVariant.FigtreeMedium}
            color={Colors.secondary_003}
          />

          <View
            style={{
              height: hp(3.5),
              width: hp(3.5),
              borderRadius: hp(3.5) / 2,
              borderWidth: 1,
              borderColor: Colors.default_001,
              alignItems: 'center',
              justifyContent: 'center',
            }}>
            <Image
              source={require('../../../Assets/Images/right_top.png')}
              style={{ height: hp(2.5), width: hp(2.5) }}
              resizeMode="cover"
            />
          </View>
        </View>
        <BlankSpace height={hp(0.5)} />
        <CustomText
          text={item?.course_description}
          numberOfLines={2}
          fontSize={getResponsiveValue(textSize.small_3x,textSize.small_2x,textSize.small_2xl,textSize.small_1xl)}
          fontFamily={FontsVariant.FigtreeRegular}
          color={Colors.secondary_004}
        />
      </View>
    </TouchableOpacity>
  );
};

const makeStyles = (
  Colors: ColorObject,
  hp: (i: number) => number,
  wp: (i: number) => number,
) =>
  StyleSheet.create({
    container: {
      backgroundColor: Colors.secondary_050,
      flex: 1,
    },
    content: {
      flex: 2,
    },
    headerRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
  });

export default AllCourseCard;
