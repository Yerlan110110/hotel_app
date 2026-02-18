import 'package:flutter/material.dart';
import '../services/api_service.dart';

class AdminPage extends StatefulWidget {
  const AdminPage({super.key});

  @override
  State<AdminPage> createState() => _AdminPageState();
}

class _AdminPageState extends State<AdminPage> with SingleTickerProviderStateMixin {
  late TabController _tabController;

  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: 3, vsync: this);
  }

  @override
  void dispose() {
    _tabController.dispose();
    super.dispose();
  }

  Future<void> _toggleUserRole(Map<String, dynamic> user) async {
    final current = (user['role'] ?? 'user').toString();
    final next = current == 'admin' ? 'user' : 'admin';
    await ApiService.instance.adminUpdateUser(user['id'], role: next);
    setState(() {});
  }

  Future<void> _toggleUserBlocked(Map<String, dynamic> user) async {
    final blocked = user['blocked'] == true;
    await ApiService.instance.adminUpdateUser(user['id'], blocked: !blocked);
    setState(() {});
  }

  Future<void> _changeBookingStatus(Map<String, dynamic> booking, String status) async {
    await ApiService.instance.adminUpdateBookingStatus(booking['id'], status);
    setState(() {});
  }

  Future<void> _deleteHotel(Map<String, dynamic> hotel) async {
    await ApiService.instance.adminDeleteHotel(hotel['id']);
    setState(() {});
  }

  Widget _buildUsers() {
    return FutureBuilder<List<dynamic>>(
      future: ApiService.instance.adminUsers(),
      builder: (context, snapshot) {
        if (snapshot.connectionState != ConnectionState.done) {
          return const Center(child: CircularProgressIndicator());
        }
        if (snapshot.hasError) {
          return const Center(child: Text('Не удалось загрузить пользователей'));
        }
        final users = (snapshot.data ?? []).cast<Map<String, dynamic>>();
        if (users.isEmpty) {
          return const Center(child: Text('Нет пользователей'));
        }
        return ListView.separated(
          padding: const EdgeInsets.all(12),
          itemCount: users.length,
          separatorBuilder: (_, __) => const SizedBox(height: 8),
          itemBuilder: (_, index) {
            final u = users[index];
            final role = (u['role'] ?? 'user').toString();
            final blocked = u['blocked'] == true;
            return Card(
              child: ListTile(
                title: Text(u['email'] ?? ''),
                subtitle: Text('Роль: $role • ${blocked ? 'blocked' : 'active'}'),
                trailing: Wrap(
                  spacing: 6,
                  children: [
                    TextButton(
                      onPressed: () async => _toggleUserRole(u),
                      child: Text(role == 'admin' ? 'Сделать User' : 'Сделать Admin'),
                    ),
                    TextButton(
                      onPressed: () async => _toggleUserBlocked(u),
                      child: Text(blocked ? 'Разблок.' : 'Блок'),
                    ),
                  ],
                ),
              ),
            );
          },
        );
      },
    );
  }

  Widget _buildHotels() {
    return FutureBuilder<List<dynamic>>(
      future: ApiService.instance.adminHotels(),
      builder: (context, snapshot) {
        if (snapshot.connectionState != ConnectionState.done) {
          return const Center(child: CircularProgressIndicator());
        }
        if (snapshot.hasError) {
          return const Center(child: Text('Не удалось загрузить отели'));
        }
        final hotels = (snapshot.data ?? []).cast<Map<String, dynamic>>();
        if (hotels.isEmpty) {
          return const Center(child: Text('Нет отелей'));
        }
        return ListView.separated(
          padding: const EdgeInsets.all(12),
          itemCount: hotels.length,
          separatorBuilder: (_, __) => const SizedBox(height: 8),
          itemBuilder: (_, index) {
            final h = hotels[index];
            return Card(
              child: ListTile(
                title: Text(h['name'] ?? ''),
                subtitle: Text('${h['city'] ?? ''} • ${h['pricePerNight'] ?? ''} ₸'),
                trailing: IconButton(
                  icon: const Icon(Icons.delete, color: Colors.redAccent),
                  onPressed: () async => _deleteHotel(h),
                ),
              ),
            );
          },
        );
      },
    );
  }

  Widget _buildBookings() {
    return FutureBuilder<List<dynamic>>(
      future: ApiService.instance.adminBookings(),
      builder: (context, snapshot) {
        if (snapshot.connectionState != ConnectionState.done) {
          return const Center(child: CircularProgressIndicator());
        }
        if (snapshot.hasError) {
          return const Center(child: Text('Не удалось загрузить брони'));
        }
        final items = (snapshot.data ?? []).cast<Map<String, dynamic>>();
        if (items.isEmpty) {
          return const Center(child: Text('Нет бронирований'));
        }
        return ListView.separated(
          padding: const EdgeInsets.all(12),
          itemCount: items.length,
          separatorBuilder: (_, __) => const SizedBox(height: 8),
          itemBuilder: (_, index) {
            final b = items[index];
            final hotel = b['hotel'] ?? {};
            final user = b['user'] ?? {};
            final status = (b['status'] ?? 'booked').toString();
            return Card(
              child: ListTile(
                title: Text(hotel['name'] ?? 'Hotel'),
                subtitle: Text('Пользователь: ${user['email'] ?? ''}'),
                trailing: DropdownButton<String>(
                  value: status,
                  items: const [
                    DropdownMenuItem(value: 'booked', child: Text('booked')),
                    DropdownMenuItem(value: 'completed', child: Text('completed')),
                    DropdownMenuItem(value: 'canceled', child: Text('canceled')),
                  ],
                  onChanged: (value) async {
                    if (value == null) return;
                    await _changeBookingStatus(b, value);
                  },
                ),
              ),
            );
          },
        );
      },
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Админ'),
        backgroundColor: Colors.black87,
        bottom: TabBar(
          controller: _tabController,
          tabs: const [
            Tab(text: 'Пользователи'),
            Tab(text: 'Отели'),
            Tab(text: 'Брони'),
          ],
        ),
      ),
      body: TabBarView(
        controller: _tabController,
        children: [
          _buildUsers(),
          _buildHotels(),
          _buildBookings(),
        ],
      ),
    );
  }
}
