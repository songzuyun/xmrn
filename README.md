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
