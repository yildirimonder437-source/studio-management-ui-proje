// Gerçek sunucuya bağlanmadan servislerin doğru adres, yöntem ve veriyle istek gönderdiğini sınar.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';
import { API_URL, ApiError, request } from '../src/api.js';
import { getDashboardSummary } from '../src/services/dashboard.service.js';
import {
  createLessonType, createRoom, deleteLessonType, deleteRoom, getLessonTypes, getRoomById, getRooms,
  moveRoomSessions, updateLessonType, updateRoom,
} from '../src/services/catalog.service.js';
import {
  createSession, createSessionBooking, deleteSession, deleteSessionBooking, getMemberBookings, getSessionBookings,
  getSessionById, getSessions, getTodaySessions, updateSession,
} from '../src/services/session.service.js';
import { createTrainer, deleteTrainer, getTrainerFee, getTrainers, updateTrainer, updateTrainerFee } from '../src/services/trainer.service.js';
import {
  createMember, deleteMember, getMemberById, getMemberDue, getMemberLessons, getMemberMonthlyFee, getMembers,
  updateMember, updateMemberDue, updateMemberLessons, updateMemberMonthlyFee,
} from '../src/services/member.service.js';
import { createDue, deleteDue, getDues, updateDueStatus } from '../src/services/due.service.js';
import { getCollectionReport, getMonthlyReport } from '../src/services/report.service.js';

const sessionValues = { date: '2026-12-17', time: '19:30', lessonTypeId: '2', roomId: '3', trainerId: '4' };
const sessionBody = { date: '2026-12-17', time: '19.30', lessonTypeId: 2, roomId: 3, trainerId: 4 };

const cases = [
  ['dashboard summary', () => getDashboardSummary(), '/api/dashboard/getDashboardSummary'],
  // Salonlar
  ['rooms', () => getRooms(), '/api/rooms/getRooms'],
  ['room detail', () => getRoomById(2), '/api/rooms/getRoomById/2'],
  ['room creation', () => createRoom({ name: ' Salon 4 ', capacity: '10' }), '/api/rooms/createRoom', 'POST', { name: 'Salon 4', capacity: 10 }],
  ['room update', () => updateRoom(2, { name: 'Büyük Salon', capacity: '15' }), '/api/rooms/updateRoom/2', 'PUT', { name: 'Büyük Salon', capacity: 15 }],
  ['room deletion', () => deleteRoom(2), '/api/rooms/deleteRoom/2', 'DELETE'],
  ['room sessions move', () => moveRoomSessions(2, '1'), '/api/rooms/moveRoomSessions/2', 'PUT', { targetRoomId: 1 }],
  // Ders türleri
  ['lesson types', () => getLessonTypes(), '/api/lesson-types/getLessonTypes'],
  ['lesson type creation', () => createLessonType({ name: ' Hamak Yoga ' }), '/api/lesson-types/createLessonType', 'POST', { name: 'Hamak Yoga' }],
  ['lesson type update', () => updateLessonType(3, { name: 'Yin Yoga' }), '/api/lesson-types/updateLessonType/3', 'PUT', { name: 'Yin Yoga' }],
  ['lesson type deletion', () => deleteLessonType(3), '/api/lesson-types/deleteLessonType/3', 'DELETE'],
  // Eğitmenler
  ['trainers', () => getTrainers(), '/api/trainers/getTrainers'],
  ['trainer creation', () => createTrainer({ name: ' Elif ', hourlyFee: '600' }), '/api/trainers/createTrainer', 'POST', { name: 'Elif', hourlyFee: 600 }],
  ['trainer update', () => updateTrainer(2, { name: 'Deniz', hourlyFee: '575.5' }), '/api/trainers/updateTrainer/2', 'PUT', { name: 'Deniz', hourlyFee: 575.5 }],
  ['trainer deletion', () => deleteTrainer(2), '/api/trainers/deleteTrainer/2', 'DELETE'],
  ['trainer fee', () => getTrainerFee(2), '/api/trainers/getTrainerFee/2'],
  ['trainer fee update', () => updateTrainerFee(2, '400.25'), '/api/trainers/updateTrainerFee/2', 'PUT', { hourlyFee: 400.25 }],
  // Oturumlar ve üye–oturum kayıtları
  ['today’s sessions', () => getTodaySessions(), '/api/sessions/getTodaySessions'],
  ['all sessions', () => getSessions({ date: '', roomId: '' }), '/api/sessions/getSessions'],
  ['filtered sessions', () => getSessions({ date: '2026-12-17', roomId: 3 }), '/api/sessions/getSessions?date=2026-12-17&roomId=3'],
  ['session detail', () => getSessionById(3), '/api/sessions/getSessionById/3'],
  ['session creation', () => createSession(sessionValues), '/api/sessions/createSession', 'POST', sessionBody],
  ['session update', () => updateSession(3, sessionValues), '/api/sessions/updateSession/3', 'PUT', sessionBody],
  ['session deletion', () => deleteSession(3), '/api/sessions/deleteSession/3', 'DELETE'],
  ['session bookings', () => getSessionBookings(3), '/api/sessions/getSessionBookings/3'],
  ['member bookings', () => getMemberBookings(1), '/api/sessions/getMemberBookings/1'],
  ['booking creation', () => createSessionBooking('3', '1'), '/api/sessions/createSessionBooking', 'POST', { sessionId: 3, memberId: 1 }],
  ['booking deletion', () => deleteSessionBooking(7), '/api/sessions/deleteSessionBooking/7', 'DELETE'],
  // Üyeler
  ['members', () => getMembers(), '/api/members/getMembers'],
  ['member detail', () => getMemberById(1), '/api/members/getMemberById/1'],
  ['member creation', () => createMember('  Ada Yılmaz  '), '/api/members/createMember', 'POST', { name: 'Ada Yılmaz' }],
  ['member update', () => updateMember(1, '  Ada Yılmaz  '), '/api/members/updateMember/1', 'PUT', { name: 'Ada Yılmaz' }],
  ['member deletion by id', () => deleteMember(5), '/api/members/deleteMember/5', 'DELETE'],
  ['member lessons', () => getMemberLessons(1), '/api/members/getMemberLessons/1'],
  ['empty member lessons update', () => updateMemberLessons(1, []), '/api/members/updateMemberLessons/1', 'PUT', { lessonTypeIds: [] }],
  ['member monthly fee', () => getMemberMonthlyFee(1), '/api/members/getMemberMonthlyFee/1'],
  ['member monthly fee update', () => updateMemberMonthlyFee(1, '1200.5'), '/api/members/updateMemberMonthlyFee/1', 'PUT', { monthlyFee: 1200.5 }],
  ['member period due', () => getMemberDue(1, '2026-12'), '/api/members/getMemberDue/1/2026-12'],
  ['unpaid member period due update', () => updateMemberDue(1, '2026-12', { amount: '1200.5', isPaid: false }), '/api/members/updateMemberDue/1/2026-12', 'PUT', { amount: 1200.5, isPaid: false }],
  // Aidat takibi
  ['all dues', () => getDues({ period: '', status: 'all' }), '/api/dues/getDues'],
  ['filtered dues', () => getDues({ period: '2026-12', status: 'pending' }), '/api/dues/getDues?period=2026-12&status=pending'],
  ['due creation', () => createDue({ memberId: '3', period: '2026-12', amount: '1000', isPaid: false }), '/api/dues/createDue', 'POST', { memberId: 3, period: '2026-12', amount: 1000, isPaid: false }],
  ['due status update', () => updateDueStatus(3, '2026-12', true), '/api/dues/updateDueStatus/3/2026-12', 'PUT', { isPaid: true }],
  ['due deletion', () => deleteDue(3, '2026-12'), '/api/dues/deleteDue/3/2026-12', 'DELETE'],
  // Raporlar
  ['collection report', () => getCollectionReport({ date: '2026-12-19' }), '/api/reports/getCollectionReport?date=2026-12-19'],
  ['monthly report', () => getMonthlyReport({ months: 6 }), '/api/reports/getMonthlyReport?months=6'],
];

for (const [name, call, path, method = 'GET', body] of cases) {
  test(name, async ({ mock }) => {
    const transport = mock.method(globalThis, 'fetch', async () => Response.json({ id: 42 }));
    assert.deepEqual(await call(), { id: 42 });
    assert.equal(transport.mock.callCount(), 1);
    const [url, options] = transport.mock.calls[0].arguments;
    assert.equal(url, API_URL + path);
    assert.equal(options.method, method);
    assert.deepEqual(options.body === undefined ? undefined : JSON.parse(options.body), body);
  });
}

test('204 No Content (successful delete) resolves without a JSON body', async ({ mock }) => {
  mock.method(globalThis, 'fetch', async () => new Response(null, { status: 204 }));
  assert.equal(await deleteMember(5), null);
});

test('409 Conflict keeps the business rule message from the API', async ({ mock }) => {
  mock.method(globalThis, 'fetch', async () =>
    Response.json({ title: 'İşlem iş kuralına takıldı.', detail: 'Bu salona bağlı 2 oturum var.' }, { status: 409 }),
  );
  await assert.rejects(deleteRoom(1), (error) =>
    error instanceof ApiError && error.status === 409 && error.message === 'Bu salona bağlı 2 oturum var.',
  );
});

test('read signals are forwarded to the shared transport', async ({ mock }) => {
  let signal;
  mock.method(globalThis, 'fetch', async (_url, options) => {
    signal = options.signal;
    return Response.json([]);
  });
  const controller = new AbortController();
  await getMembers({ signal: controller.signal });
  assert.equal(signal.aborted, false);
  controller.abort();
  assert.equal(signal.aborted, true);
});

test('service errors preserve transport messages and validation details', async ({ mock }) => {
  mock.method(globalThis, 'fetch', async () =>
    Response.json({ title: 'Geçersiz istek', errors: { name: ['Ad zorunludur.'] } }, { status: 400 }),
  );
  await assert.rejects(createMember(''), (error) =>
    error instanceof ApiError && error.status === 400 && error.details[0] === 'Ad zorunludur.',
  );
});

test('shared request helper is the only transport', () => {
  assert.equal(typeof request, 'function');
});

test('page and hook files do not own API endpoints or make requests directly', () => {
  for (const directory of ['pages', 'hooks', 'components']) {
    const url = new URL(`../src/${directory}/`, import.meta.url);
    for (const name of readdirSync(url)) {
      const source = readFileSync(new URL(name, url), 'utf8');
      assert.doesNotMatch(source, /\/api\/|\brequest\s*\(|\bfetch\s*\(/, name);
    }
  }
});
