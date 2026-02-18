const String apiBaseUrl = String.fromEnvironment(
  'API_BASE_URL',
  defaultValue: 'http://127.0.0.1:3000',
);

// For physical device, set API_BASE_URL or replace default with your PC IP.
// Example: http://192.168.42.16:3000
