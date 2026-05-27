export type AppVersionResponse = {
  currentVersion: string;
  latestVersion: string;
  minSupportedVersion: string;
  updateAvailable: boolean;
  forceUpdate: boolean;
  title: string;
  notes: string[];
  downloadUrl: string | null;
  checkedAt: string;
};

export type FeedbackRequest = {
  appVersion?: string;
  contact?: string;
  deviceId?: string;
  message: string;
  page?: string;
  platform?: string;
};

export type FeedbackResponse = {
  id: string;
  receivedAt: string;
  status: "received";
  message: string;
};
