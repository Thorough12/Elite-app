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
import { useGetPopularCourses } from '../../../../Utils/apiTrainingMethods';
import { useAppSelector } from '../../../../Adapter/Redux/Store/useAppSelector';
import { ActivityIndicator } from 'react-native';
import { BlankSpace } from '../../../Components/BlankSpace';
import { Course } from '../../../../Types/TrainingType';
import { useSafeArea } from '../../../../Adapter/SafeAreaView/useSafeArea';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const PopularCourses = () => {
    const { hp, wp } = useResponsive();
    const Colors = useColor();
    const styles = makeStyles(Colors, hp, wp);
    const navigation = useNavigation<NavigationProp>();
    const { hasNotch } = useSafeArea();
    const insets = useSafeAreaInsets();
    
    const access_token = useAppSelector((state) => state.AuthSlice.TOKEN);
    const [refreshing, setRefreshing] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [loadingMore, setLoadingMore] = useState(false);
    const [hasMoreData, setHasMoreData] = useState(true);
    const [totalPages, setTotalPages] = useState(1);

    // Debug logging for access token
    console.log('PopularCourses - access_token available:', !!access_token);
    console.log('PopularCourses - access_token length:', access_token?.length);

    const { getPopularCourses, popularCoursesPending } = useGetPopularCourses(access_token);
    const popularCourses = useAppSelector((state) => state.TrainingSlice.popularCourses?.courses || []);
    const popularCoursesData = useAppSelector((state) => state.TrainingSlice.popularCourses);

    // Debug logging
    console.log('PopularCourses - popularCoursesPending:', popularCoursesPending);
    console.log('PopularCourses - popularCourses:', popularCourses);
    console.log('PopularCourses - popularCourses length:', popularCourses.length);
    console.log('PopularCourses - popularCoursesData:', popularCoursesData);
    console.log('PopularCourses - currentPage:', currentPage);
    console.log('PopularCourses - totalPages:', totalPages);
    console.log('PopularCourses - hasMoreData:', hasMoreData);
    console.log('PopularCourses - loadingMore:', loadingMore);

    const onRefresh = async () => {
        setRefreshing(true);
        setCurrentPage(1);
        setHasMoreData(true);
        setTotalPages(1);
        try {
            console.log('PopularCourses - Fetching popular courses on refresh...');
            await getPopularCourses({ page: 1, limit: 10 });
        } catch (error) {
            console.error('Refresh failed:', error);
        } finally {
            setRefreshing(false);
        }
    };

    const loadMoreData = async () => {
        const currentTotalPages = popularCoursesData?.pagination?.total_pages || totalPages;
        if (loadingMore || !hasMoreData || currentPage >= currentTotalPages) return;

        setLoadingMore(true);
        const nextPage = currentPage + 1;
        try {
            console.log('PopularCourses - Loading more data, page:', nextPage, 'of', currentTotalPages);
            await getPopularCourses({ page: nextPage, limit: 10 });
            setCurrentPage(nextPage);

            // Update hasMoreData based on total pages
            if (nextPage >= currentTotalPages) {
                setHasMoreData(false);
            }
        } catch (error) {
            console.error('Load more failed:', error);
        } finally {
            setLoadingMore(false);
        }
    };

    useEffect(() => {
        console.log('PopularCourses - Initial useEffect - fetching popular courses...');
        if (access_token) {
            getPopularCourses({ page: 1, limit: 10 });
        }
    }, [access_token]);

    // Update totalPages when pagination data is available
    useEffect(() => {
        if (popularCoursesData?.pagination) {
            setTotalPages(popularCoursesData.pagination.total_pages);
            console.log('PopularCourses - Updated totalPages:', popularCoursesData.pagination.total_pages);
        }
    }, [popularCoursesData?.pagination]);

    return (
        <View style={[styles.container,{paddingTop: hasNotch() ? insets.top / 2 : 0}]}>
            <StatusBar
                backgroundColor={Colors.secondary_050}
                barStyle="dark-content"
            />

            <BlankSpace height={Platform.OS === 'ios' ? hp(2) : hp(0)} />

            <CommonHeader
                title="Popular Courses"
                isBack
                mainContainerStyle={styles.headerStyle}
            />

            <BlankSpace height={Platform.OS === 'ios' ? hp(2) : hp(2)} />

            <View style={styles.content}>
                <FlatList
                    data={popularCourses}
                    renderItem={({ item }: { item: Course }) => (
                        <TrainingCard hideProgressBar itemWidth={wp(95)} item={item} />
                    )}
                    keyExtractor={(item) => item.course_id}
                    onEndReached={loadMoreData}
                    onEndReachedThreshold={0.5}
                    showsVerticalScrollIndicator={false}
                    refreshControl={
                        <RefreshControl
                            refreshing={refreshing}
                            onRefresh={onRefresh}
                        />
                    }
                    ListFooterComponent={() =>
                        loadingMore ? (
                            <View style={styles.loaderContainer}>
                                <ActivityIndicator size="large" color={Colors.default_001} />
                            </View>
                        ) : !hasMoreData && popularCourses.length > 0 ? (
                            <View style={styles.loaderContainer}>
                                <CustomText
                                    text="No more courses to load"
                                    fontSize={textSize.small_4x}
                                    fontFamily={FontsVariant.FigtreeMedium}
                                    color={Colors.secondary_004}
                                />
                            </View>
                        ) : null
                    }
                    ListEmptyComponent={() =>
                        popularCoursesPending ? (
                            <View style={styles.emptyContainer}>
                                <ActivityIndicator size="large" color={Colors.default_001} />
                                <BlankSpace height={hp(2)} />
                                <CustomText
                                    text="Loading popular courses..."
                                    fontSize={textSize.small_4x}
                                    fontFamily={FontsVariant.FigtreeMedium}
                                    color={Colors.secondary_004}
                                />
                            </View>
                        ) : !popularCoursesPending && popularCourses.length === 0 ? (
                            <View style={styles.emptyContainer}>
                                <CustomText
                                    text="No popular courses available"
                                    fontSize={textSize.small_4x}
                                    fontFamily={FontsVariant.FigtreeMedium}
                                    color={Colors.secondary_004}
                                />
                            </View>
                        ) : null
                    }
                />
            </View>
        </View>
    );
};

export default PopularCourses;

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