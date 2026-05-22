const DEVICE_ID_KEY = "lalema.deviceId";

export const getOrCreateDeviceId = async (): Promise<string> => {
  const existing = window.localStorage.getItem(DEVICE_ID_KEY);
  if (existing) {
    return existing;
  }

  const deviceId = `web_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
  window.localStorage.setItem(DEVICE_ID_KEY, deviceId);
  return deviceId;
};
