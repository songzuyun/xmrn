import React from 'react';
import { View } from 'react-native';
import SearchAlbumComponent, { ActionButton } from './SearchAlbumComponent';
import OneKeyListenComponent, { ItemActionButton } from './OneKeyListenCompont';
import AiSearchComponent from './AiSearchComponent';
import type { Item } from '../index';

interface ContentComponentProps {
  contentType: 'album' | 'track' | 'aiSearch' | 'channelGenerating' | string;
  icon: any;
  title: string;
  albumItems: Item[];
  trackItems: Item[];
  aiSearchItems: Item[];
  albumActions: ActionButton[];
  trackActions: ItemActionButton[];
  aiSearchActions: ItemActionButton[];
  reply: string;
  onCancel?: () => void;
}

const ContentComponent: React.FC<ContentComponentProps> = ({
  contentType, icon, title,
  albumItems, trackItems, aiSearchItems,
  albumActions, trackActions, aiSearchActions,
  reply = '',
  onCancel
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
        reply={reply || ''}
        items={aiSearchItems}
        actions={aiSearchActions}
      />
    );
  }
  // 其它情况
  return <View style={{ flex: 1 }} />;
};

export default ContentComponent; 