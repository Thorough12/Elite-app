/* eslint-disable react/no-unstable-nested-components */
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
import TrainingCard from '../../../Components/Caregiver/TrainingCard';
import CommonHeader from '../../../Components/CommonHeader';
import { useNavigation } from '@react-navigation/native';
import { NavigationProp } from '../../../../Types/CommonTypes';
import { Screens } from '../../../../Adapter/Navigation/screenTypes';
import { useGetOngoingCourses } from '../../../../Utils/apiTrainingMethods';
import { useAppSelector } from '../../../../Adapter/Redux/Store/useAppSelector';
import { ActivityIndicator } from 'react-native';
import { BlankSpace } from '../../../Components/BlankSpace';
import { OngoingCourseDetails } from '../../../../Types/TrainingType';
import { useSafeArea } from '../../../../Adapter/SafeAreaView/useSafeArea';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslate } from '../../../../i18n/useTranslate';
import { lngKey } from '../../../../i18n/lngKey';
import { useIsFocused } from '@react-navigation/native';
import { WWAnimatedView } from '../../../Components/atoms';
import CustomLoader from '../../../Components/CustomLoader';

const OngoingCourses = () => {
  const { hp, wp } = useResponsive();
  const Colors = useColor();
  const styles = makeStyles(Colors, hp, wp);
  const navigation = useNavigation<NavigationProp>();
  const { hasNotch } = useSafeArea();
  const insets = useSafeAreaInsets();
  const { translate } = useTranslate();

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

  // Debug logging for access token
  console.log('OngoingCourses - access_token available:', !!access_token);
  console.log('OngoingCourses - access_token length:', access_token?.length);

  const { getOngoingCourses, ongoingCoursesPending } =
    useGetOngoingCourses(access_token);
  const ongoingCourses = useAppSelector(
    state => state.TrainingSlice.ongoingCourses?.courses || [],
  );

  // Debug logging
  console.log('OngoingCourses - ongoingCoursesPending:', ongoingCoursesPending);
  console.log('OngoingCourses - ongoingCourses:', ongoingCourses);
  console.log('OngoingCourses - ongoingCourses length:', ongoingCourses.length);

  const onRefresh = async () => {
    setRefreshing(true);
    setCurrentPage(1);
    setHasMoreData(true);
    try {
      console.log('OngoingCourses - Fetching ongoing courses on refresh...');
      await getOngoingCourses({ page: 1, limit: 10 });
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
      await getOngoingCourses({ page: nextPage, limit: 10 });
      setCurrentPage(nextPage);
      // Check if we have more data (you might need to adjust this based on your API response)
      if (ongoingCourses.length < nextPage * 10) {
        setHasMoreData(false);
      }
    } catch (error) {
      console.error('Load more failed:', error);
    } finally {
      setLoadingMore(false);
    }
  };

  useEffect(() => {

    if (access_token) {
      getOngoingCourses({ page: 1, limit: 10 });
    }
  }, [access_token]);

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
              title={translate(lngKey.OngoingCourses)}
              isBack
              mainContainerStyle={styles.headerStyle}
            />
          </WWAnimatedView>

          <BlankSpace height={Platform.OS === 'ios' ? hp(2) : hp(2)} />

          <View style={styles.content}>
            <FlatList
              data={ongoingCourses}
              renderItem={({ item, index }: { item: OngoingCourseDetails, index: number }) => (
                <WWAnimatedView type="slideScale" duration={300} delay={index * 100}>
                  <TrainingCard item={item} />
                </WWAnimatedView>
              )}
              keyExtractor={item => item.course.course_id}
              onEndReached={loadMoreData}
              showsVerticalScrollIndicator={false}
              onEndReachedThreshold={0.5}
              refreshControl={
                <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
              }
              ListFooterComponent={() =>
                loadingMore && (
                  <View style={styles.loaderContainer}>
                    <ActivityIndicator size="large" color={Colors.default_001} />
                  </View>
                )
              }
              ListEmptyComponent={() =>
                ongoingCoursesPending ? (
                  <View style={styles.emptyContainer}>
                    <ActivityIndicator size="large" color={Colors.default_001} />
                    <BlankSpace height={hp(2)} />
                    <CustomText
                      text={translate(lngKey.Loadingongoingcourses)}
                      fontSize={textSize.small_4x}
                      fontFamily={FontsVariant.FigtreeMedium}
                      color={Colors.secondary_004}
                    />
                  </View>
                ) : !ongoingCoursesPending && ongoingCourses.length === 0 ? (
                  <View style={styles.emptyContainer}>
                    <CustomText
                      text={translate(lngKey.Noongoingcoursesavailable)}
                      fontSize={textSize.small_4x}
                      fontFamily={FontsVariant.FigtreeMedium}
                      color={Colors.secondary_004}
                    />
                  </View>
                ) : null
              }
            />
          </View>
        </>
      )}
    </View>
  );
};

export default OngoingCourses;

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
    content: {
      flex: 1,
      paddingHorizontal: wp(4),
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
