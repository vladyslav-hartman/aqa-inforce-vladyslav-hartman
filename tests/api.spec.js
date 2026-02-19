import { test, expect, request } from '@playwright/test';

const BASE_URL = 'https://automationintesting.online';

test('API testing', async () => {

  // CREATE ONE API CONTEXT
  const api = await request.newContext({ baseURL: BASE_URL });

  // LOGIN AS ADMIN
  const loginRes = await api.post('/api/auth/login', {
    data: { username: 'admin', password: 'password' },
  });
  expect(loginRes.status()).toBe(200);

  const loginBody = await loginRes.json();
  const token = loginBody.token;

  // Reusable headers for admin requests
  const authHeaders = { Cookie: `token=${token}` };

  // DETERMINE NEXT ROOM NUMBER
  const roomsBeforeRes = await api.get('/api/room');
  const roomsBefore = await roomsBeforeRes.json();

  let max = 0;
  for (let room of roomsBefore.rooms) {
    const num = Number(room.roomName);
    if (num > max) {
      max = num;
    }
  }
  const roomName = String(max + 1);

  // CREATE ROOM (variables for create data)
  const createType = 'Twin';
  const createAccessible = true;
  const createDescription = 'Simple room';
  const createImage =
    'https://www.thistle.com/wp-content/uploads/sites/7/2025/02/Standard-twin-bedroom-2.png';
  const createPrice = 125; // number
  const createFeatures = ['WiFi', 'TV', 'Safe'];

  const createRes = await api.post('/api/room', {
    headers: authHeaders,
    data: {
      roomName,
      type: createType,
      accessible: createAccessible,
      description: createDescription,
      image: createImage,
      roomPrice: String(createPrice),
      features: createFeatures,
    },
  });

  expect(createRes.status()).toBe(200);

  // CHECK IF ROOM WAS APPEARED
  const roomsAfterCreateRes = await api.get('/api/room');
  const roomsAfterCreate = await roomsAfterCreateRes.json();

  let createdRoom;
  for (let room of roomsAfterCreate.rooms) {
    if (room.roomName === roomName) {
      createdRoom = room;
      break;
    }
  }

  expect(createdRoom).toBeTruthy();
  const roomId = createdRoom.roomid;

  // CLIENT DATA IN VARIABLES
  const firstName = 'Vladyslav';
  const lastName = 'Hartman';
  const email = 'vladyslav.gartman@gmail.com';
  const phone = '+380686569961';
  const checkin = '2026-02-21';
  const checkout = '2026-02-22';

  // BOOK ROOM
  const bookRes = await api.post('/api/booking', {
    data: {
      roomid: roomId,
      firstname: firstName,
      lastname: lastName,
      depositpaid: false,
      email,
      phone,
      bookingdates: {
        checkin,
        checkout,
      },
    },
  });

  expect(bookRes.status()).toBe(201);

  // CHECK BOOKING IN REPORT
  const reportRes = await api.get('/api/report', {
    headers: authHeaders,
  });

  const report = await reportRes.json();

  // CHECK IF BOOKING EXISTS IN REPORT
  const expectedTitle = `${firstName} ${lastName} - Room: ${roomName}`;

  let bookingExists = false;
  for (let item of report.report) {
    if (item.title === expectedTitle) {
      bookingExists = true;
      break;
    }
  }

  expect(bookingExists).toBeTruthy();

  // EDIT ROOM (+ VARIABLES FOR EDIT DATA)
  const editType = 'Family';
  const editAccessible = true; // boolean (better than 'true')
  const editDescription = createDescription; // same description
  const editImage = 'https://www.mwtestconsultancy.co.uk/img/room1.jpg';
  const editPrice = 175; // number
  const editFeatures = ['WiFi', 'TV', 'Radio'];

  const editRes = await api.put(`/api/room/${roomId}`, {
    headers: authHeaders,
    data: {
      roomid: roomId,
      roomName,
      type: editType,
      accessible: editAccessible,
      description: editDescription,
      image: editImage,
      roomPrice: String(editPrice),
      features: editFeatures,
    },
  });

  expect(editRes.status()).toBe(200);

  // CHECK IF CHANGES WERE SAVED
  const roomAfterEditRes = await api.get(`/api/room/${roomId}`);
  const roomAfterEdit = await roomAfterEditRes.json();

  expect(roomAfterEdit.type).toBe(editType);
  expect(roomAfterEdit.roomPrice).toBe(editPrice);

  // DELETE ROOM
  const deleteRes = await api.delete(`/api/room/${roomId}`, {
    headers: authHeaders,
  });

  expect(deleteRes.status()).toBe(200);

  // CHECK IF ROOM WAS DELETED
  const roomsAfterDeleteRes = await api.get('/api/room');
  const roomsAfterDelete = await roomsAfterDeleteRes.json();

  let stillExists = false;
  for (let r of roomsAfterDelete.rooms) {
    if (r.roomid === roomId) {
      stillExists = true;
      break;
    }
  }

  expect(stillExists).toBeFalsy();
});