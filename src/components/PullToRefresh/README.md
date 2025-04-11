# PullToRefresh 下拉刷新组件

这是一个自定义的下拉刷新组件，可以用于任何需要下拉刷新功能的场景。支持包裹FlatList或自定义内容。

## 特性

- 支持FlatList数据渲染模式
- 支持自定义内容（children）模式
- 平滑的下拉动画与回弹效果
- 可自定义刷新指示器颜色和文本
- 智能的手势处理
- 可通过不提供刷新函数来禁用下拉刷新功能

## 使用方法

### 1. 基本用法 - 配合FlatList使用

```tsx
import PullToRefresh from '../components/PullToRefresh';
import { View, Text } from 'react-native';

const YourComponent = () => {
  // 处理刷新的函数，必须返回Promise
  const handleRefresh = async () => {
    try {
      // 执行数据刷新操作
      await fetchYourData();
    } catch (error) {
      console.log('刷新失败:', error);
    }
  };

  const renderItem = ({ item }) => {
    return (
      <View>
        <Text>{item.title}</Text>
      </View>
    );
  };

  return (
    <PullToRefresh
      onRefresh={handleRefresh}
      data={yourDataArray}
      renderItem={renderItem}
      keyExtractor={(item) => item.id.toString()}
    />
  );
};
```

### 2. 使用自定义内容（不使用FlatList）

```tsx
import PullToRefresh from '../components/PullToRefresh';
import { ScrollView, Text } from 'react-native';

const YourComponent = () => {
  const handleRefresh = async () => {
    // 执行刷新操作
    await someAsyncFunction();
  };

  return (
    <PullToRefresh onRefresh={handleRefresh}>
      <ScrollView>
        <Text>自定义内容</Text>
        <Text>更多内容...</Text>
      </ScrollView>
    </PullToRefresh>
  );
};
```

### 3. 禁用下拉刷新功能

```tsx
// 不提供onRefresh参数，即可禁用下拉刷新功能
<PullToRefresh
  data={yourDataArray}
  renderItem={renderItem}
  keyExtractor={(item) => item.id.toString()}
/>
```

### 4. 自定义样式和文本

```tsx
<PullToRefresh
  onRefresh={handleRefresh}
  data={yourDataArray}
  renderItem={renderItem}
  style={{ backgroundColor: '#f5f5f5' }}
  refreshHeaderColor="#ff0000"
  refreshTextColor="#333333"
  refreshText="下拉可以刷新"
  refreshingText="加载中..."
/>
```

## Props

| 属性 | 类型 | 是否必须 | 默认值 | 描述 |
|------|------|----------|--------|------|
| children | ReactNode | 否 | - | 自定义内容，与data/renderItem互斥 |
| onRefresh | () => Promise<void> | 否 | - | 刷新时的回调函数，必须返回Promise。不提供此参数将禁用下拉刷新功能 |
| data | any[] | 否 | - | 列表数据 |
| renderItem | ({ item, index }) => ReactNode | 否 | - | 渲染列表项的函数 |
| style | ViewStyle | 否 | - | 容器样式 |
| refreshHeaderColor | string | 否 | #FF4F4F | 刷新加载指示器颜色 |
| refreshTextColor | string | 否 | #666 | 刷新文本颜色 |
| refreshText | string | 否 | 下拉并释放即可刷新 | 下拉时显示的文本 |
| refreshingText | string | 否 | 正在刷新... | 刷新中显示的文本 |
| ListFooterComponent | ComponentType\|ReactElement | 否 | - | 列表底部组件 |
| ListEmptyComponent | ComponentType\|ReactElement | 否 | - | 列表为空时的组件 |
| keyExtractor | (item, index) => string | 否 | (item) => item.id | 为列表项生成key的函数 |
| flatListProps | Object | 否 | - | 传递给FlatList的其他props |

## 注意事项

1. `onRefresh` 必须返回一个Promise，以便组件知道何时完成刷新
2. 如果不提供 `onRefresh`，组件将禁用下拉刷新功能
3. 如果同时提供了 `children` 和 `data/renderItem`，将优先使用 `data/renderItem` 模式
4. 在严格模式下，建议为所有列表项提供准确的 `keyExtractor` 