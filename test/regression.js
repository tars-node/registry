'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const registry = require('..');

test('independent clients and reset discard the previous locator proxy', () => {
    const client = registry.New();
    const other = registry.New();
    assert.notEqual(client, other);
    assert.equal(new client.EndpointTars.EndpointF().port, 0);
    client.setLocator('old');
    client._proxy = {};
    client.resetLocator('new');
    assert.equal(client._proxy, undefined);
    assert.equal(client._locator, 'new');
    assert.notEqual(other._locator, client._locator);
});

test('group, station and SET queries propagate node context and failures', async () => {
    const client = registry.New();
    client._node_name = 'local';
    client._proxy = {
        async findObjectByIdInSameSet(...args) { return args; },
        async findObjectByIdInSameStation(...args) { return args; },
        async findObjectByIdInSameGroup() { throw new Error('unavailable'); }
    };
    const context = {context: {node_name: 'local'}};
    assert.deepEqual(await client.findObjectByIdInSameSet('obj', 'a.b.c'), ['obj', 'a.b.c', context]);
    assert.deepEqual(await client.findObjectByIdInSameStation('obj', 'zone'), ['obj', 'zone', context]);
    await assert.rejects(client.findObjectByIdInSameGroup('obj'), /unavailable/);
});
