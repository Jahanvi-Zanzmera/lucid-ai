import { DateRange } from "react-day-picker";

export interface DateRangePreset {
    label: string;
    value: number;
  }
  
  export const DATE_RANGE_PRESETS: DateRangePreset[] = [
    { label: 'Today', value: 0 },
    { label: 'Yesterday', value: -1 },
    { label: 'Last 3 days', value: -3 },
    { label: 'Last 7 days', value: -7 },
    { label: 'Last 15 days', value: -15 },
    { label: 'This month', value: -30 }, 
    { label: 'Last month', value: -60 }, 
  ];
  
  export type DateRangePresetValue = (typeof DATE_RANGE_PRESETS)[number]['value'];
  
  // Helper function to get date from preset
  export const getDateFromPreset = (preset: DateRangePresetValue): DateRange => {
    const now = new Date();
    let to = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
    let from: Date;
  
    switch (preset) {
      case 0: // Today
        from = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        break;
      case -1: // Yesterday
        from = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
        to.setDate(to.getDate() - 1);
        break;
      case -30: // This month
        from = new Date(now.getFullYear(), now.getMonth(), 1);
        break;
      case -60: // Last month
        from = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        to = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999);
        break;
      default: // For -3, -7, -15, and any other number of days
        from = new Date(now.getFullYear(), now.getMonth(), now.getDate() + preset);
    }
  
    return {from, to};
  };