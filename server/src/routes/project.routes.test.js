const { test } = require('node:test');
const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
const { once } = require('node:events');
const express = require('express');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const router = require('./project.routes');

const uri = process.env.PROJECT_TEST_MONGO_URI;

test('proyectos e hitos: validación, persistencia y acceso por propietario', {
    skip: !uri && 'Configura PROJECT_TEST_MONGO_URI con un servidor de pruebas.',
    timeout: 30000
}, async (t) => {
    const dbName = 'project_timeline_test_' + randomUUID().replaceAll('-', '');
    const oldSecret = process.env.JWT_SECRET;
    process.env.JWT_SECRET = randomUUID();
    let server;
    t.after(async () => {
        try {
            if (server) await new Promise((resolve, reject) => server.close(err => err ? reject(err) : resolve()));
            if (mongoose.connection.readyState === 1) await mongoose.connection.dropDatabase();
        } finally {
            await mongoose.disconnect();
            if (oldSecret === undefined) delete process.env.JWT_SECRET;
            else process.env.JWT_SECRET = oldSecret;
        }
    });
    await mongoose.connect(uri, { dbName, serverSelectionTimeoutMS: 5000 });
    const app = express();
    app.use(express.json());
    app.use('/api/projects', router);
    server = app.listen(0, '127.0.0.1');
    await once(server, 'listening');
    const auth = () => jwt.sign({ id: new mongoose.Types.ObjectId().toString(), role: 'Usuario' }, process.env.JWT_SECRET);
    const owner = auth();
    const other = auth();
    const call = async (method, path = '', body, token = owner) => {
        const response = await fetch('http://127.0.0.1:' + server.address().port + '/api/projects' + path, {
            method,
            headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) },
            body: body === undefined ? undefined : JSON.stringify(body)
        });
        return { status: response.status, data: await response.json() };
    };

    assert.equal((await call('GET', '', undefined, null)).status, 401);
    assert.equal((await call('POST', '', { name: '  ' })).status, 400);
    const { status, data: project } = await call('POST', '', { name: ' Planta piloto ', goal: 'Validar el flujo' });
    assert.equal(status, 201);
    assert.equal(project.name, 'Planta piloto');
    assert.equal(project.goal, 'Validar el flujo');

    const path = '/' + project._id + '/milestones';
    assert.equal((await call('POST', path, { title: 'Diseño', dueDate: '2027-02-30' })).status, 400);
    assert.equal((await call('POST', path, { title: 'Diseño', dueDate: '2027-02-28' }, other)).status, 404);
    const created = await call('POST', path, { title: 'Diseño', dueDate: '2027-02-28' });
    assert.equal(created.status, 201);
    const id = created.data.milestones[0]._id;
    const exact = path + '/' + id;
    assert.equal((await call('POST', path, { title: 'Prueba', dueDate: '2027-03-03' })).status, 201);
    assert.equal((await call('PATCH', exact, { completed: 'false' })).status, 400);
    assert.equal((await call('PATCH', exact, { completed: true }, other)).status, 404);
    assert.equal((await call('DELETE', exact, undefined, other)).status, 404);

    const checked = await call('PATCH', exact, { completed: true });
    assert.equal(checked.status, 200);
    assert.ok(checked.data.milestones[0].completedAt);
    assert.equal(checked.data.milestones[1].completedAt, null);
    assert.equal((await call('PATCH', exact, { completed: true })).data.milestones[0].completedAt, checked.data.milestones[0].completedAt);

    // Reconnect before fetching to prove the check is stored rather than held in memory.
    await mongoose.disconnect();
    await mongoose.connect(uri, { dbName, serverSelectionTimeoutMS: 5000 });
    const reloaded = await call('GET');
    assert.equal(reloaded.data[0].milestones[0].completedAt, checked.data.milestones[0].completedAt);
    assert.deepEqual((await call('GET', '', undefined, other)).data, []);
    assert.equal((await call('PATCH', exact, { completed: false })).data.milestones[0].completedAt, null);
    assert.deepEqual((await call('DELETE', exact)).data.milestones.map(item => item.title), ['Prueba']);
    assert.equal((await call('DELETE', exact)).status, 404);
});
