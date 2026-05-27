import 'package:flutter_test/flutter_test.dart';

import 'package:todo_app/main.dart';

void main() {
  testWidgets('Todo app displays sample todos', (WidgetTester tester) async {
    await tester.pumpWidget(const TodoApp());

    // Let async storage initialization complete
    await tester.runAsync(() => Future.delayed(const Duration(milliseconds: 50)));
    await tester.pump();

    expect(find.text('My Tasks'), findsOneWidget);
    expect(find.text('Complete Flutter tutorial'), findsOneWidget);
    expect(find.text('Review project code'), findsOneWidget);
    expect(find.text('Prepare presentation'), findsOneWidget);
  });
}
