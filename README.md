# 文档

## 项目介绍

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
// ...
;<Image source={icon_back} />
```

## 项目结构

```
/Users/xmly/xx
├── App.tsx // RN 项目的根组件，内部包含了对全屏、状态栏、暗黑模式、根组件懒加载等内容的设置。
├── README.md
├── babel.config.common.js // babel 配置文件，内部设置了对于@xmly/rn-sdk、@xmly/rn-components、@xmly/rn-utils二方库的按需引用。
├── babel.config.dev.js
├── babel.config.js // babel 配置文件，内部设置了babel-plugin-transform-strip-block插件的配置，用于剥离由特殊注释标签标记的代码块。
├── babel.config.prod.js
├── devQR.js // 生成调试入口二维码
├── imageProcessor.js // 按需引入图片脚本
├── index.js // RN 项目的 JS 入口文件
├── metro.config.js // RN 项目的打包配置文件
├── package.json // 项目清单，包含项目信息、运行脚本、配置、依赖包等。
├── src
|  ├── RootView.tsx // 根视图组件。包含错误边界、Redux、路由组件的嵌套结构。
|  ├── appImages // 存放图片引入文件，由yarn image脚本自动生成
|  ├── components // 存放公共组件
|  ├── constants // 存放公共常量
|  ├── context // 存放公共 context
|  ├── images // 存放图片资源文件，建议仅存放 3 倍图片来减小包大小
|  ├── models // 存放 rematch model
|  ├── router // 路由配置，包含路由结构、路由跳转参数类型配置等
|  ├── screens // 存放所有路由页面组件
|  ├── services // 存放服务端接口
|  ├── store.ts // rematch 配置文件
|  ├── types // 存放公共类型校验文件
|  └── utils // 存放公共方法、函数
├── tsconfig.json // TS 配置文件
└── yarn.lock // 依赖包的锁文件，包含每个依赖项的安装版本
```

## 打包

- 文档详见：http://xmly.work/rn/pages/aa965a/
