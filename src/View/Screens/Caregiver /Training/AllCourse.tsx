import React, { useEffect, useState } from 'react';
import {
  FlatList,
  Platform,
  RefreshControl,
  StatusBar,
  StyleSheet,
  View,
} from 'react-native';
import { useResponsive } from '../../../../Controller/Styles/useResponsive';
import { useColor } from '../../../../Model/Color/useColor';
import { ColorObject } from '../../../../Model/Color/ColorName';
import { CustomText } from '../../../Components/CustomText';
import { textSize } from '../../../../Utils/textSize';
import { FontsVariant } from '../../../../Utils/fontsVariant';
import AllCourseCard from '../../../Components/Caregiver/AllCourseCard';
import CommonHeader from '../../../Components/CommonHeader';
import { useNavigation } from '@react-navigation/native';
import { NavigationProp } from '../../../../Types/CommonTypes';
import { Screens } from '../../../../Adapter/Navigation/screenTypes';
import { useGetAllCourses } from '../../../../Utils/apiTrainingMethods';
import { useAppSelector } from '../../../../Adapter/Redux/Store/useAppSelector';
import { ActivityIndicator } from 'react-native';
import { BlankSpace } from '../../../Components/BlankSpace';
import { useSafeArea } from '../../../../Adapter/SafeAreaView/useSafeArea';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslate } from '../../../../i18n/useTranslate';
import { lngKey } from '../../../../i18n/lngKey';
import { useIsFocused } from '@react-navigation/native';
import { WWAnimatedView } from '../../../Components/atoms';
import CustomLoader from '../../../Components/CustomLoader';
import { Course } from '../../../../Types/TrainingType';

const AllCourse = () => {
  const { hp, wp } = useResponsive();
  const Colors = useColor();
  const { translate } = useTranslate();
  const styles = makeStyles(Colors, hp, wp);
  const navigation = useNavigation<NavigationProp>();
  const { hasNotch } = useSafeArea();
  const insets = useSafeAreaInsets();

  const access_token = useAppSelector(state => state.AuthSlice.TOKEN);
  const [refreshing, setRefreshing] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMoreData, setHasMoreData] = useState(true);
  const [pageLoading, setPageLoading] = useState(false);
  const isFocused = useIsFocused();

  useEffect(() => {
    if (isFocused) {
      setPageLoading(true);
      setTimeout(() => {
        setPageLoading(false);
      }, 100);
    }
  }, [isFocused]);

  const { fetchAllCourses, allCoursesPending } = useGetAllCourses(access_token);
  const allCourses = useAppSelector(state => state.TrainingSlice.courses);

  const onRefresh = async () => {
    setRefreshing(true);
    setCurrentPage(1);
    setHasMoreData(true);
    try {
      await fetchAllCourses({ page: 1, limit: 10 });
    } catch (error) {
      console.error('Refresh failed:', error);
    } finally {
      setRefreshing(false);
    }
  };

  const loadMoreData = async () => {
    if (loadingMore || !hasMoreData) return;

    setLoadingMore(true);
    const nextPage = currentPage + 1;
    try {
      await fetchAllCourses({ page: nextPage, limit: 10 });
      setCurrentPage(nextPage);
      // Check if we have more data (you might need to adjust this based on your API response)
      if (allCourses.length < nextPage * 10) {
        setHasMoreData(false);
      }
    } catch (error) {
      console.error('Load more failed:', error);
    } finally {
      setLoadingMore(false);
    }
  };

  useEffect(() => {
    fetchAllCourses({ page: 1, limit: 10 });
  }, []);

  const renderFooter = () => {
    if (!loadingMore) return null;
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color={Colors.default_001} />
      </View>
    );
  };

  return (
    <View
      style={[styles.container, { paddingTop: hasNotch() ? insets.top / 2 : 0 }]}>
      <StatusBar
        backgroundColor={Colors.secondary_050}
        barStyle="dark-content"
      />

      <BlankSpace height={Platform.OS === 'ios' ? hp(2) : hp(0)} />

      {pageLoading ? (
        <CustomLoader />
      ) : (
        <>
          <WWAnimatedView type="zoomIn">
            <CommonHeader
              title={translate(lngKey.AllCourses)}
              isBack
              mainContainerStyle={styles.headerStyle}
            />
          </WWAnimatedView>

          <BlankSpace height={Platform.OS === 'ios' ? hp(2) : hp(2)} />

          <FlatList
            data={allCourses}
            renderItem={({ item, index }: { item: Course, index: number }) => (
              <WWAnimatedView type="slideScale" duration={300} delay={index * 100}>
                <AllCourseCard
                  item={item}
                  onPress={() =>
                    navigation.navigate(Screens.TrainingDetailsScreen, {
                      courseId: item.course_id,
                    })
                  }
                  containerStyle={styles.cardStyle}
                />
              </WWAnimatedView>
            )}
            keyExtractor={item => item.course_id}
            contentContainerStyle={styles.listContainer}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                colors={[Colors.default_001]}
                tintColor={Colors.default_001}
              />
            }
            onEndReached={loadMoreData}
            onEndReachedThreshold={0.1}
            ListFooterComponent={renderFooter}
            ListEmptyComponent={
              !allCoursesPending ? (
                <View style={styles.emptyContainer}>
                  <CustomText
                    text={translate(lngKey.Nocoursesavailable)}
                    fontSize={textSize.small_4x}
                    fontFamily={FontsVariant.FigtreeMedium}
                    color={Colors.secondary_004}
                  />
                </View>
              ) : null
            }
          />
        </>
      )}
    </View>
  );
};

export default AllCourse;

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
    headerStyle: {
      backgroundColor: Colors.secondary_050,
    },
    listContainer: {
      paddingHorizontal: wp(4),
      paddingBottom: hp(20),
    },
    cardStyle: {
      marginBottom: wp(4),
    },
    loaderContainer: {
      paddingVertical: hp(2),
      alignItems: 'center',
    },
    emptyContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingVertical: hp(20),
    },
  });
