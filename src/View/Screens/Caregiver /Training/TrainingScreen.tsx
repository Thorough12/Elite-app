import React, { useEffect, useRef, useState, useCallback } from 'react';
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
  ActivityIndicator,
} from 'react-native';
import { BlankSpace } from '../../../Components/BlankSpace';
import { getOrientationValue, getResponsiveValue, useResponsive } from '../../../../Controller/Styles/useResponsive';
import { useColor } from '../../../../Model/Color/useColor';
import { ColorObject } from '../../../../Model/Color/ColorName';
import { CustomText } from '../../../Components/CustomText';
import { textSize } from '../../../../Utils/textSize';
import { FontsVariant } from '../../../../Utils/fontsVariant';
import TrainingCard from '../../../Components/Caregiver/TrainingCard';
import CategoryHeader from '../../../Components/CategoryHeader';
import Carousel from '../../../Components/Carousel';
import { Button, ButtonVariant } from '../../../Components/Button';
import { SizeType, useSize } from '../../../../Utils/useSize';
import AllCourseCard from '../../../Components/Caregiver/AllCourseCard';
import { useNavigation, useIsFocused } from '@react-navigation/native';
import CustomLoader from '../../../Components/CustomLoader';
import { NavigationProp } from '../../../../Types/CommonTypes';
import { Screens } from '../../../../Adapter/Navigation/screenTypes';
import { useQuery } from '@tanstack/react-query';
import { END_POINTS } from '../../../../Utils/constants';
import { colorLog } from '../../../../Utils/colorLog';
import {
  useGetAllCourses,
  useGetOngoingCourses,
  useGetPopularCourses,
  useGetCourseCategories,
  useSearchCourses,
} from '../../../../Utils/apiTrainingMethods';
import { useAppSelector } from '../../../../Adapter/Redux/Store/useAppSelector';
import { useAppDispatch } from '../../../../Adapter/Redux/Store/useAppDispatch';
import {
  CourseDetails,
  OngoingCourseDetails,
  Course,
} from '../../../../Types/TrainingType';
import { CourseCategory } from '../../../../Utils/apiTrainingMethods';
import { debounce } from 'lodash';
import { clearSearchResults } from '../../../../Model/TrainingModule/trainingSlice';
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';
import TrainingScreenSkeleton from '../../../../Model/Skeleton/TrainingScreenSkeleton';
import { useTranslate } from '../../../../i18n/useTranslate';
import { lngKey } from '../../../../i18n/lngKey';
import { useSafeArea } from '../../../../Adapter/SafeAreaView/useSafeArea';
import { WWAnimatedView } from '../../../Components/atoms';

const TrainingScreen = () => {
  const { hp, wp } = useResponsive();
  const Colors = useColor();
  const styles = makeStyles(Colors, hp, wp);
  const navigation = useNavigation<NavigationProp>();
  const dispatch = useAppDispatch();
  const { translate } = useTranslate();
  const { hasNotch, top } = useSafeArea();
  const isFocused = useIsFocused();
  const [pageLoading, setPageLoading] = useState(false);

  useEffect(() => {
    if (isFocused) {
      setPageLoading(true);
      setTimeout(() => {
        setPageLoading(false);
      }, 100);
    }
  }, [isFocused]);


  const access_token = useAppSelector(state => state.AuthSlice.TOKEN);
  const [searchText, setSearchText] = useState('');
  const [selectTopic, setSelectTopic] = useState('All');
  const [refreshing, setRefreshing] = useState(false);
  const [isSearching, setIsSearching] = useState(false);

  const scrollY = useRef(new Animated.Value(0)).current;
  const { fetchAllCourses, allCoursesPending } = useGetAllCourses(access_token);
  const { getOngoingCourses, ongoingCoursesPending } =
    useGetOngoingCourses(access_token);
  const { getPopularCourses, popularCoursesPending } =
    useGetPopularCourses(access_token);
  const { getCourseCategories, courseCategoriesPending } =
    useGetCourseCategories(access_token);
  const { searchCourses, searchCoursesPending } = useSearchCourses(access_token);

  const allCourses = useAppSelector(state => state.TrainingSlice.courses);
  const ongoingCourses = useAppSelector(
    state => state.TrainingSlice.ongoingCourses,
  );
  const popularCourses = useAppSelector(
    state => state.TrainingSlice.popularCourses,
  );
  const courseCategories = useAppSelector(
    state => state.TrainingSlice.courseCategories || [],
  );
  const searchResults = useAppSelector(
    state => state.TrainingSlice.searchResults,
  );

  // Check if we're currently searching
  const isCurrentlySearching = searchText.trim().length > 0;
  const isSelctAnyTopic = selectTopic.trim() !== 'All';

  console.log('isSelctAnyTopic', isSelctAnyTopic);

  // Helper function to fetch courses by topic
  const fetchCoursesByTopic = (topic: string) => {
    if (topic === 'All') {
      fetchAllCourses({ page: 1, limit: 8 });
    } else {
      searchCourses({
        page: 1,
        limit: 20,
        course_category: topic,
      });
    }
  };

  // Synchronize isSearching with the exact search mutation state
  useEffect(() => {
    if (!searchCoursesPending) {
      setIsSearching(false);
    }
  }, [searchCoursesPending]);

  // Debounced search function
  const debouncedSearch = useCallback(
    debounce((searchQuery: string, category: string) => {
      searchCourses({
        page: 1,
        limit: 20,
        course_category: category === 'All' ? undefined : category,
        name: searchQuery.trim(),
      });
    }, 500),
    [searchCourses],
  );

  const handleSearchTextChange = (text: string) => {
    setSearchText(text);
    if (text.trim()) {
      setIsSearching(true);
      debouncedSearch(text, selectTopic);
    } else {
      setIsSearching(false);
      debouncedSearch.cancel();
      dispatch(clearSearchResults());
      fetchCoursesByTopic(selectTopic);
    }
  };

  const handleTopicChange = (topic: string) => {
    setSelectTopic(topic);
    if (searchText.trim()) {
      setIsSearching(true);
      debouncedSearch.cancel();
      searchCourses({
        page: 1,
        limit: 20,
        course_category: topic === 'All' ? undefined : topic,
        name: searchText.trim(),
      });
    } else {
      fetchCoursesByTopic(topic);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await fetchAllCourses({ page: 1, limit: 8 });
      await getOngoingCourses({ page: 1, limit: 8 });
      await getPopularCourses({ page: 1, limit: 8 });
      await getCourseCategories();
    } catch (error) {
      console.error('Refresh failed:', error);
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchAllCourses({ page: 1, limit: 8 });
    getOngoingCourses({ page: 1, limit: 8 });
    getPopularCourses({ page: 1, limit: 8 });
    getCourseCategories();
  }, []);

  // Updated interpolation with smoother ranges to prevent blinking
  const topicHeight = scrollY.interpolate({
    inputRange: [0, 30, 80, 120],
    outputRange: [getOrientationValue(hp(11), wp(11)), getOrientationValue(hp(9), wp(9)), getOrientationValue(hp(3), wp(3)), 2], // Never goes to 0 to prevent layout jumps
    extrapolate: 'clamp',
  });

  const topicOpacity = scrollY.interpolate({
    inputRange: [0, 40, 100],
    outputRange: [1, 0.6, 0],
    extrapolate: 'clamp',
  });

  return (
    <View style={[styles.container, { paddingTop: top }]}>
      <StatusBar
        backgroundColor={Colors.secondary_050}
        barStyle="dark-content"
      />

      {pageLoading ? <CustomLoader /> : (
        <View style={{ flex: 1 }}>
          <WWAnimatedView type="zoomIn" duration={300}>
            <View style={{ paddingHorizontal: wp(4) }}>
              <BlankSpace height={hp(2)} />
              <CustomText
                text={translate(lngKey.MedicalTrainingModules)}
                fontSize={getResponsiveValue(textSize.medium_3x, textSize.small_3xl, textSize.medium_1x, textSize.small_4x)}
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
                  style={{
                    width: getResponsiveValue(20, 25, 30, 33),
                    height: getResponsiveValue(20, 25, 30, 33),
                    margin: 10
                  }}
                />
                <TextInput
                  style={{
                    flex: 1,
                    fontSize: getResponsiveValue(16, 20, 21, 21),
                    color: Colors.secondary_003,
                    fontWeight: '500',
                    fontFamily: FontsVariant.FigtreeMedium,
                  }}
                  placeholder={translate(lngKey.Search)}
                  placeholderTextColor={Colors.secondary_004}
                  value={searchText}
                  onChangeText={handleSearchTextChange}
                  returnKeyType="search"
                />
                {isSearching && (
                  <ActivityIndicator
                    size="small"
                    color={Colors.default_001}
                    style={{ marginRight: 10 }}
                  />
                )}
              </View>
            </View>
          </WWAnimatedView>
          {/* Skeleton Placeholder */}
          {(allCoursesPending && allCourses.length === 0) ||
            (ongoingCoursesPending && (!ongoingCourses?.courses || ongoingCourses.courses.length === 0)) ||
            (popularCoursesPending && (!popularCourses?.courses || popularCourses.courses.length === 0)) ||
            (courseCategoriesPending && courseCategories.length === 0) ? (
            <TrainingScreenSkeleton />
          ) : (
            <View >
              <Animated.View
                style={{
                  height: topicHeight,
                  opacity: topicOpacity,
                  overflow: 'hidden',
                  paddingLeft: wp(4),
                }}
                shouldRasterizeIOS={true}
                renderToHardwareTextureAndroid={true}
                pointerEvents="box-none"
              >
                <BlankSpace height={wp(2)} />
                <View style={{}}>
                  <WWAnimatedView type="fadeIn">
                    <CustomText
                      text={translate(lngKey.Topics)}
                      fontSize={getResponsiveValue(textSize.small_5x, textSize.small_1x, textSize.small_3x, textSize.small_1xl)}
                      fontFamily={FontsVariant.FigtreeMedium}
                      color={Colors.secondary_014}
                    />
                  </WWAnimatedView>
                  <FlatList
                    showsHorizontalScrollIndicator={false}
                    data={courseCategories.length > 0 ? courseCategories : []}
                    horizontal
                    contentContainerStyle={{
                      paddingTop: hp(1.5),
                      gap: 5,
                      paddingRight: wp(4),
                    }}
                    keyExtractor={item =>
                      typeof item === 'string' ? item : item.id
                    }
                    renderItem={({ item, index }) => {
                      const isSelected =
                        selectTopic ===
                        (typeof item === 'string' ? item : item.course_category);
                      const isSearchingThisTopic =
                        isSearching && isSelected && searchText.trim();
                      return (
                        <WWAnimatedView
                          key={`topic-item-${index}`}
                          type="zoomIn"
                          duration={300}
                          delay={index * 100}
                        >
                          <TouchableOpacity
                            onPress={() =>
                              handleTopicChange(
                                typeof item === 'string'
                                  ? item
                                  : item.course_category,
                              )
                            }
                            style={{
                              borderWidth: isSelected ? 0 : 1,
                              borderRadius: getResponsiveValue(8, 20, 15, 20),
                              paddingHorizontal: wp(3),
                              paddingVertical: hp(1),
                              borderColor: 'rgba(150, 103, 224, 0.39)',
                              backgroundColor: isSelected
                                ? Colors.default_001
                                : Colors.secondary_001,
                              flexDirection: 'row',
                              alignItems: 'center',
                            }}>

                            <CustomText
                              text={
                                typeof item === 'string'
                                  ? item
                                  : item.course_category
                              }
                              fontSize={textSize.small_2xl}
                              fontFamily={FontsVariant.FigtreeMedium}
                              color={
                                isSelected
                                  ? Colors.secondary_001
                                  : Colors.secondary_003
                              }
                            />
                            {isSearchingThisTopic && (
                              <ActivityIndicator
                                size="small"
                                color={Colors.secondary_001}
                                style={{
                                  marginLeft: wp(2),

                                }}
                              />
                            )}
                          </TouchableOpacity>
                        </WWAnimatedView>
                      );
                    }}
                  />
                </View>
              </Animated.View>
              <BlankSpace height={hp(2)} />
              <Animated.ScrollView
                contentContainerStyle={{ paddingBottom: getOrientationValue(hp(12), wp(12)) }}
                showsVerticalScrollIndicator={false}
                scrollEventThrottle={8} // Reduced for smoother animation
                bounces={false} // Prevents overscroll interference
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
                  { useNativeDriver: false },
                )}
              >
                {isCurrentlySearching || isSelctAnyTopic ? (
                  // Show search results
                  <>
                    {(isSearching || searchCoursesPending) ? (
                      <TrainingScreenSkeleton type='item' />
                    ) : (
                      <View style={{ paddingHorizontal: wp(4) }}>
                        <BlankSpace height={hp(2)} />
                        <CustomText
                          text={`${translate(lngKey.SearchResultsfor)} "${searchText || selectTopic}"`}
                          fontSize={getResponsiveValue(textSize.medium_2x, textSize.medium_1x, textSize.small_5xl, textSize.small_3x)}
                          fontFamily={FontsVariant.FigtreeMedium}
                          color={Colors.secondary_014}
                        />
                        <BlankSpace height={hp(2)} />
                        {searchResults.length > 0 ? (
                          <FlatList
                            data={searchResults}
                            renderItem={({ item, index }) => (
                              <WWAnimatedView type="slideScale" duration={300} delay={Math.min(index * 100, 500)}>
                                <AllCourseCard
                                  item={item}
                                  onPress={() =>
                                    navigation.navigate(Screens.TrainingDetailsScreen, {
                                      courseId: item.course_id,
                                    })
                                  }
                                  containerStyle={{ marginBottom: wp(4) }}
                                />
                              </WWAnimatedView>
                            )}
                            keyExtractor={item => item.course_id}
                            scrollEnabled={false}
                          />
                        ) : (
                          <View style={{ alignItems: 'center', paddingVertical: hp(10) }}>
                            <CustomText
                              text={`${translate(lngKey.Nocoursesfoundfor)} "${searchText || selectTopic}"`}
                              fontSize={getResponsiveValue(textSize.small_4x, textSize.small_3x, textSize.small_2xl, textSize.small_2x)}
                              fontFamily={FontsVariant.FigtreeMedium}
                              color={Colors.secondary_004}
                            />
                          </View>
                        )}
                      </View>
                    )}
                  </>
                ) : (
                  // Show regular content
                  <>
                    <WWAnimatedView type="slideScale" duration={300} delay={0}>
                      <CategoryHeader
                        topContainerStyle={{ paddingHorizontal: wp(4) }}
                        headText={translate(lngKey.OngoingCourses)}
                        hideViewAllBtn={ongoingCourses?.courses?.length <= 1}
                        onPressViewAll={() =>
                          navigation.navigate(Screens.OngoingCourses)
                        }
                        renderComponent={
                          <Carousel
                            containerStyle={{ paddingLeft: wp(4) }}
                            data={ongoingCourses?.courses}
                            renderItem={({ item }: { item: OngoingCourseDetails }) => (
                              <TrainingCard itemWidth={getResponsiveValue(wp(78), hp(78), wp(72), hp(72))} item={item} />
                            )}
                            itemWidth={wp(78)}
                          />
                        }
                      />
                    </WWAnimatedView>
                    <WWAnimatedView type="slideScale" duration={300} delay={100}>
                      <CategoryHeader
                        topContainerStyle={{ paddingHorizontal: wp(4) }}
                        headText={translate(lngKey.PopularCourses)}
                        hideViewAllBtn={popularCourses?.courses?.length <= 1}
                        onPressViewAll={() =>
                          navigation.navigate(Screens.PopularCourses)
                        }
                        renderComponent={
                          <Carousel
                            containerStyle={{ paddingLeft: wp(4) }}
                            data={popularCourses?.courses}
                            renderItem={({ item }: { item: Course }) => (
                              <TrainingCard
                                hideProgressBar
                                itemWidth={getResponsiveValue(wp(78), hp(78), wp(72), hp(72))}
                                item={item}
                              />
                            )}
                            itemWidth={wp(78)}
                          />
                        }
                      />
                    </WWAnimatedView>

                    <WWAnimatedView type="slideScale" duration={300} delay={200}>
                      <CategoryHeader
                        topContainerStyle={{ paddingHorizontal: wp(4) }}
                        headText={translate(lngKey.AllCourses)}
                        hideViewAllBtn={allCourses?.length <= 1}
                        onPressViewAll={() =>
                          navigation.navigate(Screens.AllCourse)
                        }
                        renderComponent={
                          <FlatList
                            contentContainerStyle={{ paddingHorizontal: wp(4), gap: getResponsiveValue(wp(4), hp(4), wp(4), hp(4)) }}
                            data={
                              allCourses.length > 3
                                ? allCourses.slice(0, 3)
                                : allCourses
                            }
                            renderItem={({ item }) => (
                              <AllCourseCard
                                item={item}
                                onPress={() =>
                                  navigation.navigate(
                                    Screens.TrainingDetailsScreen,
                                    { courseId: item.course_id },
                                  )
                                }
                              // containerStyle={{ marginBottom: wp(4) }}
                              />
                            )}
                            ListFooterComponent={() => <BlankSpace height={20} />}
                          />
                        }
                      />
                    </WWAnimatedView>
                  </>
                )}
              </Animated.ScrollView>
            </View>
          )}
        </View>
      )}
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
