import 'package:flutter/material.dart';
import 'home_page.dart';
import 'bookings_page.dart';
import 'canceled_page.dart';
import 'profile_page.dart';
import 'favorites_page.dart';
import 'admin_page.dart';
import '../services/token_storage.dart';
import '../services/api_service.dart';

class MainPage extends StatefulWidget {
  const MainPage({super.key});

  @override
  State<MainPage> createState() => _MainPageState();
}

class _MainPageState extends State<MainPage> {
  int _selectedIndex = 0;
  bool _isAdmin = false;

  @override
  void initState() {
    super.initState();
    _loadRole();
  }

  Future<void> _loadRole() async {
    var role = await TokenStorage.getRole();
    if (role == null) {
      try {
        final profile = await ApiService.instance.getProfile();
        role = (profile['role'] ?? 'user').toString();
        await TokenStorage.saveRole(role);
      } catch (_) {}
    }
    if (!mounted) return;
    setState(() {
      _isAdmin = role == 'admin';
      if (_selectedIndex >= _navItems().length) {
        _selectedIndex = 0;
      }
    });
  }

  List<Widget> _pages() {
    final list = <Widget>[
      const HomePage(),
      const FavoritesPage(),
      const BookingsPage(),
      const CanceledPage(),
      const ProfilePage(),
    ];
    if (_isAdmin) {
      list.add(const AdminPage());
    }
    return list;
  }

  List<BottomNavigationBarItem> _navItems() {
    final items = <BottomNavigationBarItem>[
      const BottomNavigationBarItem(
        icon: Icon(Icons.home_outlined),
        activeIcon: Icon(Icons.home),
        label: 'Главная',
      ),
      const BottomNavigationBarItem(
        icon: Icon(Icons.favorite),
        label: 'Избранное',
      ),
      const BottomNavigationBarItem(
        icon: Icon(Icons.book_online_outlined),
        activeIcon: Icon(Icons.book_online),
        label: 'Брони',
      ),
      const BottomNavigationBarItem(
        icon: Icon(Icons.cancel_outlined),
        activeIcon: Icon(Icons.cancel),
        label: 'Отмены',
      ),
      const BottomNavigationBarItem(
        icon: Icon(Icons.person_outline),
        activeIcon: Icon(Icons.person),
        label: 'Профиль',
      ),
    ];
    if (_isAdmin) {
      items.add(const BottomNavigationBarItem(
        icon: Icon(Icons.admin_panel_settings_outlined),
        activeIcon: Icon(Icons.admin_panel_settings),
        label: 'Админ',
      ));
    }
    return items;
  }

  Widget _buildPage(int index) {
    final pages = _pages();
    if (index < 0 || index >= pages.length) return const HomePage();
    return pages[index];
  }

  void _onItemTapped(int index) {
    setState(() {
      _selectedIndex = index;
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: _buildPage(_selectedIndex),
      bottomNavigationBar: BottomNavigationBar(
        type: BottomNavigationBarType.fixed,
        currentIndex: _selectedIndex,
        onTap: _onItemTapped,
        backgroundColor: Colors.white,
        selectedItemColor: Colors.indigo,
        unselectedItemColor: Colors.grey,
        selectedLabelStyle: const TextStyle(
          fontFamily: 'Montserrat',
          fontWeight: FontWeight.w600,
        ),
        unselectedLabelStyle: const TextStyle(fontFamily: 'Montserrat'),
        items: _navItems(),
      ),
    );
  }
}
