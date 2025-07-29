import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import { useResponsive } from '../../../../Controller/Styles/useResponsive';
import { useColor } from '../../../../Model/Color/useColor';
import { useSize } from '../../../../Utils/useSize';
import { useAppSelector } from '../../../../Adapter/Redux/Store/useAppSelector';
import { useAppDispatch } from '../../../../Adapter/Redux/Store/useAppDispatch';
import CareGiverJobPostComp from '../../../Components/CareGiverJobPostComp';
import { BlankSpace } from '../../../Components/BlankSpace';
import { CustomPaginatedFlatList } from '../../../Components/CustomPaginatedFlatList';
import { useJobPostListGet } from '../../../../Utils/apiComplainsForm';
import { JobItem } from '../../../../Types/ComplainsFormType';

const JobPost = () => {
  const { wp, hp } = useResponsive();
  const Colors = useColor();
  const { getSize } = useSize();
  const dispatch = useAppDispatch();

  const token = useAppSelector(state => state.AuthSlice.TOKEN);
  const jobPostList = useAppSelector(state => state.NotificationSlice.POST_JOB_LIST?.jobs || []);
  const pagination = useAppSelector(state => state.NotificationSlice.POST_JOB_LIST?.pagination);

  const { fetchJobPostList, isFetchingComplainsList } = useJobPostListGet(token);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Initial Fetch
  useEffect(() => {
    fetchJobPostList({ page: 1, limit: 10 });
  }, []);

  const handleRefresh = () => {
    setIsRefreshing(true);
    fetchJobPostList({ page: 1, limit: 10 });
  };

  useEffect(() => {
    if (!isFetchingComplainsList && isRefreshing) {
      setIsRefreshing(false);
    }
  }, [isFetchingComplainsList, isRefreshing]);

  const handleLoadMore = () => {
    if (isFetchingComplainsList) return;
    if (pagination?.page && pagination.page < pagination.total_pages) {
      fetchJobPostList({ page: pagination.page + 1, limit: 10 });
    }
  };

  const renderItem = ({ item }: { item: JobItem }) => (
    <>
      <CareGiverJobPostComp data={item} cardWidth={wp(90)} />
      <BlankSpace height={hp(1.5)} />
    </>
  );
  return (
    <View style={{ flex: 1 }}>
      <BlankSpace height={hp(2)} />
      <CustomPaginatedFlatList
        data={jobPostList || []}
        renderItem={renderItem}
        keyExtractor={(item, index) => item.id || index.toString()}
        onRefresh={handleRefresh}
        isRefreshing={isRefreshing}
        onEndReached={handleLoadMore}
        isPaginating={isFetchingComplainsList && (pagination?.page ?? 1) > 1}
        isLoading={isFetchingComplainsList && jobPostList.length === 0}
        contentContainerStyle={{ paddingBottom: hp(45), alignItems: 'center' }}
      />
    </View>
  );
};

export default JobPost;
