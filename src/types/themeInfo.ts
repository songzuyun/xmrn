export type Theme = 'light' | 'dark'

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
}
