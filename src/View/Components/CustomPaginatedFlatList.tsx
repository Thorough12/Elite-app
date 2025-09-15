import React from 'react';
import { FlatList, ActivityIndicator, View, RefreshControl, StyleSheet, Text } from 'react-native';
import { useColor } from '../../Model/Color/useColor';
import { useTranslate } from '../../i18n/useTranslate';
import { lngKey } from '../../i18n/lngKey';
import { useResponsive } from '../../Controller/Styles/useResponsive';

interface CustomFlatListProps<T> {
  data: T[];
  renderItem: ({ item, index }: { item: any; index: number }) => JSX.Element;
  keyExtractor?: (item: T, index: number) => string;
  onRefresh?: () => void;
  onEndReached?: () => void;
  isLoading?: boolean;
  isRefreshing?: boolean;
  isPaginating?: boolean;
  contentContainerStyle?: any;
  ListEmptyComponent?: JSX.Element;
  showsVerticalScrollIndicator?: boolean
  numColumns?: number
  onScroll?: () => void
  ListHeaderComponent?: React.ReactElement | null;
}

export function CustomPaginatedFlatList<T>({
  data,
  renderItem,
  keyExtractor,
  onRefresh,
  onEndReached,
  isLoading = false,
  isRefreshing = false,
  isPaginating,
  contentContainerStyle,
  ListEmptyComponent,
  showsVerticalScrollIndicator = false,
  numColumns,
  onScroll,
  ListHeaderComponent
}: CustomFlatListProps<T>) {

  const colors = useColor()
  const {translate}=useTranslate();
  const { wp, hp } = useResponsive();
  const styles = makeStyles(hp, wp);
  const isInitialLoading = isLoading && data?.length === 0;
  // Fallback to old logic if isPaginating is not provided
  const showPaginating = typeof isPaginating === 'boolean'
    ? isPaginating
    : (isLoading && data?.length > 0);

  const showNoData =
    !isLoading && !isRefreshing && !showPaginating && data?.length === 0;

  if (isInitialLoading) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color={colors.default_001} />
      </View>
    );
  }

  return (
    <FlatList
      onScroll={onScroll}
      data={data}
      numColumns={numColumns}
      renderItem={renderItem}
      keyExtractor={keyExtractor ?? ((_, index) => index.toString())}
      contentContainerStyle={contentContainerStyle}
      showsVerticalScrollIndicator={showsVerticalScrollIndicator}
      refreshControl={
        onRefresh ? (
          <RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} />
        ) : undefined
      }
      onEndReached={onEndReached}
      onEndReachedThreshold={0.5}
      ListHeaderComponent={ListHeaderComponent}
      ListFooterComponent={
        showPaginating ? (
          <View style={styles.footerLoader}>
            <ActivityIndicator size="small" color={colors.default_001} />
          </View>
        ) : null
      }
      ListEmptyComponent={
        showNoData ? (
          ListEmptyComponent || (
            <View style={styles.emptyContainer}>
              <ActivityIndicator style={{ opacity: 0 }} />
              {/* To keep vertical centering if needed */}
              <View>
                <Text style={styles.emptyText}>{translate(lngKey.NoDataFound)}</Text>
              </View>
            </View>
          )
        ) : null
      }
    />
  );
}

const makeStyles = (
  hp: (i: number) => number,
  wp: (i: number) => number,
) =>
  StyleSheet.create({
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    minHeight:hp(10)
  },
  footerLoader: {
    paddingVertical: 16,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 16,
    color: '#888',
    textAlign: 'center',
  },
});
