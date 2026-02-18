import 'package:flutter/material.dart';
import '../services/api_service.dart';
import '../widgets/booking_card.dart';

class CompletedPage extends StatefulWidget {
  const CompletedPage({super.key});

  @override
  State<CompletedPage> createState() => _CompletedPageState();
}

class _CompletedPageState extends State<CompletedPage> {
  List<Map<String, dynamic>> items = [];
  bool loading = true;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Map<String, dynamic> _mapBooking(dynamic booking) {
    final hotel = booking['hotel'] ?? {};
    return {
      'id': booking['id'],
      'name': hotel['name'] ?? 'Hotel',
      'location': hotel['city'] ?? hotel['address'] ?? '',
      'status': booking['status'] ?? 'completed',
      'price': hotel['pricePerNight'] ?? 0,
      'image': 'assets/images/hotel.png',
      'checkInDate': booking['checkInDate'],
      'checkOutDate': booking['checkOutDate'],
      'checkInTime': booking['checkInTime'],
    };
  }

  Future<void> _load() async {
    try {
      final data = await ApiService.instance.getBookings(status: 'completed');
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
    return SafeArea(
      child: loading
          ? const Center(child: CircularProgressIndicator())
          : Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text('Завершенные', style: TextStyle(fontSize: 22, fontWeight: FontWeight.w600)),
                  const SizedBox(height: 12),
                  Expanded(
                    child: items.isEmpty
                        ? const Center(child: Text('Нет завершённых поездок'))
                        : ListView.separated(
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
                  ),
                ],
              ),
            ),
    );
  }
}
