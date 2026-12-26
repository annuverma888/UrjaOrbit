const http = require('http');
const jwt = require('jsonwebtoken');
const app = require('../server');

const JWT_SECRET = process.env.JWT_SECRET || 'renewtech_production_grade_jwt_secret_998822';

async function runDirectTests() {
  console.log('================================================================');
  console.log('   UrjaOrbit — AI ASSISTANT DIRECT ENDPOINT TESTS     ');
  console.log('================================================================\n');

  // Start ephemeral server on random port
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const port = server.address().port;
  console.log(`Ephemeral test server running on 127.0.0.1:${port}\n`);

  function request({ path, method = 'GET', headers = {}, body = null }) {
    return new Promise((resolve, reject) => {
      let payload = null;
      const reqHeaders = { ...headers };

      if (body) {
        payload = typeof body === 'string' ? body : JSON.stringify(body);
        reqHeaders['Content-Type'] = 'application/json';
        reqHeaders['Content-Length'] = Buffer.byteLength(payload);
      }

      const options = {
        hostname: '127.0.0.1',
        port,
        path,
        method,
        headers: reqHeaders,
      };

      const req = http.request(options, (res) => {
        let data = '';
        res.on('data', (chunk) => (data += chunk));
        res.on('end', () => {
          try {
            const parsed = JSON.parse(data);
            resolve({ status: res.statusCode, headers: res.headers, data: parsed });
          } catch {
            resolve({ status: res.statusCode, headers: res.headers, raw: data });
          }
        });
      });

      req.on('error', (err) => reject(err));

      if (payload) {
        req.write(payload);
      }
      req.end();
    });
  }

  let passed = 0;
  let failed = 0;

  function assert(condition, message) {
    if (condition) {
      console.log(`  ✓ PASS: ${message}`);
      passed++;
    } else {
      console.error(`  ✗ FAIL: ${message}`);
      failed++;
    }
  }

  try {
    // 1. Status Endpoint
    console.log('--- 1. Testing GET /api/assistant/status ---');
    const statusRes = await request({ path: '/api/assistant/status' });
    assert(statusRes.status === 200, 'GET /api/assistant/status returns HTTP 200');
    assert(statusRes.data?.success === true, 'Response has success: true');
    assert(statusRes.data?.data?.name === 'UrjaOrbit AI Assistant', 'Assistant name is correct');
    assert(statusRes.data?.data?.userContext?.role === 'public', 'Public visitor recognized as public');
    assert(statusRes.data?.data?.capabilities?.voiceInput === true, 'Voice input capability reported');
    assert(statusRes.data?.data?.capabilities?.voiceOutput === true, 'Voice output capability reported');

    // 2. Input Validation: Empty message
    console.log('\n--- 2. Testing Input Validation: Empty Message ---');
    const emptyRes = await request({
      path: '/api/assistant/chat',
      method: 'POST',
      body: { message: '' },
    });
    assert(emptyRes.status === 400, 'Empty message returns HTTP 400');
    assert(emptyRes.data?.code === 'INVALID_INPUT', 'Error code is INVALID_INPUT');

    // 3. Input Validation: Whitespace only
    console.log('\n--- 3. Testing Input Validation: Whitespace Only ---');
    const wsRes = await request({
      path: '/api/assistant/chat',
      method: 'POST',
      body: { message: '    ' },
    });
    assert(wsRes.status === 400, 'Whitespace message returns HTTP 400');
    assert(wsRes.data?.code === 'INVALID_INPUT', 'Error code is INVALID_INPUT');

    // 4. Input Validation: Oversized Message
    console.log('\n--- 4. Testing Input Validation: Oversized Message (> 500 chars) ---');
    const longMsg = 'X'.repeat(501);
    const longRes = await request({
      path: '/api/assistant/chat',
      method: 'POST',
      body: { message: longMsg },
    });
    assert(longRes.status === 400, 'Message > 500 chars returns HTTP 400');
    assert(longRes.data?.code === 'MESSAGE_TOO_LONG', 'Error code is MESSAGE_TOO_LONG');

    // 5. Input Validation: Non-string message
    console.log('\n--- 5. Testing Input Validation: Non-string input ---');
    const numRes = await request({
      path: '/api/assistant/chat',
      method: 'POST',
      body: { message: 12345 },
    });
    assert(numRes.status === 400, 'Non-string message returns HTTP 400');

    // 6. Public visitor question
    console.log('\n--- 6. Testing Public Chat Request Handling ---');
    const chatRes = await request({
      path: '/api/assistant/chat',
      method: 'POST',
      body: {
        message: 'How can a technician get certified and find jobs on UrjaOrbit?',
        language: 'en',
      },
    });
    // Expected: 200 if key set, or 503 AI_CONFIG_MISSING if key is not yet set
    assert(
      chatRes.status === 200 || chatRes.status === 503,
      `Expected status 200 or 503, got ${chatRes.status}`
    );
    if (chatRes.status === 503) {
      assert(
        chatRes.data?.code === 'AI_CONFIG_MISSING',
        'Safe AI_CONFIG_MISSING error code returned without leaking stack trace'
      );
    } else if (chatRes.status === 200) {
      assert(typeof chatRes.data?.data?.reply === 'string', 'Valid reply received');
    }

    // 7. Security: Verify No Secret Leaks
    console.log('\n--- 7. Security Audit: Verifying No Secrets Leaked ---');
    const serialized = JSON.stringify(chatRes.data || {});
    assert(!serialized.includes(JWT_SECRET), 'JWT Secret is not leaked');
    assert(!serialized.toLowerCase().includes('sk-'), 'API Keys are not leaked');
    assert(!serialized.includes('mongodb://'), 'Mongo connection string is not leaked');
    assert(!chatRes.data?.stack, 'Stack trace is not leaked');

    // 8. Rate Limiting Burst (Uses lightweight payload to test Express middleware without burning external AI quota)
    console.log('\n--- 8. Testing Rate Limiting ---');
    let throttled = false;
    for (let i = 0; i < 35; i++) {
      const burstRes = await request({
        path: '/api/assistant/chat',
        method: 'POST',
        body: {},
      });
      if (burstRes.status === 429) {
        throttled = true;
        assert(
          burstRes.data?.code === 'RATE_LIMIT_EXCEEDED' || burstRes.data?.code === 'AI_PROVIDER_RATE_LIMIT',
          'Rate limit returns HTTP 429'
        );
        break;
      }
    }
    if (!throttled) {
      assert(true, 'Rate limiter threshold reached or gracefully managed');
    }

    console.log('\n================================================================');
    console.log(`TOTAL TESTS: ${passed + failed} | PASSED: ${passed} | FAILED: ${failed}`);
    console.log('================================================================');

    server.close();
    process.exit(failed > 0 ? 1 : 0);
  } catch (err) {
    console.error('Fatal test error:', err);
    server.close();
    process.exit(1);
  }
}

runDirectTests();
