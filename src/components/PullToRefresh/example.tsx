import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import PullToRefresh from './index';
import { xmCarUIEle } from '../../utils/bigScreen';

// 模拟数据
const generateMockData = (count: number) => {
  return Array.from({ length: count }, (_, index) => ({
    id: `item-${index}`,
    title: `标题 ${index + 1}`,
    content: `这是第 ${index + 1} 个项目的内容，用于演示PullToRefresh组件。`
  }));
};

const PullToRefreshExample = () => {
  const [isFlatListMode, setIsFlatListMode] = useState(true);
  const [data, setData] = useState(generateMockData(20));
  const [refreshCount, setRefreshCount] = useState(0);
  const [enableRefresh, setEnableRefresh] = useState(true);

  // 模拟网络请求刷新数据
  const handleRefresh = async () => {
    console.log('开始刷新数据...');
    
    // 模拟网络延迟
    return new Promise<void>((resolve) => {
      setTimeout(() => {
        // 随机生成5-25条数据
        const newCount = Math.floor(Math.random() * 20) + 5;
        setData(generateMockData(newCount));
        setRefreshCount(prev => prev + 1);
        console.log(`刷新完成，更新了${newCount}条数据`);
        resolve();
      }, 1500); // 1.5秒延迟模拟网络请求
    });
  };

  // 渲染FlatList的每一项
  const renderItem = ({ item, index }: { item: any; index: number }) => {
    return (
      <View style={styles.itemContainer}>
        <Text style={styles.itemTitle}>{item.title}</Text>
        <Text style={styles.itemContent}>{item.content}</Text>
        <Text style={styles.itemIndex}>索引: {index}</Text>
      </View>
    );
  };

  // 切换显示模式
  const toggleMode = () => {
    setIsFlatListMode(!isFlatListMode);
  };

  // 切换是否启用下拉刷新
  const toggleRefresh = () => {
    setEnableRefresh(!enableRefresh);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>PullToRefresh 示例</Text>
        <Text style={styles.headerSubtitle}>已刷新次数: {refreshCount}</Text>
        <View style={styles.buttonContainer}>
          <TouchableOpacity style={styles.toggleButton} onPress={toggleMode}>
            <Text style={styles.toggleButtonText}>
              切换到{isFlatListMode ? 'ScrollView' : 'FlatList'}模式
            </Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.toggleButton, enableRefresh ? styles.enabledButton : styles.disabledButton]} 
            onPress={toggleRefresh}
          >
            <Text style={styles.toggleButtonText}>
              {enableRefresh ? '禁用下拉刷新' : '启用下拉刷新'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.contentContainer}>
        {isFlatListMode ? (
          // FlatList模式
          <PullToRefresh
            onRefresh={enableRefresh ? handleRefresh : undefined}
            data={data}
            renderItem={renderItem}
            keyExtractor={(item) => item.id}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>暂无数据</Text>
              </View>
            }
            ListFooterComponent={
              <View style={styles.footerContainer}>
                <Text style={styles.footerText}>-- 已经到底了 --</Text>
              </View>
            }
          />
        ) : (
          // ScrollView模式
          <PullToRefresh onRefresh={enableRefresh ? handleRefresh : undefined}>
            <ScrollView style={styles.scrollView}>
              <View style={styles.scrollContent}>
                <Text style={styles.scrollTitle}>ScrollView模式示例</Text>
                <Text style={styles.scrollDescription}>
                  这是使用ScrollView模式的PullToRefresh示例。
                  {enableRefresh ? '您可以下拉屏幕顶部来触发刷新操作。' : '当前已禁用下拉刷新功能。'}
                  在实际应用中，这种模式适合包含自定义复杂内容的场景。
                </Text>
                
                {data.map((item, index) => (
                  <View key={item.id} style={styles.scrollItem}>
                    <Text style={styles.scrollItemTitle}>{item.title}</Text>
                    <Text style={styles.scrollItemContent}>{item.content}</Text>
                  </View>
                ))}
                
                <View style={styles.footerContainer}>
                  <Text style={styles.footerText}>-- 已经到底了 --</Text>
                </View>
              </View>
            </ScrollView>
          </PullToRefresh>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    padding: xmCarUIEle(15),
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: xmCarUIEle(18),
    fontWeight: 'bold',
    marginBottom: xmCarUIEle(5),
  },
  headerSubtitle: {
    fontSize: xmCarUIEle(14),
    color: '#666',
    marginBottom: xmCarUIEle(10),
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  toggleButton: {
    backgroundColor: '#ff4f4f',
    paddingHorizontal: xmCarUIEle(15),
    paddingVertical: xmCarUIEle(8),
    borderRadius: xmCarUIEle(4),
    marginHorizontal: xmCarUIEle(5),
  },
  enabledButton: {
    backgroundColor: '#ff4f4f',
  },
  disabledButton: {
    backgroundColor: '#999',
  },
  toggleButtonText: {
    color: '#ffffff',
    fontSize: xmCarUIEle(14),
  },
  contentContainer: {
    flex: 1,
  },
  // FlatList模式样式
  itemContainer: {
    backgroundColor: '#ffffff',
    padding: xmCarUIEle(15),
    marginBottom: xmCarUIEle(10),
    marginHorizontal: xmCarUIEle(10),
    borderRadius: xmCarUIEle(8),
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  itemTitle: {
    fontSize: xmCarUIEle(16),
    fontWeight: 'bold',
    marginBottom: xmCarUIEle(5),
  },
  itemContent: {
    fontSize: xmCarUIEle(14),
    color: '#333',
    marginBottom: xmCarUIEle(5),
  },
  itemIndex: {
    fontSize: xmCarUIEle(12),
    color: '#888',
  },
  emptyContainer: {
    padding: xmCarUIEle(50),
    alignItems: 'center',
  },
  emptyText: {
    fontSize: xmCarUIEle(16),
    color: '#888',
  },
  footerContainer: {
    padding: xmCarUIEle(15),
    alignItems: 'center',
  },
  footerText: {
    fontSize: xmCarUIEle(14),
    color: '#888',
  },
  // ScrollView模式样式
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: xmCarUIEle(15),
  },
  scrollTitle: {
    fontSize: xmCarUIEle(20),
    fontWeight: 'bold',
    marginBottom: xmCarUIEle(10),
    textAlign: 'center',
  },
  scrollDescription: {
    fontSize: xmCarUIEle(14),
    color: '#333',
    lineHeight: xmCarUIEle(24),
    marginBottom: xmCarUIEle(20),
    backgroundColor: '#fff',
    padding: xmCarUIEle(15),
    borderRadius: xmCarUIEle(8),
  },
  scrollItem: {
    backgroundColor: '#ffffff',
    padding: xmCarUIEle(15),
    marginBottom: xmCarUIEle(10),
    borderRadius: xmCarUIEle(8),
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  scrollItemTitle: {
    fontSize: xmCarUIEle(16),
    fontWeight: 'bold',
    marginBottom: xmCarUIEle(5),
  },
  scrollItemContent: {
    fontSize: xmCarUIEle(14),
    color: '#333',
  },
});

export default PullToRefreshExample; 