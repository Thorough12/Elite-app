import React from 'react';
import { FlatList, ActivityIndicator, View, RefreshControl, StyleSheet } from 'react-native';

interface CustomFlatListProps<T> {
  data: T[];
  renderItem: ({ item, index }: { item: T; index: number }) => JSX.Element;
  keyExtractor?: (item: T, index: number) => string;
  onRefresh?: () => void;
  onEndReached?: () => void;
  isLoading?: boolean;
  isRefreshing?: boolean;
  contentContainerStyle?: any;
  ListEmptyComponent?: JSX.Element;
}

export function CustomPaginatedFlatList<T>({
  data,
  renderItem,
  keyExtractor,
  onRefresh,
  onEndReached,
  isLoading = false,
  isRefreshing = false,
  contentContainerStyle,
  ListEmptyComponent,
}: CustomFlatListProps<T>) {
  const isInitialLoading = isLoading && data.length === 0;
  const isPaginating = isLoading && data.length > 0;

  if (isInitialLoading) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color="#007bff" />
      </View>
    );
  }

  return (
    <FlatList
      data={data}
      renderItem={renderItem}
      keyExtractor={keyExtractor ?? ((_, index) => index.toString())}
      contentContainerStyle={contentContainerStyle}
      showsVerticalScrollIndicator={false}
      refreshControl={
        onRefresh ? (
          <RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} />
        ) : undefined
      }
      onEndReached={onEndReached}
      onEndReachedThreshold={0.5}
      ListFooterComponent={
        isPaginating ? (
          <View style={styles.footerLoader}>
            <ActivityIndicator size="small" color="#007bff" />
          </View>
        ) : null
      }
      ListEmptyComponent={ListEmptyComponent}
    />
  );
}

const styles = StyleSheet.create({
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  footerLoader: {
    paddingVertical: 16,
  },
});
