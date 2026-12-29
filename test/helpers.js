/** Opening hours used by the tests: Mon–Fri 07:30–18:30, Sat 08:00–17:00, Sun 09:00–15:00. */
const TEST_HOURS = [
  [1, '07:30', '18:30'], [2, '07:30', '18:30'], [3, '07:30', '18:30'], [4, '07:30', '18:30'], [5, '07:30', '18:30'],
  [6, '08:00', '17:00'],
  [0, '09:00', '15:00'],
];

function setTestHours(db) {
  const insert = db.prepare('INSERT INTO opening_hours (day_of_week, open_time, close_time) VALUES (?, ?, ?)');
  for (const h of TEST_HOURS) insert.run(...h);
}

module.exports = { setTestHours };
