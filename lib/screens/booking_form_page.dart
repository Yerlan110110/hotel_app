import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import '../services/api_service.dart';

class BookingFormPage extends StatefulWidget {
  final Map<String, dynamic> hotel;

  const BookingFormPage({super.key, required this.hotel});

  @override
  State<BookingFormPage> createState() => _BookingFormPageState();
}

class _BookingFormPageState extends State<BookingFormPage> {
  final _formKey = GlobalKey<FormState>();

  DateTime? checkInDate;
  DateTime? checkOutDate;
  TimeOfDay? checkInTime;

  int guests = 1;
  bool _loading = false;

  Future<void> _selectDate(bool isCheckIn) async {
    final DateTime? picked = await showDatePicker(
      context: context,
      initialDate: DateTime.now(),
      firstDate: DateTime.now(),
      lastDate: DateTime(2030),
    );

    if (picked != null) {
      setState(() {
        if (isCheckIn) {
          checkInDate = picked;
        } else {
          checkOutDate = picked;
        }
      });
    }
  }

  Future<void> _selectTime() async {
    final TimeOfDay? picked = await showTimePicker(
      context: context,
      initialTime: TimeOfDay.now(),
    );

    if (picked != null) {
      setState(() {
        checkInTime = picked;
      });
    }
  }

  Future<void> _saveBooking() async {
    if (checkInDate == null || checkOutDate == null || checkInTime == null) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Пожалуйста, выберите даты и время!')),
      );
      return;
    }

    setState(() => _loading = true);
    try {
      final inDate = DateFormat('yyyy-MM-dd').format(checkInDate!);
      final outDate = DateFormat('yyyy-MM-dd').format(checkOutDate!);
      final hh = checkInTime!.hour.toString().padLeft(2, '0');
      final mm = checkInTime!.minute.toString().padLeft(2, '0');
      final time = '$hh:$mm';

      await ApiService.instance.createBooking(
        hotelId: widget.hotel['id'] as int,
        checkInDate: inDate,
        checkOutDate: outDate,
        checkInTime: time,
      );

      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Бронирование успешно создано!')),
      );
      Navigator.pop(context);
    } catch (e) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text('Не удалось создать бронь'),
          backgroundColor: Colors.redAccent,
        ),
      );
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Бронирование'),
        backgroundColor: Colors.indigo,
      ),
      body: Padding(
        padding: const EdgeInsets.all(16),
        child: Form(
          key: _formKey,
          child: ListView(
            children: [
              Text(
                widget.hotel['name'] ?? 'Hotel',
                style: const TextStyle(fontSize: 22, fontWeight: FontWeight.bold),
              ),
              const SizedBox(height: 20),
              ListTile(
                title: const Text('Дата заезда'),
                subtitle: Text(
                  checkInDate == null
                      ? 'Не выбрано'
                      : DateFormat('dd MMM yyyy').format(checkInDate!),
                ),
                trailing: const Icon(Icons.calendar_today),
                onTap: () => _selectDate(true),
              ),
              ListTile(
                title: const Text('Дата выезда'),
                subtitle: Text(
                  checkOutDate == null
                      ? 'Не выбрано'
                      : DateFormat('dd MMM yyyy').format(checkOutDate!),
                ),
                trailing: const Icon(Icons.calendar_today),
                onTap: () => _selectDate(false),
              ),
              ListTile(
                title: const Text('Время заселения'),
                subtitle: Text(
                  checkInTime == null ? 'Не выбрано' : checkInTime!.format(context),
                ),
                trailing: const Icon(Icons.access_time),
                onTap: _selectTime,
              ),
              const SizedBox(height: 16),
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  const Text('Количество гостей', style: TextStyle(fontSize: 16)),
                  Row(
                    children: [
                      IconButton(
                        icon: const Icon(Icons.remove_circle_outline),
                        onPressed: () {
                          if (guests > 1) setState(() => guests--);
                        },
                      ),
                      Text('$guests', style: const TextStyle(fontSize: 16)),
                      IconButton(
                        icon: const Icon(Icons.add_circle_outline),
                        onPressed: () {
                          setState(() => guests++);
                        },
                      ),
                    ],
                  ),
                ],
              ),
              const SizedBox(height: 30),
              ElevatedButton(
                onPressed: _loading ? null : _saveBooking,
                style: ElevatedButton.styleFrom(
                  backgroundColor: Colors.indigo,
                  padding: const EdgeInsets.symmetric(vertical: 14),
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(12),
                  ),
                ),
                child: _loading
                    ? const SizedBox(
                        width: 18,
                        height: 18,
                        child: CircularProgressIndicator(strokeWidth: 2),
                      )
                    : const Text(
                        'Подтвердить бронирование',
                        style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
                      ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
