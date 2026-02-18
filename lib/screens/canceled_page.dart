import 'package:flutter/material.dart';
import '../services/api_service.dart';
import '../widgets/booking_card.dart';

class CanceledPage extends StatefulWidget {
  const CanceledPage({super.key});

  @override
  State<CanceledPage> createState() => _CanceledPageState();
}

class _CanceledPageState extends State<CanceledPage> {
  List<Map<String, dynamic>> items = [];
  bool loading = true;

  @override
  void initState() {
    super.initState();
    loadData();
  }

  Map<String, dynamic> _mapBooking(dynamic booking) {
    final hotel = booking['hotel'] ?? {};
    return {
      'id': booking['id'],
      'name': hotel['name'] ?? 'Hotel',
      'location': hotel['city'] ?? hotel['address'] ?? '',
      'status': booking['status'] ?? 'canceled',
      'price': hotel['pricePerNight'] ?? 0,
      'image': 'assets/images/hotel.png',
      'checkInDate': booking['checkInDate'],
      'checkOutDate': booking['checkOutDate'],
      'checkInTime': booking['checkInTime'],
    };
  }

  Future<void> loadData() async {
    try {
      final data = await ApiService.instance.getBookings(status: 'canceled');
      setState(() {
        items = data.map(_mapBooking).toList();
        loading = false;
      });
    } catch (e) {
      setState(() => loading = false);
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Ошибка: $e')),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Отменённые бронирования'),
        backgroundColor: Colors.redAccent,
      ),
      body: loading
          ? const Center(child: CircularProgressIndicator())
          : items.isEmpty
              ? const Center(child: Text('Нет отменённых бронирований'))
              : ListView.separated(
                  padding: const EdgeInsets.all(12),
                  itemCount: items.length,
                  separatorBuilder: (_, __) => const SizedBox(height: 12),
                  itemBuilder: (context, index) {
                    final item = items[index];
                    return BookingCard(
                      data: item,
                      showCancel: false,
                    );
                  },
                ),
    );
  }
}
