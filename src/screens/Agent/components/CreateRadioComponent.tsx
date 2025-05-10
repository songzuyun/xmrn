import React, { useContext } from 'react';
import { View, StyleSheet, TouchableOpacity, Image } from 'react-native';
import GlobalText from '../../../components/GlobalText';
import { ThemeContext } from '../../../context/themeContext';

interface CreateRadioComponentProps {
  onCancel?: () => void;
}

const CreateRadioComponent: React.FC<CreateRadioComponentProps> = ({ onCancel }) => {
  const theme = useContext(ThemeContext);

  return (
    <View style={[styles.container, { backgroundColor: '#FFFFFF' }]}>
      <View style={styles.contentBox}>
        <View style={styles.iconBox}>
          {/* TODO: 替换为正式icon资源 */}
          <Image
            source={require('../../../images/icon_create_radio.png')}
            style={styles.icon}
            resizeMode="contain"
          />
        </View>
        <GlobalText style={[styles.title, { color: '#393942' }]}>频道生成中，请稍后...</GlobalText>
      </View>
      <TouchableOpacity
        style={[styles.cancelBtn]}
        activeOpacity={1}
        onPress={onCancel}
      >
        <GlobalText style={[styles.cancelText, { color: '#444444' }]}>取消生成</GlobalText>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  contentBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 8,
    padding: 24,
    marginBottom: 32,
  },
  iconBox: {
    width: 80,
    height: 80,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 24,
  },
  icon: {
    width: 56,
    height: 56,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
  },
  cancelBtn: {
    width: '40%',
    minWidth: 120,
    shadowColor: '#3146AC',
    borderRadius: 12,
    borderColor: '#666666',
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
  },
  cancelText: {
    fontSize: 28,
  },
});

export default CreateRadioComponent; 