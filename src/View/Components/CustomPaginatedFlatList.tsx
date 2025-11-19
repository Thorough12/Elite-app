import React, { JSX } from 'react';
import {
  FlatList,
  ActivityIndicator,
  View,
  RefreshControl,
  StyleSheet,
  Text,
  NativeSyntheticEvent,
  NativeScrollEvent,
  StyleProp,
  ViewStyle,
} from 'react-native';
import { useColor } from '../../Model/Color/useColor';
import { useTranslate } from '../../i18n/useTranslate';
import { lngKey } from '../../i18n/lngKey';
import { getResponsiveValue, useResponsive } from '../../Controller/Styles/useResponsive';
import { textSize } from '../../Utils/textSize';

interface OnEndReachedInfo {
  distanceFromEnd: number;
}

interface CustomFlatListProps<T> {
  data: T[];
  renderItem: ({ item, index }: { item: T; index: number }) => JSX.Element;
  keyExtractor?: (item: T, index: number) => string;
  onRefresh?: () => void;
  onEndReached?: (info?: OnEndReachedInfo) => void;
  isLoading?: boolean;
  isRefreshing?: boolean;
  isPaginating?: boolean;
  contentContainerStyle?: StyleProp<ViewStyle>;
  ListEmptyComponent?: JSX.Element;
  showsVerticalScrollIndicator?: boolean;
  numColumns?: number;
  onScroll?: (event: NativeSyntheticEvent<NativeScrollEvent>) => void;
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
  const onEndReachedCalledDuringMomentum = React.useRef(false);
  // Fallback to old logic if isPaginating is not provided
  const showPaginating = typeof isPaginating === 'boolean'
    ? isPaginating
    : (isLoading && data?.length > 0);

  const showNoData =
    !isLoading && !isRefreshing && !showPaginating && data?.length === 0;

  const handleEndReached = React.useCallback(
    (info: OnEndReachedInfo = { distanceFromEnd: 0 }) => {
      if (onEndReachedCalledDuringMomentum.current) {
        return;
      }

      if (!isLoading && !showPaginating) {
        onEndReachedCalledDuringMomentum.current = true;
        onEndReached?.(info);
      }
    },
    [isLoading, showPaginating, onEndReached],
  );

  React.useEffect(() => {
    onEndReachedCalledDuringMomentum.current = false;
  }, [data]);

  if (isInitialLoading) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color={colors.default_001} />
      </View>
    );
  }

  return (
    <FlatList
      data={data}
      numColumns={numColumns}
      renderItem={renderItem}
      keyExtractor={keyExtractor ?? ((_, index) => index.toString())}
      contentContainerStyle={[contentContainerStyle]}
      showsVerticalScrollIndicator={showsVerticalScrollIndicator}
      onScroll={onScroll}
      scrollEventThrottle={16}
      refreshControl={
        onRefresh ? (
          <RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} />
        ) : undefined
      }
      onEndReached={handleEndReached}
      onEndReachedThreshold={0.2}
      onMomentumScrollBegin={() => {
        onEndReachedCalledDuringMomentum.current = false;
      }}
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
    fontSize: getResponsiveValue(textSize.small_4x, textSize.small_4x, textSize.large_1x, textSize.small_1x),
    color: '#888',
    textAlign: 'center',
  },
});
