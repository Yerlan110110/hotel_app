import 'dart:convert';
import 'dart:io';
import 'dart:async';
import 'package:http/http.dart' as http;
import 'api_config.dart';
import 'token_storage.dart';
import 'api_error.dart';

class ApiService {
  ApiService._();
  static final ApiService instance = ApiService._();

  final http.Client _client = http.Client();

  Uri _uri(String path, [Map<String, String>? query]) {
    final base = apiBaseUrl.endsWith('/')
        ? apiBaseUrl.substring(0, apiBaseUrl.length - 1)
        : apiBaseUrl;
    return Uri.parse('$base$path').replace(queryParameters: query);
  }

  Future<Map<String, dynamic>> _post(String path, Map<String, dynamic> body,
      {bool auth = false}) async {
    final headers = <String, String>{
      'Content-Type': 'application/json',
    };
    if (auth) {
      final token = await TokenStorage.getAccessToken();
      if (token != null) headers['Authorization'] = 'Bearer $token';
    }
    http.Response res;
    try {
      res = await _client
          .post(_uri(path), headers: headers, body: json.encode(body))
          .timeout(const Duration(seconds: 15));
    } on http.ClientException {
      throw ApiError('Сервер недоступен. Проверьте адрес API и сеть.');
    } on SocketException {
      throw ApiError('Сервер недоступен. Проверьте адрес API и сеть.');
    } on HttpException {
      throw ApiError('Сервер недоступен. Проверьте адрес API и сеть.');
    } on TimeoutException {
      throw ApiError('Сервер не отвечает. Попробуйте позже.');
    }
    if (res.statusCode >= 200 && res.statusCode < 300) {
      return json.decode(res.body);
    }
    throw ApiError.fromResponse(res.body, fallback: 'Ошибка запроса');
  }

  Future<Map<String, dynamic>> _put(String path, Map<String, dynamic> body,
      {bool auth = false}) async {
    final headers = <String, String>{
      'Content-Type': 'application/json',
    };
    if (auth) {
      final token = await TokenStorage.getAccessToken();
      if (token != null) headers['Authorization'] = 'Bearer $token';
    }
    http.Response res;
    try {
      res = await _client
          .put(_uri(path), headers: headers, body: json.encode(body))
          .timeout(const Duration(seconds: 15));
    } on http.ClientException {
      throw ApiError('Сервер недоступен. Проверьте адрес API и сеть.');
    } on SocketException {
      throw ApiError('Сервер недоступен. Проверьте адрес API и сеть.');
    } on HttpException {
      throw ApiError('Сервер недоступен. Проверьте адрес API и сеть.');
    } on TimeoutException {
      throw ApiError('Сервер не отвечает. Попробуйте позже.');
    }
    if (res.statusCode >= 200 && res.statusCode < 300) {
      return json.decode(res.body);
    }
    throw ApiError.fromResponse(res.body, fallback: 'Ошибка запроса');
  }

  Future<List<dynamic>> _getList(String path,
      {Map<String, String>? query, bool auth = false}) async {
    final headers = <String, String>{};
    if (auth) {
      final token = await TokenStorage.getAccessToken();
      if (token != null) headers['Authorization'] = 'Bearer $token';
    }
    http.Response res;
    try {
      res = await _client
          .get(_uri(path, query), headers: headers)
          .timeout(const Duration(seconds: 15));
    } on http.ClientException {
      throw ApiError('Сервер недоступен. Проверьте адрес API и сеть.');
    } on SocketException {
      throw ApiError('Сервер недоступен. Проверьте адрес API и сеть.');
    } on HttpException {
      throw ApiError('Сервер недоступен. Проверьте адрес API и сеть.');
    } on TimeoutException {
      throw ApiError('Сервер не отвечает. Попробуйте позже.');
    }
    if (res.statusCode >= 200 && res.statusCode < 300) {
      return json.decode(res.body);
    }
    throw ApiError.fromResponse(res.body, fallback: 'Ошибка запроса');
  }

  Future<Map<String, dynamic>> _getMap(String path,
      {Map<String, String>? query, bool auth = false}) async {
    final headers = <String, String>{};
    if (auth) {
      final token = await TokenStorage.getAccessToken();
      if (token != null) headers['Authorization'] = 'Bearer $token';
    }
    http.Response res;
    try {
      res = await _client
          .get(_uri(path, query), headers: headers)
          .timeout(const Duration(seconds: 15));
    } on http.ClientException {
      throw ApiError('Сервер недоступен. Проверьте адрес API и сеть.');
    } on SocketException {
      throw ApiError('Сервер недоступен. Проверьте адрес API и сеть.');
    } on HttpException {
      throw ApiError('Сервер недоступен. Проверьте адрес API и сеть.');
    } on TimeoutException {
      throw ApiError('Сервер не отвечает. Попробуйте позже.');
    }
    if (res.statusCode >= 200 && res.statusCode < 300) {
      return json.decode(res.body);
    }
    throw ApiError.fromResponse(res.body, fallback: 'Ошибка запроса');
  }

  Future<Map<String, dynamic>> register({
    required String name,
    required String email,
    required String password,
  }) async {
    final data = await _post('/auth/register', {
      'name': name,
      'email': email,
      'password': password,
    });
    await TokenStorage.saveTokens(
      data['accessToken'] as String,
      data['refreshToken'] as String,
    );
    try {
      final profile = await _getMap('/user/profile', auth: true);
      final role = (profile['role'] ?? 'user').toString();
      await TokenStorage.saveRole(role);
    } catch (_) {}
    return data;
  }

  Future<Map<String, dynamic>> login({
    required String email,
    required String password,
  }) async {
    final data = await _post('/auth/login', {
      'email': email,
      'password': password,
    });
    await TokenStorage.saveTokens(
      data['accessToken'] as String,
      data['refreshToken'] as String,
    );
    try {
      final profile = await _getMap('/user/profile', auth: true);
      final role = (profile['role'] ?? 'user').toString();
      await TokenStorage.saveRole(role);
    } catch (_) {}
    return data;
  }

  Future<void> logout() async {
    await TokenStorage.clear();
  }

  Future<Map<String, dynamic>> getProfile() async {
    return _getMap('/user/profile', auth: true);
  }

  Future<Map<String, dynamic>> updateProfile({
    String? name,
    String? email,
  }) async {
    final body = <String, dynamic>{};
    if (name != null) body['name'] = name;
    if (email != null) body['email'] = email;
    return _put('/user/profile', body, auth: true);
  }

  Future<void> changePassword({
    required String oldPassword,
    required String newPassword,
  }) async {
    await _put('/auth/change-password', {
      'oldPassword': oldPassword,
      'newPassword': newPassword,
    }, auth: true);
  }

  Future<List<dynamic>> getHotels({String? city}) async {
    return _getList('/hotels', query: city != null ? {'city': city} : null);
  }

  Future<List<dynamic>> getBookings({String? status}) async {
    return _getList('/bookings',
        query: status != null ? {'status': status} : null, auth: true);
  }

  Future<void> cancelBooking(int bookingId) async {
    await _put('/bookings/$bookingId/cancel', {}, auth: true);
  }

  Future<Map<String, dynamic>> createBooking({
    required int hotelId,
    required String checkInDate,
    required String checkOutDate,
    required String checkInTime,
  }) async {
    return _post('/bookings', {
      'hotelId': hotelId,
      'checkInDate': checkInDate,
      'checkOutDate': checkOutDate,
      'checkInTime': checkInTime,
    }, auth: true);
  }

  Future<void> addFavorite(int hotelId) async {
    await _post('/favorites/$hotelId', {}, auth: true);
  }

  Future<void> removeFavorite(int hotelId) async {
    final token = await TokenStorage.getAccessToken();
    final headers = <String, String>{};
    if (token != null) headers['Authorization'] = 'Bearer $token';
    http.Response res;
    try {
      res = await _client
          .delete(_uri('/favorites/$hotelId'), headers: headers)
          .timeout(const Duration(seconds: 15));
    } on http.ClientException {
      throw ApiError('Сервер недоступен. Проверьте адрес API и сеть.');
    } on SocketException {
      throw ApiError('Сервер недоступен. Проверьте адрес API и сеть.');
    } on HttpException {
      throw ApiError('Сервер недоступен. Проверьте адрес API и сеть.');
    } on TimeoutException {
      throw ApiError('Сервер не отвечает. Попробуйте позже.');
    }
    if (res.statusCode < 200 || res.statusCode >= 300) {
      throw ApiError.fromResponse(res.body, fallback: 'Ошибка запроса');
    }
  }

  Future<List<dynamic>> getFavorites() async {
    return _getList('/favorites', auth: true);
  }

  Future<List<dynamic>> adminUsers() async {
    return _getList('/user/admin/users', auth: true);
  }

  Future<List<dynamic>> adminHotels() async {
    return _getList('/hotels/admin/list', auth: true);
  }

  Future<List<dynamic>> adminBookings() async {
    return _getList('/bookings/admin/list', auth: true);
  }

  Future<void> adminUpdateUser(int userId, {String? role, bool? blocked}) async {
    final body = <String, dynamic>{};
    if (role != null) body['role'] = role;
    if (blocked != null) body['blocked'] = blocked;
    await _put('/user/admin/users/$userId', body, auth: true);
  }

  Future<void> adminUpdateBookingStatus(int bookingId, String status) async {
    await _put('/bookings/admin/$bookingId/status', {'status': status}, auth: true);
  }

  Future<void> adminDeleteHotel(int hotelId) async {
    final token = await TokenStorage.getAccessToken();
    final headers = <String, String>{};
    if (token != null) headers['Authorization'] = 'Bearer $token';
    http.Response res;
    try {
      res = await _client
          .delete(_uri('/hotels/admin/$hotelId'), headers: headers)
          .timeout(const Duration(seconds: 15));
    } on http.ClientException {
      throw ApiError('Сервер недоступен. Проверьте адрес API и сеть.');
    } on SocketException {
      throw ApiError('Сервер недоступен. Проверьте адрес API и сеть.');
    } on HttpException {
      throw ApiError('Сервер недоступен. Проверьте адрес API и сеть.');
    } on TimeoutException {
      throw ApiError('Сервер не отвечает. Попробуйте позже.');
    }
    if (res.statusCode < 200 || res.statusCode >= 300) {
      throw ApiError.fromResponse(res.body, fallback: 'Ошибка запроса');
    }
  }
}
