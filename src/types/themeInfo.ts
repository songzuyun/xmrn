// export type Theme = 'light' | 'dark'

export interface ThemeItem {
  light: ThemeStyle
  dark: ThemeStyle
}

export interface ThemeStyle {
  bg_color: string
  tab_active_title_color: string
  tab_title_color: string
  tab_icon_color: string
  module_title_color: string
  item_title_color: string
  cover_mask_color: string
  my_tab_tool_bg_color: string
  my_tab_info_bg_color: string
  all_category_item_bg_color: string
  all_category_item_label_color: string
  my_tab_user_name_color: string
  my_tab_user_sub_name_color: string
  banner_card_bg_color: string
  banner_card_vip_title_color: string
  banner_card_common_title_color: string
  banner_card_vip_sub_title_color: string
  banner_card_common_sub_title_color: string
  album_page_title_color: string
  album_page_sub_title_color: string
  exit_login_bg_color: string
  login_btn_bg_color: string
  vip_renew_btn_bg_color_1: string
  vip_renew_btn_bg_color_2: string
  vip_renew_btn_bg_color_3_start: string
  vip_renew_btn_bg_color_3_middle: string
  vip_renew_btn_bg_color_3_end: string
  scene_listen_item_bg_color: string

  //弹窗相关
  dialog_mask_color: string
  dialog_content_bg_color: string
  dialog_setting_item_color: string
  dialog_speed_track_color: string
  dialog_button_color: string
  slider_active_color: string
  slider_inactive_color: string
  slider_thumb_color: string

  // 新增主题色系
  titleColor: string         // 大标题、底部导航选中图标、线性icon
  listColor: string          // 一级文字
  textColor: string          // 二级文字
  mediumTextColor: string    // 辅助文字、标签栏未选中图标、线性icon
  regularTextColor: string   // 次要信息
  lightTextColor: string     // 弱文字
  thinTextColor: string      // 空文本、占位符文本、禁用按钮
}
