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

  // 搜索组件特定颜色
  search_header_text_color: string
  search_bar_bg_color: string
  search_input_text_color: string
  search_placeholder_color: string
  search_icon_color: string
  search_clear_icon_color: string
  search_suggestions_bg_color: string
  search_suggestions_text_color: string
  search_suggestions_highlight_color: string
  search_suggestions_separator_color: string
  search_tag_bg_color: string
  search_tag_text_color: string
  search_play_count_color: string
  search_play_count_icon_color: string
  search_empty_text_color: string
  search_item_title_color: string
  search_item_subtitle_color: string
  search_tab_selected_color: string
  search_tab_unselected_color: string
  search_icon_bg_color: string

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
  headerIconColor: string

  // AI频道相关颜色
  aichannel_banner_item_bg_color: string
  aichannel_player_leftseciton_bg_color: string
  aichannel_player_rightseciton_bg_color: string
  aichannel_player_banner_title_color: string
  aichannel_player_banner_subtitle_color: string
  aichannel_player_list_number_color: string
  aichannel_player_list_title_color: string
  aichannel_player_overlay_bg_color: string
  aichannel_player_channel_list_text_color: string
  aichannel_subscribe_dialog_bg_color: string
  //agent弹窗相关
  agent_dialog_bg_color: string,
  agent_dialog_btn_color:string,
  agent_dialog_card_bg_color:string,
  agent_dialog_superscript_bg_color:string
  agent_dialog_text_color:string,

  select_tab_bg_color: string
  select_tab_btn_color: string
  select_tab_active_btn_color: string
  select_tab_title_color: string
  select_tab_active_title_color: string
  album_title_color: string
  album_subtitle_color: string
  album_info_color: string
  rank_group_bg_color: string
  rank_index_head_color: string
  rank_index_tail_color: string
  album_detail_header_bg_color: string
  album_detail_content_bg_color: string
  agent_dialog_recommendText_bg_color:string
}
