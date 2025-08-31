const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server-core');

jest.setTimeout(30000); 
let mongod;
let app;

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  const uri = mongod.getUri();

  await mongoose.connect(uri);

  app = require('../app'); 
});

afterAll(async () => {
  await mongoose.disconnect();
  if (mongod) await mongod.stop();
});

afterEach(async () => {
  if (!mongoose.connection.db) return;
  const collections = await mongoose.connection.db.collections();
  for (let coll of collections) {
    await coll.deleteMany({});
  }
});

test('availability then booking then conflict', async () => {
  
  const vRes = await request(app).post('/api/vehicles')
    .send({ name: 'T1', vehicleNumber: 'T1-001', capacityKg: 1000, tyres: 6 });
  expect(vRes.status).toBe(201);
  const vehicleId = vRes.body._id;

  
  const startIso = new Date('2025-09-01T10:00:00Z').toISOString();
  const search = await request(app).get('/api/vehicles/available')
    .query({ capacityRequired: 500, fromPincode: '500000', toPincode: '500010', startTime: startIso });
  expect(search.status).toBe(200);
  expect(search.body.vehicles.some(v => v._id === vehicleId)).toBe(true);

  
  const b1 = await request(app).post('/api/bookings')
    .send({
      vehicleId,
      fromPincode: '500000',
      toPincode: '500010',
      startTime: startIso,
      customerId: 'C1'
    });
  expect(b1.status).toBe(201);


  const b2 = await request(app).post('/api/bookings')
    .send({
      vehicleId,
      fromPincode: '500000',
      toPincode: '500010',
      startTime: startIso,
      customerId: 'C2'
    });
  expect([400, 409]).toContain(b2.status);
});
