import React from 'react';
import { View } from 'react-native';
import SearchAlbumComponent, { ActionButton } from './SearchAlbumComponent';
import OneKeyListenComponent, { ItemActionButton } from './OneKeyListenCompont';
import AiSearchComponent from './AiSearchComponent';
import type { Item } from '../index';

interface ContentComponentProps {
  contentType: 'searchAlbum' | 'oneKeyListen' | 'aiSearch' | string;
  icon: any;
  title: string;
  albumItems: Item[];
  trackItems: Item[];
  aiSearchItems: Item[];
  albumActions: ActionButton[];
  trackActions: ItemActionButton[];
  aiSearchActions: ItemActionButton[];
  reply: string;
  onItemPress?: (item: Item) => void;
  onCancel?: () => void;
}

const ContentComponent: React.FC<ContentComponentProps> = ({
  contentType, icon, title,
  albumItems, trackItems, aiSearchItems,
  albumActions, trackActions, aiSearchActions,
  reply = '',
  onCancel,
  onItemPress
}) => {
  if (contentType === 'searchAlbum') {
    return (
      <SearchAlbumComponent
        icon={icon}
        title={title}
        items={albumItems}
        actions={albumActions}
        onItemPress={onItemPress}
      />
    );
  }
  if (contentType === 'oneKeyListen') {
    return (
      <OneKeyListenComponent
        icon={icon}
        title={title}
        items={trackItems}
        actions={trackActions}
        onItemPress={onItemPress}
      />
    );
  }
  if (contentType === 'aiSearch') {
    return (
      <AiSearchComponent
        icon={icon}
        title={title}
        reply={reply || ''}
        items={aiSearchItems}
        actions={aiSearchActions}
        onItemPress={onItemPress}
      />
    );
  }
  // 其它情况
  return null;
};

export default ContentComponent; 