import React from 'react';
import { View } from 'react-native';
import SearchAlbumComponent, { ActionButton } from './SearchAlbumComponent';
import OneKeyListenComponent, { ItemActionButton } from './OneKeyListenCompont';
import AiSearchComponent from './AiSearchComponent';
import type { Item } from '../index';

interface ContentComponentProps {
  contentType: 'album' | 'track' | 'aiSearch' | string;
  icon: any;
  title: string;
  albumItems: Item[];
  trackItems: Item[];
  aiSearchItems: Item[];
  albumActions: ActionButton[];
  trackActions: ItemActionButton[];
  aiSearchActions: ItemActionButton[];
}

const ContentComponent: React.FC<ContentComponentProps> = ({
  contentType, icon, title,
  albumItems, trackItems, aiSearchItems,
  albumActions, trackActions, aiSearchActions
}) => {
  if (contentType === 'album') {
    return (
      <SearchAlbumComponent
        icon={icon}
        title={title}
        items={albumItems}
        actions={albumActions}
      />
    );
  }
  if (contentType === 'track') {
    return (
      <OneKeyListenComponent
        icon={icon}
        title={title}
        items={trackItems}
        actions={trackActions}
      />
    );
  }
  if (contentType === 'aiSearch') {
    return (
      <AiSearchComponent
        icon={icon}
        title={title}
        info={
          "理财入门需要​​系统学习+实践​​，从底层逻辑到具体操作逐步掌握。以下是一份适合新手的​​零基础理财入门指南​​，涵盖核心概念、步骤和避坑建议，帮你少走弯路！\n明确目标，建立正确的金钱观​​​​：\n 短期（1年内）：比如存够3-6个月应急金。\n 中期（3-5年）：买房首付、教育基金。\n 长期（10年以上）：养老、财富增值。"
        }
        items={aiSearchItems}
        actions={aiSearchActions}
      />
    );
  }
  // 其它情况
  return <View style={{ flex: 1 }} />;
};

export default ContentComponent; 