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

const Carousel = ({ data, itemWidth , space, renderItem, containerStyle, loading }: any) => {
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
        // snapToInterval={itemWidth + space}
        scrollEventThrottle={16}
        removeClippedSubviews={true}
        maxToRenderPerBatch={5}
        windowSize={5}
      />

    </View>
  );
};

export default Carousel;
