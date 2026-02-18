// lib/data/booking_service.dart
import 'package:flutter/foundation.dart';

class BookingService extends ChangeNotifier {
  final List<Map<String, dynamic>> _bookings = [];

  List<Map<String, dynamic>> get bookings => _bookings;

  void addBooking(Map<String, dynamic> booking) {
    _bookings.add(booking);
    notifyListeners();
  }

  void cancelBooking(int index) {
    _bookings.removeAt(index);
    notifyListeners();
  }
}
