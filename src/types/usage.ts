export interface UsageDetail {
  modelCode: string;
  usage: number;
}

export interface LimitItem {
  type: "TIME_LIMIT" | "TOKENS_LIMIT";
  unit: number;
  number: number;
  usage: number;
  currentValue: number;
  remaining: number;
  percentage: number;
  nextResetTime: number;
  usageDetails: UsageDetail[];
}

export interface UsageData {
  limits: LimitItem[];
  level: string;
}

export interface UsageResponse {
  code: number;
  msg: string;
  data: UsageData;
  success: boolean;
}
