import {
  Animated,
  FlatList,
  Image,
  Platform,
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { BlankSpace } from '../../../Components/BlankSpace';
import { useResponsive } from '../../../../Controller/Styles/useResponsive';
import { useColor } from '../../../../Model/Color/useColor';
import { ColorObject } from '../../../../Model/Color/ColorName';
import { CustomText } from '../../../Components/CustomText';
import { textSize } from '../../../../Utils/textSize';
import { FontsVariant } from '../../../../Utils/fontsVariant';
import { useEffect, useRef, useState } from 'react';
import TrainingCard from '../../../Components/Caregiver/TrainingCard';
import CategoryHeader from '../../../Components/CategoryHeader';
import Carousel from '../../../Components/Carousel';
import { Button, ButtonVariant } from '../../../Components/Button';
import { SizeType, useSize } from '../../../../Utils/useSize';
import AllCourseCard from '../../../Components/Caregiver/AllCourseCard';
import { useNavigation } from '@react-navigation/native';
import { NavigationProp } from '../../../../Types/CommonTypes';
import { Screens } from '../../../../Adapter/Navigation/screenTypes';
import { useQuery } from '@tanstack/react-query';
import { END_POINTS } from '../../../../Utils/constants';
import { colorLog } from '../../../../Utils/colorLog';
import { useGetAllCourses, useGetOngoingCourses, useGetPopularCourses, } from '../../../../Utils/apiTrainingMethods';
import { useAppSelector } from '../../../../Adapter/Redux/Store/useAppSelector';
import { CourseDetails, OngoingCourseDetails, Course } from '../../../../Types/TrainingType';

const TrainingScreen = () => {
  const { hp, wp } = useResponsive();
  const Colors = useColor();
  const styles = makeStyles(Colors, hp, wp);
  const navigation = useNavigation<NavigationProp>();

  const access_token = useAppSelector((state) => state.AuthSlice.TOKEN);
  const [searchText, setSearchText] = useState('');
  const [selectTopic, setSelectTopic] = useState('All');
  const [refreshing, setRefreshing] = useState(false);

  const scrollY = useRef(new Animated.Value(0)).current;
  const { fetchAllCourses, allCoursesPending } = useGetAllCourses(access_token);
  const { getOngoingCourses, ongoingCoursesPending } = useGetOngoingCourses(access_token);
  const { getPopularCourses, popularCoursesPending } = useGetPopularCourses(access_token);
  // const currentPage = useRef(1);

  const allCourses = useAppSelector((state) => state.TrainingSlice.courses);
  const ongoingCourses = useAppSelector((state) => state.TrainingSlice.ongoingCourses);
  const popularCourses = useAppSelector((state) => state.TrainingSlice.popularCourses);

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await fetchAllCourses({ page: 1, limit: 8 });
      await getOngoingCourses({ page: 1, limit: 8 });
      await getPopularCourses({ page: 1, limit: 8 })

    } catch (error) {
      console.error('Refresh failed:', error);
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchAllCourses({ page: 1, limit: 8 })
    getOngoingCourses({ page: 1, limit: 8 })
    getPopularCourses({ page: 1, limit: 8 })
  }, [])

  const topicHeight = scrollY.interpolate({
    inputRange: [0, 50],
    outputRange: [hp(10), 0], // adjust height to match content
    extrapolate: 'clamp',
  });

  const topicOpacity = scrollY.interpolate({
    inputRange: [0, 50],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  });
  return (
    <View style={styles.container}>
      <StatusBar
        backgroundColor={Colors.secondary_050}
        barStyle="dark-content"
      />
      <BlankSpace height={Platform.OS === 'ios' ? hp(10) : hp(2)} />
      <View style={{ paddingHorizontal: wp(4) }}>
        <CustomText
          text={'Medical Training Modules'}
          fontSize={textSize.medium_3x}
          fontFamily={FontsVariant.FigtreeMedium}
          color={Colors.secondary_014}
        />
        <BlankSpace height={hp(2)} />
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: '#fff',
            borderWidth: wp(0.3),
            borderColor: Colors.secondary_025,
            borderRadius: 30,
            paddingHorizontal: 10,
            paddingVertical: 5,
          }}>
          <Image
            source={require('../../../../Assets/Images/search.png')}
            style={{ width: 20, height: 20, margin: 10 }}
          />
          <TextInput
            style={{
              flex: 1,
              fontSize: 16,
              color: Colors.secondary_003,
              fontWeight: '500',
              fontFamily: FontsVariant.FigtreeMedium,
            }}
            placeholder="Search..."
            placeholderTextColor={Colors.secondary_004}
            value={searchText}
            // cursorColor={Colors.secondary_001}
            onChangeText={setSearchText}
          />
        </View>
      </View>
      <Animated.View
        style={{
          height: topicHeight,
          opacity: topicOpacity,
          overflow: 'hidden',
          paddingLeft: wp(4),
        }}>
        <BlankSpace height={hp(2)} />
        <CustomText
          text={'Topics'}
          fontSize={textSize.small_5x}
          fontFamily={FontsVariant.FigtreeMedium}
          color={Colors.secondary_014}
        />
        <FlatList
          showsHorizontalScrollIndicator={false}
          data={[
            'All',
            'Bathing & Grooming',
            'Dressing Assistance',
            'Mobility Support',
          ]}
          horizontal
          contentContainerStyle={{
            paddingTop: hp(1.5),
            gap: 5,
            paddingRight: wp(4),
          }}
          keyExtractor={(item) => item}
          renderItem={({ item }) => {
            const isSelected = selectTopic === item;
            return (
              <TouchableOpacity
                onPress={() => setSelectTopic(item)}
                style={{
                  borderWidth: isSelected ? 0 : 1,
                  borderRadius: 15,
                  paddingHorizontal: wp(3),
                  paddingVertical: hp(1),
                  borderColor: 'rgba(150, 103, 224, 0.39)',
                  backgroundColor: isSelected
                    ? Colors.default_001
                    : Colors.secondary_001,
                }}>
                <CustomText
                  text={item}
                  fontSize={textSize.small_2xl}
                  fontFamily={FontsVariant.FigtreeMedium}
                  color={
                    isSelected ? Colors.secondary_001 : Colors.secondary_003
                  }
                />
              </TouchableOpacity>
            );
          }}
        />
      </Animated.View>
      <BlankSpace height={hp(2)} />
      <Animated.ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[Colors.default_001]}
            tintColor={Colors.default_001}
          />
        }
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: false }
        )}
        scrollEventThrottle={16}>
        <CategoryHeader
          topContainerStyle={{ paddingHorizontal: wp(4) }}
          headText={'Ongoing courses'}
          onPressViewAll={() => navigation.navigate(Screens.OngoingCourses)}
          renderComponent={
            <Carousel
              containerStyle={{ paddingLeft: wp(4) }}
              data={ongoingCourses?.courses}
              renderItem={({ item }: { item: OngoingCourseDetails }) => (
                <TrainingCard itemWidth={wp(78)} item={item} />
              )}
              itemWidth={wp(78)}
            />
          }
        />
        <CategoryHeader
          topContainerStyle={{ paddingHorizontal: wp(4) }}
          headText={'Popular courses'}
          onPressViewAll={() => navigation.navigate(Screens.PopularCourses)}
          renderComponent={
            <Carousel
              containerStyle={{ paddingLeft: wp(4) }}
              data={popularCourses?.courses}
              renderItem={({ item }: { item: Course }) => (
                <TrainingCard hideProgressBar itemWidth={wp(78)} item={item} />
              )}
              itemWidth={wp(78)}
            />
          }
        />

        <CategoryHeader
          topContainerStyle={{ paddingHorizontal: wp(4) }}
          headText={'All courses'}
          onPressViewAll={() => navigation.navigate(Screens.AllCourse)}
          renderComponent={
            <FlatList
              contentContainerStyle={{ paddingHorizontal: wp(4) }}
              data={allCourses.length > 3 ? allCourses.slice(0, 3) : allCourses}
              renderItem={({ item }) => (
                <AllCourseCard
                  item={item}
                  onPress={() => navigation.navigate(Screens.TrainingDetailsScreen, { courseId: item.course_id })}
                  containerStyle={{ marginBottom: wp(4) }} />
              )}
            />
          }
        />

      </Animated.ScrollView>
    </View>
  );
};

export default TrainingScreen;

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

  });
