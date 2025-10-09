/* eslint-disable react-native/no-inline-styles */
import {Image, StyleSheet, TouchableOpacity, View} from 'react-native';
import React, {useEffect, useState, useRef} from 'react';
import {useResponsive} from '../../../Controller/Styles/useResponsive';
// import {useColor} from '../../../Model/Color/useColor';
import {SizeType, useSize} from '../../../Utils/useSize';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {
  ScreenParamList,
  Screens,
} from '../../../Adapter/Navigation/screenTypes';
import CommonHeader from '../../Components/CommonHeader';
import {BlankSpace} from '../../Components/BlankSpace';
import {Button, ButtonVariant} from '../../Components/Button';
import Defaultbackground from '../../Components/Defaultbackground';
import {useGetServices} from '../../../Utils/ClientApi/Services';
import {useAppSelector} from '../../../Adapter/Redux/Store/useAppSelector';
import {useDebounce} from '../../../Utils/useDebouunc';
import {CustomPaginatedFlatList} from '../../Components/CustomPaginatedFlatList';
import {CustomImage} from '../../Components/CustomImage';
import {useColor} from '../../../Model/Color/useColor';
import {images} from '../../../Utils/ImagePath';
import {CustomText} from '../../Components/CustomText';
import {textSize} from '../../../Utils/textSize';
import {FontsVariant} from '../../../Utils/fontsVariant';
import {useAppDispatch} from '../../../Adapter/Redux/Store/useAppDispatch';
import {setCarePlanDetails} from '../../../Model/Client/dashboardSlice';
import {useTranslate} from '../../../i18n/useTranslate';
import {lngKey} from '../../../i18n/lngKey';

type Props = NativeStackScreenProps<ScreenParamList, Screens.CategoryListing>;
const CategoryListing = ({navigation}: Props): JSX.Element => {
  const {wp, hp} = useResponsive();
  const {getSize} = useSize();
  const Colors = useColor();
  const {translate} = useTranslate();
  const dispatch = useAppDispatch();
  //Redux
  const access_token = useAppSelector(state => state.AuthSlice.TOKEN);
  const carePlans = useAppSelector(state => state.DashboardSlice.CARE_PLAN);
  const carePlansDetails = useAppSelector(
    state => state.DashboardSlice.CAREPLAN_DETAILS,
  );
  //Api hooks
  const {
    fetchServices,
    isFetchingService,
    currentPageNumber: currentPageOfTheServices,
  } = useGetServices(access_token);

  //States
  const [searchText, setSearchText] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isFetchingMore, setIsFetchingMore] = useState(false);

  const {careplans: careServiceList, pagination} = carePlans;

  // Debounced search
  const debouncedSearchText = useDebounce(searchText, 500);

  // Only call API when debouncedSearchText changes (skip initial mount)
  const isFirstRender = useRef(true);
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    fetchServices({page: 1, limit: 10, service: debouncedSearchText || ''});
  }, [debouncedSearchText]);

  // Pagination helpers
  const hasMoreData = pagination?.total > careServiceList.length;
  const nextPage = pagination?.page ? pagination.page + 1 : 2;

  // Handlers
  const handleRefresh = () => {
    setIsRefreshing(true);
    fetchServices({page: 1, limit: 10, service: ''});
  };

  useEffect(() => {
    if (!isFetchingService && isRefreshing) {
      setIsRefreshing(false);
    }
  }, [isFetchingService, isRefreshing]);

  const handleEndReached = () => {
    if (!isFetchingMore && hasMoreData && !isRefreshing && !isFetchingService) {
      setIsFetchingMore(true);
      fetchServices({page: nextPage, limit: 10, service: searchText || ''});
      setIsFetchingMore(false);
    }
  };

  const renderHeader = () => {
    return (
      <CommonHeader
        title={translate(lngKey.AllTasks)}
        isBack={true}
        isSearch={true}
        onChangeText={setSearchText}
        value={searchText}
      />
    );
  };

  const renderButton = () => {
    return (
      <>
        <View
          style={{
            position: 'absolute',
            bottom: wp(3),
            alignSelf: 'center',
          }}>
          <Button
            titleSize={getSize(SizeType.small_4x)}
            height={hp(6.9)}
            width={wp(90)}
            title={translate(lngKey.Continue)}
            onPress={() => navigation.navigate(Screens.CaregiverListing)}
            variant={ButtonVariant.defaultBackground}
            isButtonDisabled={false}
          />
        </View>
      </>
    );
  };

  const styles = StyleSheet.create({
    itemContainer: {
      alignItems: 'center',
      width: wp(33),
      marginTop: hp(3.5),
    },
    imageContainer: {
      borderRadius: wp(6),
      borderWidth: wp(0.2),
      borderBottomColor: Colors.secondary_013,
      backgroundColor: Colors.secondary_001,
      justifyContent: 'center',
      borderColor: Colors.secondary_013,
      alignItems: 'center',
      shadowColor: Colors.default_001,
      elevation: 6,
      overflow: 'hidden',
    },
    selectedItem: {
      backgroundColor: Colors.default_001,
      borderWidth: wp(0.5),
      borderColor: Colors.default_001,
      borderRadius: wp(6),
      shadowColor: Colors.default_001,
      shadowOffset: {width: 0, height: 2},
      shadowOpacity: 0.2,
      shadowRadius: 4,
      // elevation: 8,
      transform: [{scale: 1.05}],
    },
    selectedText: {
      color: Colors.secondary_001,
    },
  });

  return (
    <Defaultbackground isFullWidthEnabled={true}>
      {renderHeader()}
      <View style={{flex: 1, width: '100%'}}>
        <CustomPaginatedFlatList
          showsVerticalScrollIndicator={false}
          numColumns={3}
          data={careServiceList || []}
          renderItem={({item}: {item: any}) => {
            const isSelected = item?.service_id == carePlansDetails?.service_id;
            return (
              <TouchableOpacity
              activeOpacity={0.8}
                onPress={() => {
                  dispatch(setCarePlanDetails(item));
                }}
                style={{paddingHorizontal: wp(0.2)}}>
                <View style={[styles.itemContainer]}>
                  <View style={[styles.imageContainer]}>
                    <View
                      style={[
                        {
                          width: wp(27),
                          height: wp(30),
                          backgroundColor: isSelected
                            ? Colors.default_001
                            : Colors.secondary_001,
                          justifyContent: 'center',
                          alignItems: 'center',
                        },
                        isSelected && styles.selectedItem,
                      ]}>
                        <View >
                      <Image
                        source={
                          item?.service_logo && item?.service_logo !== ''
                            ? {uri: item?.service_logo}
                            : images.defautService
                        }
                        style={{height:wp(10),width:wp(10), }}
                      
                        resizeMode="contain"
                        tintColor={isSelected ? Colors.secondary_001 :Colors.default_001}
                      />
                      </View>
                      <BlankSpace height={hp(1)} />
                      <CustomText
                        text={item.service_name}
                        fontSize={textSize.small_2xl}
                        fontFamily={FontsVariant.FigtreeMedium}
                        color={
                          isSelected
                            ? Colors.secondary_001
                            : Colors.secondary_014
                        }
                        style={[
                          {paddingHorizontal: 5},
                          isSelected
                            ? [{textAlign: 'center'}, styles.selectedText]
                            : {textAlign: 'center'},
                        ]}
                      />
                    </View>
                  </View>
                </View>
              </TouchableOpacity>
            );
          }}
          isLoading={isFetchingService && !isRefreshing}
          isRefreshing={isRefreshing}
          isPaginating={isFetchingMore}
          onRefresh={handleRefresh}
          onEndReached={handleEndReached}
        />
      </View>
      {renderButton()}
    </Defaultbackground>
  );
};

export default CategoryListing;
