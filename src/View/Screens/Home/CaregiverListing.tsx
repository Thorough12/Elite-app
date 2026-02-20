/* eslint-disable @typescript-eslint/no-unused-vars */
import {
  Animated,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import React, { useEffect, useRef, useState } from 'react';
import { useResponsive } from '../../../Controller/Styles/useResponsive';
import { useColor } from '../../../Model/Color/useColor';
import { useSize } from '../../../Utils/useSize';
import Defaultbackground from '../../Components/Defaultbackground';
import CommonHeader from '../../Components/CommonHeader';
import { CustomText } from '../../Components/CustomText';
import { FontsVariant } from '../../../Utils/fontsVariant';
import { textSize } from '../../../Utils/textSize';
import { FilterData } from '../../Components/Const';
import { BlankSpace } from '../../Components/BlankSpace';
import CategoryListing from './CategoryListing';
import { useScrollVisibility } from '../../../Utils/useScrollVisibility';
import { CustomPaginatedFlatList } from '../../Components/CustomPaginatedFlatList';
import { useAppSelector } from '../../../Adapter/Redux/Store/useAppSelector';
import { CaregiverCardForClient } from '../../Components/CaregiverCardForClient';
import { useAppDispatch } from '../../../Adapter/Redux/Store/useAppDispatch';
import { setTheCaregiverId } from '../../../Model/Client/dashboardSlice';
import { CareGiverData, CaregiverProfile } from '../../../Types/ClientTypes';
import { Screens } from '../../../Adapter/Navigation/screenTypes';
import { useNavigation } from '@react-navigation/native';
import { CarePlan, NavigationTypes } from '../../../Types/CommonTypes';
import { useDebounce } from '../../../Utils/useDebouunc';
import { useGetCaregiver } from '../../../Utils/ClientApi/Caregiver';
import { colorLog } from '../../../Utils/colorLog';
import { useTranslate } from '../../../i18n/useTranslate';
import { lngKey } from '../../../i18n/lngKey';

const CaregiverListing = () => {
  const { wp, hp } = useResponsive();
  const Colors = useColor();
  const { getSize } = useSize();
  const { translate } = useTranslate();
  const dispatch = useAppDispatch();
  const navigation = useNavigation<NavigationTypes>();

  //Redux
  const access_token = useAppSelector(state => state.AuthSlice.TOKEN);
  const caregiverData = useAppSelector(state => state.DashboardSlice.CAREGIVER);
  const carePlans = useAppSelector(state => state.DashboardSlice.CARE_PLAN);
  const carePlansDetails = useAppSelector(
    state => state.DashboardSlice.CAREPLAN_DETAILS,
  );

  //usestate
  const [SelectedValue, setSelectedValue] = useState<CarePlan | null>(
    carePlansDetails || { service_name: 'All', service_id: 1 },
  );
  const [searchText, setSearchText] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isFetchingMore, setIsFetchingMore] = useState(false);

  //De-structure
  const { caregivers: caregiversList, pagination: paginationOfCaregiver } =
    caregiverData;
  const {
    fetchCaregiver,
    isFetchingCaregiver,
    currentPageNumber: currentPageOfTheCaregiver,
  } = useGetCaregiver(access_token);

  //Hooks
  const { handleScroll, getAnimatedStyle } = useScrollVisibility();
  const debouncedSearchText = useDebounce(searchText, 500);

  const getCaregiverParams = (page = 1) => ({
    page,
    limit: 10,
    name: debouncedSearchText,
    service_id:
      SelectedValue?.service_name === 'All'
        ? ''
        : SelectedValue?.service_id || '',
  });

  const isFirstRender = useRef(true);

  useEffect(() => {
    colorLog.green('call the use effect.........');
    // if (isFirstRender.current) {
    //   isFirstRender.current = false;
    //   return;
    // }
    fetchCaregiver(getCaregiverParams());
  }, [debouncedSearchText, SelectedValue, carePlansDetails]);

  useEffect(() => {
    if (!isFetchingCaregiver && isRefreshing) {
      setIsRefreshing(false);
    }
  }, [isFetchingCaregiver, isRefreshing]);

  // Pagination helpers
  const hasMoreData = paginationOfCaregiver?.total > caregiversList?.length;
  const nextPage = paginationOfCaregiver?.page
    ? paginationOfCaregiver.page + 1
    : 2;

  // Handlers
  const handleRefresh = () => {
    setIsRefreshing(true);
    fetchCaregiver(getCaregiverParams(1));
  };

  const handleEndReached = () => {
    if (
      !isFetchingMore &&
      hasMoreData &&
      !isRefreshing &&
      !isFetchingCaregiver
    ) {
      setIsFetchingMore(true);
      fetchCaregiver(getCaregiverParams(nextPage));
      setIsFetchingMore(false);
    }
  };

  const renderHeader = () => {
    return (
      <>
        <CommonHeader
          title={translate(lngKey.Caregiverlisting)}
          isBack={true}
          isSearch={true}
          onChangeText={setSearchText}
          value={searchText}
        />
      </>
    );
  };
  const renderFilterCategory = () => {
    return (
      <Animated.View style={getAnimatedStyle()}>
        <View style={{ height: hp(6), marginLeft: wp(1) }}>
          <FlatList
            showsHorizontalScrollIndicator={false}
            data={[
              { service_name: 'All', service_id: 1 },
              ...carePlans?.careplans,
            ]}
            horizontal
            renderItem={({ item, index }) => {
              const isSelected = SelectedValue?.service_id === item?.service_id;

              return (
                <>
                  <TouchableOpacity
                    onPress={() => setSelectedValue(item)}
                    style={{
                      marginLeft: wp(3),
                      borderWidth: wp(0.3),
                      backgroundColor: isSelected
                        ? Colors.default_001
                        : 'transparent',
                      borderRadius: wp(10),
                      marginRight: index === FilterData.length - 1 ? wp(5) : 0,
                      height: wp(8),
                      alignItems: 'center',
                      justifyContent: 'center',
                      borderColor: Colors.secondary_013,
                      paddingHorizontal: 15,
                    }}>
                    <CustomText
                      text={item?.service_name}
                      fontFamily={FontsVariant.FigtreeMedium}
                      fontSize={textSize.small_2xl}
                      color={
                        isSelected ? Colors.secondary_001 : Colors.secondary_003
                      }
                    />
                  </TouchableOpacity>
                </>
              );
            }}
          />
        </View>
      </Animated.View>
    );
  };

  return (
    <Defaultbackground isFullWidthEnabled={true}>
      {renderHeader()}
      <BlankSpace height={hp(1)} />
      {renderFilterCategory()}
      {/* <CaregiverListComp onScroll={handleScroll} /> */}

      <View style={{ alignSelf: 'center' }}>
        <CustomPaginatedFlatList
          onScroll={handleScroll}
          contentContainerStyle={{ paddingBottom: hp(35) }}
          showsVerticalScrollIndicator={false}
          data={caregiversList}
          renderItem={({ item }: { item: CaregiverProfile }) => {
            return (
              <>
                <CaregiverCardForClient
                  onPress={() => {
                    dispatch(setTheCaregiverId(item?.others?.profile_id));
                    navigation.navigate(Screens.CaregiverAboutDetails);
                  }}
                  item={item}
                />
                <BlankSpace height={hp(1.5)} />
              </>
            );
          }}
          isLoading={isFetchingCaregiver && !isRefreshing}
          isRefreshing={isRefreshing}
          isPaginating={isFetchingMore}
          onRefresh={handleRefresh}
          onEndReached={handleEndReached}
        />
      </View>
    </Defaultbackground>
  );
};

export default CaregiverListing;
