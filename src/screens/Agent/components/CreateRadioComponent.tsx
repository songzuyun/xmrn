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
    <View style={[styles.container, { backgroundColor: theme.dialog_content_bg_color }]}>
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
        style={[styles.cancelBtn,{ backgroundColor: theme.dialog_content_bg_color }]}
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
    justifyContent: 'center',
    paddingHorizontal: xmCarUIHSpace(70),
  },
  contentBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: xmCarUIFix(8),
    padding: xmCarUIVSpace(24),
    marginBottom: xmCarUIVSpace(32),
  },
  iconBox: {
    width: xmCarUIFix(120),
    height: xmCarUIFix(120),
    // borderRadius: xmCarUIFix(8),
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: xmCarUIHSpace(10),
  },
  icon: {
    width: xmCarUIIcon(80),
    height: xmCarUIIcon(80),
  },
  title: {
    fontSize: xmCarUIShortFont(36),
    fontWeight: 'bold',
  },
  cancelBtn: {
    width: '40%',
    minWidth: xmCarUIFix(120),
    shadowColor: '#3146AC',
    borderRadius: xmCarUIFix(12),
    borderColor: '#666666',
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: xmCarUIVSpace(18),
  },
  cancelText: {
    fontSize: xmCarUIFont(28),
  },
});

export default CreateRadioComponent; 