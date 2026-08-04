const assert = require('node:assert/strict');
const test = require('node:test');
const { getEffectiveAssignedTo, getVisibleTaskQuery } = require('./task.service');

test('assigns tasks to the current user for dev or personal roles', () => {
  assert.equal(getEffectiveAssignedTo({}, 'user-1', 'dev'), 'user-1');
  assert.equal(getEffectiveAssignedTo({}, 'user-2', 'Personal'), 'user-2');
});

test('keeps the existing assignee for other roles', () => {
  assert.equal(getEffectiveAssignedTo({ assignedTo: 'other-user' }, 'user-1', 'Admin'), 'other-user');
});

test('returns all tasks for admins and only assigned or created tasks for regular users', () => {
  assert.deepEqual(getVisibleTaskQuery('user-1', 'Admin'), {});
  assert.deepEqual(getVisibleTaskQuery('user-1', 'Usuario'), {
    $or: [{ assignedTo: 'user-1' }, { createdBy: 'user-1' }],
  });
});
