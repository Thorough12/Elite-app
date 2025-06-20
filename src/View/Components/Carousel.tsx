import React, { useRef } from 'react';
import {
  View,
  Animated,
  FlatList,
  Dimensions,
  Text,
  ActivityIndicator,
} from 'react-native';
import { useResponsive } from '../../Controller/Styles/useResponsive';
import { CustomText } from './CustomText';
import { textSize } from '../../Utils/textSize';
import { FontsVariant } from '../../Utils/fontsVariant';
import { useColor } from '../../Model/Color/useColor';

const { width: screenWidth } = Dimensions.get('window');

const Carousel = ({ data, itemWidth, space, renderItem, containerStyle, loading }: any) => {
  const { hp, wp } = useResponsive();
  const Colors = useColor();
  const scrollX = useRef(new Animated.Value(0)).current;

  const itemsPerPage = Math.floor(screenWidth / (itemWidth + space));
  const totalPages = Math.ceil(data?.length / itemsPerPage);

  // Loader or empty state logic
  let listEmptyComponent = null;
  if (loading) {
    listEmptyComponent = (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', height: hp(20), width: wp(90) }}>
        <ActivityIndicator size="large" />
      </View>
    );
  } else {
    listEmptyComponent = (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', height: hp(20), width: wp(90) }}>
        <CustomText 
        text={'No data found'} 
        fontSize={textSize.small_5x}
        fontFamily={FontsVariant.FigtreeMedium}
        color={Colors.secondary_014}
        />
      </View>
    );
  }

  return (
    <View style={containerStyle}>
      <Animated.FlatList
        data={data}
        keyExtractor={(_, index) => index.toString()}
        horizontal
        pagingEnabled={false}
        showsHorizontalScrollIndicator={false}
        snapToAlignment="start"
        decelerationRate="fast"
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { x: scrollX } } }],
          { useNativeDriver: false }
        )}
        renderItem={renderItem}
        ListEmptyComponent={listEmptyComponent}
      // ----------This code is require for the bottom dot indicator. -------
      // getItemLayout={(_, index) => ({
      //   length: itemWidth + space,
      //   offset: (itemWidth + space) * index,
      //   index,
      // })}
      // contentContainerStyle={{
      //   paddingHorizontal: space / 2,
      // }}
      />

      {/* Dot Indicator */}
      {/* <View style={{ flexDirection: 'row', justifyContent: 'center', marginTop: 10 }}>
        {[...Array(totalPages).keys()].map((_, i) => {
          const inputRange = [
            (i - 1) * (itemWidth + space) * itemsPerPage,
            i * (itemWidth + space) * itemsPerPage,
            (i + 1) * (itemWidth + space) * itemsPerPage,
          ];

          const dotColor = scrollX.interpolate({
            inputRange,
            outputRange: ['#ccc', '#333', '#ccc'],
            extrapolate: 'clamp',
          });

          const dotSize = scrollX.interpolate({
            inputRange,
            outputRange: [8, 12, 8],
            extrapolate: 'clamp',
          });

          return (
            <Animated.View
              key={i}
              style={{
                width: dotSize,
                height: 6,
                backgroundColor: dotColor,
                margin: 5,
                borderRadius: 5,
              }}
            />
          );
        })}
      </View> */}
    </View>
  );
};

export default Carousel;
