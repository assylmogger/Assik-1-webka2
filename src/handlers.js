'use strict';

const crypto = require('crypto');
const { readAll, writeAll } = require('./storage');
const { pickFields, validate } = require('./validate');
const { HttpError, sendJson, parseBody } = require('./utils');

const BASE_PATH = '/api/contacts';

function getInfo(req, res) {
  sendJson(res, 200, {
    data: {
      fullName: 'Bolatuly Assylzhan',
      group: 'SE-2533',
      variant: 8,
      resource: 'contacts',
      endpoints: [
        'GET /',
        `GET ${BASE_PATH}?group=<family|friends|work>`,
        `GET ${BASE_PATH}/:id`,
        `POST ${BASE_PATH}`,
        `PUT ${BASE_PATH}/:id`,
        `PATCH ${BASE_PATH}/:id`,
        `DELETE ${BASE_PATH}/:id`,
      ],
    },
  });
}

async function listContacts(req, res, { query }) {
  let contacts = await readAll();
  const group = query.get('group');
  if (group !== null) {
    contacts = contacts.filter((c) => c.group.toLowerCase() === group.toLowerCase());
  }
  sendJson(res, 200, { count: contacts.length, data: contacts });
}

async function findOrFail(id) {
  const contacts = await readAll();
  const index = contacts.findIndex((c) => c.id === id);
  if (index === -1) throw new HttpError(404, 'Contact not found');
  return { contacts, index };
}

async function getContact(req, res, { params }) {
  const { contacts, index } = await findOrFail(params.id);
  sendJson(res, 200, { data: contacts[index] });
}

async function createContact(req, res) {
  const body = await parseBody(req);
  const errors = validate(body);
  if (errors.length > 0) throw new HttpError(400, 'Validation failed', errors);

  const now = new Date().toISOString();
  const contact = {
    id: crypto.randomUUID(),
    ...pickFields(body),
    createdAt: now,
    updatedAt: now,
  };
  const contacts = await readAll();
  contacts.push(contact);
  await writeAll(contacts);
  sendJson(res, 201, { data: contact }, { Location: `${BASE_PATH}/${contact.id}` });
}

async function replaceContact(req, res, { params }) {
  // 404 is checked before the body is validated (400).
  const { contacts, index } = await findOrFail(params.id);
  const body = await parseBody(req);
  const errors = validate(body);
  if (errors.length > 0) throw new HttpError(400, 'Validation failed', errors);

  const old = contacts[index];
  contacts[index] = {
    id: old.id,
    ...pickFields(body),
    createdAt: old.createdAt,
    updatedAt: new Date().toISOString(),
  };
  await writeAll(contacts);
  sendJson(res, 200, { data: contacts[index] });
}

async function patchContact(req, res, { params }) {
  const { contacts, index } = await findOrFail(params.id);
  const body = await parseBody(req);
  const errors = validate(body, { partial: true });
  if (errors.length > 0) throw new HttpError(400, 'Validation failed', errors);

  contacts[index] = {
    ...contacts[index],
    ...pickFields(body),
    updatedAt: new Date().toISOString(),
  };
  await writeAll(contacts);
  sendJson(res, 200, { data: contacts[index] });
}

async function deleteContact(req, res, { params }) {
  const { contacts, index } = await findOrFail(params.id);
  contacts.splice(index, 1);
  await writeAll(contacts);
  sendJson(res, 204);
}

module.exports = {
  getInfo,
  listContacts,
  getContact,
  createContact,
  replaceContact,
  patchContact,
  deleteContact,
};
