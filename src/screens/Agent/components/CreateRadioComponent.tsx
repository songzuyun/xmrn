import React, { useContext } from 'react';
import { View, StyleSheet, TouchableOpacity, Image } from 'react-native';
import GlobalText from '../../../components/GlobalText';
import { ThemeContext } from '../../../context/themeContext';
import { xmCarUIFix, xmCarUIFont, xmCarUIHSpace, xmCarUIIcon, xmCarUIShortFont, xmCarUIVSpace } from '../../../utils/bigScreen';

interface CreateRadioComponentProps {
  onCancel?: () => void;
}

const CreateRadioComponent: React.FC<CreateRadioComponentProps> = ({ onCancel }) => {
  const theme = useContext(ThemeContext);

  return (
    <View style={[styles.container, { backgroundColor: theme.agent_dialog_bg_color }]}>
      <View style={styles.contentBox}>
        <View style={styles.iconBox}>
          {/* TODO: 替换为正式icon资源 */}
          <Image
            source={require('../../../images/icon_create_radio.png')}
            style={styles.icon}
            resizeMode="contain"
          />
        </View>
        <GlobalText style={[styles.title, { color: theme.listColor }]}>频道生成中，请稍后...</GlobalText>
      </View>
      <TouchableOpacity
        style={[styles.cancelBtn, { backgroundColor: theme.agent_dialog_bg_color }]}
        activeOpacity={1}
        onPress={onCancel}
      >
        <GlobalText style={[styles.cancelText, { color: theme.listColor }]}>取消生成</GlobalText>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: xmCarUIHSpace(100),
  },
  contentBox: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: xmCarUIHSpace(20)
  },
  iconBox: {
    width: xmCarUIFix(120),
    height: xmCarUIFix(120),
    flexDirection: 'row',
    alignItems: 'center',
  },
  icon: {
    width: xmCarUIIcon(80),
    height: xmCarUIIcon(80),
  },
  title: {
   paddingRight:xmCarUIVSpace(20),
    fontSize: xmCarUIShortFont(36),
    fontWeight: '500',
  },
  cancelBtn: {
    width: '100%',
    minWidth: xmCarUIFix(120),
    borderRadius: xmCarUIFix(12),
    shadowColor: '#3146AC',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.18,
    shadowRadius: 20,
    elevation: 3, // Android阴影
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: xmCarUIVSpace(16),
  },
  cancelText: {
    fontSize: xmCarUIFont(28),
  },
});

export default CreateRadioComponent; 