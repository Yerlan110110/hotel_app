import 'dart:convert';
import 'package:flutter/services.dart';

class HotelService {
  static Future<List<Map<String, dynamic>>> loadHotels() async {
    final String response = await rootBundle.loadString('assets/data/hotels.json');
    final List<dynamic> data = jsonDecode(response);
    return List<Map<String, dynamic>>.from(data);
  }
}
