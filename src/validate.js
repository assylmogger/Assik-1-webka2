'use strict';

const FIELDS = ['name', 'email', 'phone', 'group'];
const GROUPS = ['family', 'friends', 'work'];

const RULES = {
  name: (v) => (typeof v === 'string' && v.trim() !== '' ? null : 'name must be a non-empty string'),
  email: (v) => (typeof v === 'string' && v.includes('@') ? null : 'email must be a string containing "@"'),
  phone: (v) => (typeof v === 'string' && v.trim() !== '' ? null : 'phone must be a non-empty string'),
  group: (v) => (GROUPS.includes(v) ? null : `group must be one of: ${GROUPS.join(', ')}`),
};

function pickFields(body) {
  const picked = {};
  for (const field of FIELDS) {
    if (body[field] !== undefined) picked[field] = body[field];
  }
  return picked;
}

// partial = true (PATCH): check only the fields that were sent.
// partial = false (POST/PUT): every field is required.
function validate(body, { partial = false } = {}) {
  const errors = [];
  for (const field of FIELDS) {
    if (body[field] === undefined) {
      if (!partial) errors.push(`${field} is required`);
      continue;
    }
    const problem = RULES[field](body[field]);
    if (problem) errors.push(problem);
  }
  return errors;
}

module.exports = { FIELDS, pickFields, validate };
