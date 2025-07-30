export interface popItemType {
  id: number;
  show_content_title: string;
  show_content_type: number;
  show_content_value: string;
  event_type: number;
  event_value: string;
  interval_duration: number;
  daily_max_count: number;
}

export interface popLocalItemType {
  id: number;
  lastShowTime: number;
  dailyShowCount: number;
}
