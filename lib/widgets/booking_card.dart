import 'package:flutter/material.dart';

class BookingCard extends StatelessWidget {
  final Map<String, dynamic> data;
  final VoidCallback? onView;
  final VoidCallback? onCancel;
  final bool showCancel;

  const BookingCard({
    super.key,
    required this.data,
    this.onView,
    this.onCancel,
    this.showCancel = true,
  });

  String _statusLabel(String status) {
    switch (status) {
      case 'completed':
        return 'Завершено';
      case 'canceled':
        return 'Отменено';
      case 'booked':
      default:
        return 'Активно';
    }
  }

  Widget _detailRow(String label, String value) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 4),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SizedBox(
            width: 110,
            child: Text(
              label,
              style: const TextStyle(color: Colors.black54),
            ),
          ),
          const SizedBox(width: 8),
          Expanded(
            child: Text(
              value.isEmpty ? '-' : value,
              style: const TextStyle(fontWeight: FontWeight.w600),
            ),
          ),
        ],
      ),
    );
  }

  void _showDetails(BuildContext context) {
    final status = (data['status'] ?? '').toString();
    final price = data['price']?.toString() ?? '';
    final checkInDate = data['checkInDate']?.toString() ?? '';
    final checkOutDate = data['checkOutDate']?.toString() ?? '';
    final checkInTime = data['checkInTime']?.toString() ?? '';

    showModalBottomSheet(
      context: context,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(16)),
      ),
      builder: (_) => Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text(
              'Детали брони',
              style: TextStyle(fontSize: 18, fontWeight: FontWeight.w600),
            ),
            const SizedBox(height: 12),
            _detailRow('Отель', (data['name'] ?? '').toString()),
            _detailRow('Город', (data['location'] ?? '').toString()),
            _detailRow('Статус', _statusLabel(status)),
            _detailRow('Заезд', checkInDate),
            _detailRow('Выезд', checkOutDate),
            _detailRow('Время', checkInTime),
            if (price.isNotEmpty) _detailRow('Цена', '$price ₸'),
            const SizedBox(height: 8),
          ],
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final status = (data['status'] ?? '').toString();
    Color statusColor;
    if (status == 'completed') {
      statusColor = Colors.green;
    } else if (status == 'canceled') {
      statusColor = Colors.red;
    } else {
      statusColor = Colors.orange;
    }

    final price = data['price']?.toString() ?? '';

    return Card(
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
      child: Padding(
        padding: const EdgeInsets.all(12),
        child: Row(
          children: [
            ClipRRect(
              borderRadius: BorderRadius.circular(8),
              child: Image.asset(
                data['image'] ?? 'assets/images/hotel.jpg',
                width: 80,
                height: 60,
                fit: BoxFit.cover,
              ),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    data['name'] ?? '',
                    style: const TextStyle(fontWeight: FontWeight.w600),
                  ),
                  const SizedBox(height: 6),
                  Text(
                    data['location'] ?? '',
                    style: const TextStyle(color: Colors.black54, fontSize: 13),
                  ),
                  const SizedBox(height: 8),
                  Wrap(
                    spacing: 8,
                    runSpacing: 6,
                    crossAxisAlignment: WrapCrossAlignment.center,
                    children: [
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 6),
                        decoration: BoxDecoration(
                          color: statusColor.withOpacity(0.12),
                          borderRadius: BorderRadius.circular(8),
                        ),
                        child: Text(
                          status.toUpperCase(),
                          style: TextStyle(
                            color: statusColor,
                            fontWeight: FontWeight.w600,
                            fontSize: 12,
                          ),
                        ),
                      ),
                      if (price.isNotEmpty)
                        Text(
                          '$price ₸',
                          style: const TextStyle(fontWeight: FontWeight.bold),
                        ),
                    ],
                  ),
                ],
              ),
            ),
            const SizedBox(width: 8),
            Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                IconButton(
                  onPressed: onView ?? () => _showDetails(context),
                  icon: const Icon(Icons.remove_red_eye_outlined),
                ),
                if (showCancel)
                  TextButton(
                    onPressed: onCancel,
                    child: const Text('Отменить', style: TextStyle(color: Colors.redAccent)),
                  ),
              ],
            ),
          ],
        ),
      ),
    );
  }
}
