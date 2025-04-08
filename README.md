# 文档

## 项目介绍

车载 rn 项目

## 路由

- 首页：tingcar://open?msg_type=rn_page&bundle=rn_car
- 二级页：tingcar://open?msg_type=rn_page&bundle=rn_car&title=${title}&cardid=${cardid}&cardSegmentId=${id}

## 安装

`yarn` 或 `npm install`

## 运行

### 启动项目

1. 运行 `npm start` 或 `yarn start`
2. 打开真机或模拟器，进入 RN 调试入口或扫码进行调试：

- 文档详见：http://xmly.work/rn/pages/b22b32/

### 自动生成按需引入图片 ts 文件

`yarn image`

添加并使用图片资源步骤：

1. 将图片资源文件放在 src/images/ 路径下
2. 运行脚本 yarn image，自动生成按需引入图片 ts 文件（放在了 src/appImages/ 路径下）
3. 在需要使用该图片资源的地方引入代码：

```tsx
import icon_back from '../appImages/icon_back'

return <Image source={icon_back} />
```

## 打包

- 文档详见：http://xmly.work/rn/pages/aa965a/

# 容器尺寸优化方案

## 背景

项目中多个组件需要获取容器的宽度和高度，之前是通过直接调用 `getContainerWidth()` 和 `getContainerHeight()` 函数来获取。这种方式导致在多个组件中重复调用，可能会影响性能。

## 解决方案

创建了 `ContainerSizeContext`，在应用最外层计算一次容器尺寸，其他组件通过 Context API 直接获取这些值。

## 如何使用

### 1. 导入 hook

```tsx
import { useContainerSize } from '../context/ContainerSizeContext';
```

### 2. 在组件中使用

```tsx
const YourComponent = () => {
  const { containerWidth, containerHeight, isLoading } = useContainerSize();
  
  // 使用 containerWidth 和 containerHeight
  return (
    <View style={{ width: containerWidth, height: containerHeight }}>
      {/* 组件内容 */}
    </View>
  );
};
```

### 3. 处理加载状态

如果需要处理加载状态，可以使用 `isLoading` 属性：

```tsx
const { containerWidth, containerHeight, isLoading } = useContainerSize();

if (isLoading) {
  return <LoadingComponent />;
}

// 正常渲染
```

## 迁移指南

要将现有组件从直接调用函数迁移到使用 Context：

1. 移除原有的 `getContainerWidth()` 和 `getContainerHeight()` 调用
2. 导入并使用 `useContainerSize` hook
3. 使用 `containerWidth` 和 `containerHeight` 值替代原有异步获取的值

### 示例：修改前

```tsx
useEffect(() => {
  const initLayout = async () => {
    const width = await getContainerWidth();
    const height = await getContainerHeight();
    // 使用 width 和 height
  };
  
  initLayout();
}, []);
```

### 示例：修改后

```tsx
const { containerWidth, containerHeight } = useContainerSize();

useEffect(() => {
  if (containerWidth && containerHeight) {
    // 使用 containerWidth 和 containerHeight
  }
}, [containerWidth, containerHeight]);
```

## 注意事项

- Context Provider 已在 App.tsx 中设置，无需再次添加
- 如果容器尺寸会动态变化（如屏幕旋转），Context 会自动更新，组件将收到新的尺寸值
