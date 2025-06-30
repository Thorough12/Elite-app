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
import { useNavigation, useRoute } from '@react-navigation/native';
import { NavigationProp } from '../../../../Types/CommonTypes';
import { Screens } from '../../../../Adapter/Navigation/screenTypes';
import { useSearchCourses } from '../../../../Utils/apiTrainingMethods';
import { useAppSelector } from '../../../../Adapter/Redux/Store/useAppSelector';
import { useAppDispatch } from '../../../../Adapter/Redux/Store/useAppDispatch';
import { ActivityIndicator } from 'react-native';
import { BlankSpace } from '../../../Components/BlankSpace';
import { clearSearchResults } from '../../../../Model/TrainingModule/trainingSlice';

const SearchResults = () => {
    const { hp, wp } = useResponsive();
    const Colors = useColor();
    const styles = makeStyles(Colors, hp, wp);
    const navigation = useNavigation<NavigationProp>();
    const route = useRoute();
    const dispatch = useAppDispatch();

    // Get search parameters from route
    const { searchText, selectedCategory } = route.params as { searchText: string; selectedCategory: string };

    const access_token = useAppSelector((state) => state.AuthSlice.TOKEN);
    const [refreshing, setRefreshing] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [loadingMore, setLoadingMore] = useState(false);
    const [hasMoreData, setHasMoreData] = useState(true);

    const { searchCourses, searchCoursesPending } = useSearchCourses(access_token);
    const searchResults = useAppSelector((state) => state.TrainingSlice.searchResults);

    const onRefresh = async () => {
        setRefreshing(true);
        setCurrentPage(1);
        setHasMoreData(true);
        // Clear previous data
        dispatch(clearSearchResults());
        try {
            await searchCourses({
                page: 1,
                limit: 10,
                course_category: selectedCategory === 'All' ? undefined : selectedCategory,
                name: searchText
            });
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
            await searchCourses({
                page: 1,
                limit: 20,
                course_category: selectedCategory === 'All' ? undefined : selectedCategory,
                name: searchText
            });
            setCurrentPage(nextPage);
            // Check if we have more data
            if (searchResults.length < nextPage * 10) {
                setHasMoreData(false);
            }
        } catch (error) {
            console.error('Load more failed:', error);
        } finally {
            setLoadingMore(false);
        }
    };

    useEffect(() => {
        // Clear previous data when component mounts or search parameters change
        dispatch(clearSearchResults());
        setCurrentPage(1);
        setHasMoreData(true);

        searchCourses({
            page: 1,
            limit: 20,
            course_category: selectedCategory === 'All' ? undefined : selectedCategory,
            name: searchText
        });
    }, [searchText, selectedCategory]);

    const renderFooter = () => {
        if (!loadingMore) return null;
        return (
            <View style={styles.loaderContainer}>
                <ActivityIndicator size="large" color={Colors.default_001} />
            </View>
        );
    };

    return (
        <View style={styles.container}>
            <StatusBar
                backgroundColor={Colors.secondary_050}
                barStyle="dark-content"
            />

            <BlankSpace height={Platform.OS === 'ios' ? hp(2) : hp(0)} />

            <CommonHeader
                title={`Search Results for "${searchText}"`}
                isBack
                mainContainerStyle={styles.headerStyle}
            />

            <BlankSpace height={Platform.OS === 'ios' ? hp(2) : hp(2)} />

            <FlatList
                data={searchResults}
                renderItem={({ item }) => (
                    <AllCourseCard
                        item={item}
                        onPress={() => navigation.navigate(Screens.TrainingDetailsScreen, { courseId: item.course_id })}
                        containerStyle={styles.cardStyle}
                    />
                )}
                keyExtractor={(item) => item.course_id}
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
                    !searchCoursesPending ? (
                        <View style={styles.emptyContainer}>
                            <CustomText
                                text={`No courses found for "${searchText}" in ${selectedCategory}`}
                                fontSize={textSize.small_4x}
                                fontFamily={FontsVariant.FigtreeMedium}
                                color={Colors.secondary_004}
                            />
                        </View>
                    ) : null
                }
            />
        </View>
    );
};

export default SearchResults;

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