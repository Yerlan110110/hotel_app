import 'package:flutter/material.dart';
import '../services/api_service.dart';
import '../widgets/booking_card.dart';

class BookingsPage extends StatefulWidget {
  const BookingsPage({super.key});

  @override
  State<BookingsPage> createState() => _BookingsPageState();
}

class _BookingsPageState extends State<BookingsPage> {
  List<dynamic> bookings = [];
  bool loading = true;

  @override
  void initState() {
    super.initState();
    loadBookings();
  }

  Future<void> loadBookings() async {
    try {
      final data = await ApiService.instance.getBookings();
      setState(() {
        bookings = data;
        loading = false;
      });
    } catch (e) {
      setState(() => loading = false);
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text('Не удалось загрузить бронирования'),
          backgroundColor: Colors.redAccent,
        ),
      );
    }
  }

  Map<String, dynamic> _mapBooking(dynamic booking) {
    final hotel = booking['hotel'] ?? {};
    return {
      'id': booking['id'],
      'name': hotel['name'] ?? 'Hotel',
      'location': hotel['city'] ?? hotel['address'] ?? '',
      'status': booking['status'] ?? 'booked',
      'price': hotel['pricePerNight'] ?? 0,
      'image': 'assets/images/hotel.png',
      'checkInDate': booking['checkInDate'],
      'checkOutDate': booking['checkOutDate'],
      'checkInTime': booking['checkInTime'],
    };
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Мои бронирования'),
        backgroundColor: Colors.indigo,
      ),
      body: loading
          ? const Center(child: CircularProgressIndicator())
          : bookings.isEmpty
              ? const Center(
                  child: Text(
                    'Пока нет бронирований',
                    style: TextStyle(fontSize: 16),
                  ),
                )
              : ListView.builder(
                  itemCount: bookings.length,
                  itemBuilder: (context, index) {
                    final booking = bookings[index];
                    final data = _mapBooking(booking);
                    final status = data['status'] as String;
                    return BookingCard(
                      data: data,
                      showCancel: status == 'booked',
                      onCancel: () async {
                        try {
                          await ApiService.instance.cancelBooking(booking['id']);
                          await loadBookings();
                        } catch (e) {
                          if (!mounted) return;
                          ScaffoldMessenger.of(context).showSnackBar(
                            SnackBar(
                              content: Text('Не удалось отменить бронь'),
                              backgroundColor: Colors.redAccent,
                            ),
                          );
                        }
                      },
                    );
                  },
                ),
    );
  }
}
