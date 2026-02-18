import 'dart:convert';

class ApiError implements Exception {
  final String message;

  ApiError(this.message);

  @override
  String toString() => message;

  static ApiError fromResponse(String body, {String fallback = 'Ошибка запроса'}) {
    try {
      final obj = json.decode(body);
      if (obj is Map<String, dynamic>) {
        final msg = obj['message'];
        if (msg is String && msg.trim().isNotEmpty) return ApiError(msg);
        if (msg is List && msg.isNotEmpty) {
          return ApiError(msg.map((e) => e.toString()).join('\n'));
        }
      }
    } catch (_) {}
    return ApiError(fallback);
  }
}
