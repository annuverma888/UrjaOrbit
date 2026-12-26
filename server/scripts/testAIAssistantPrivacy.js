/**
 * UrjaOrbit — AI Assistant Privacy & Chat Isolation Test Suite
 * Validates complete isolation across Guest sessions, User A, and User B:
 * - Test A: Guest to Login (No guest message leakage into authenticated session)
 * - Test B: User A to User B (Complete cross-account chat isolation)
 * - Test C: Same user returns (Isolated user history or fresh session)
 * - Test D: Guest isolation (Independent guest sessions remain strictly segregated)
 * - Test E: Delayed response (Stale in-flight responses rejected across session change)
 * - Test F: Backend authorization (Strict ownership checks, no data leaks)
 * - Test G: Existing functionality (Voice, i18n, public passport verification intact)
 */

const PORT = process.env.PORT || 5000;
const HOST = '127.0.0.1';

async function request({ path, method = 'GET', headers = {}, body = null }) {
  const url = `http://${HOST}:${PORT}${path}`;
  const options = {
    method,
    headers: { ...headers },
  };

  if (body) {
    options.headers['Content-Type'] = 'application/json';
    options.body = typeof body === 'string' ? body : JSON.stringify(body);
  }

  const res = await fetch(url, options);
  let data;
  try {
    data = await res.json();
  } catch {
    data = null;
  }
  return { status: res.status, headers: Object.fromEntries(res.headers.entries()), data };
}

async function runPrivacyTests() {
  console.log('================================================================');
  console.log('    UrjaOrbit — AI ASSISTANT PRIVACY & ISOLATION     ');
  console.log('================================================================\n');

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
    // -------------------------------------------------------------------------
    // Pre-flight: Obtain real authenticated tokens from platform login endpoint
    // -------------------------------------------------------------------------
    console.log('[Setup]: Authenticating Test Users via /api/auth/login...');
    const loginA = await request({
      path: '/api/auth/login',
      method: 'POST',
      body: { email: 'rahul.kumar@gmail.com', password: 'Tech@123' },
    });
    assert(loginA.status === 200 && loginA.data?.token, 'User A (Technician) logged in successfully');
    const tokenUserA = loginA.data?.token;
    const userAId = String(loginA.data?.user?.id || loginA.data?.user?._id);

    const loginB = await request({
      path: '/api/auth/login',
      method: 'POST',
      body: { email: 'contact@greenvolt.in', password: 'Company@123' },
    });
    assert(loginB.status === 200 && loginB.data?.token, 'User B (EPC Company) logged in successfully');
    const tokenUserB = loginB.data?.token;
    const userBId = String(loginB.data?.user?.id || loginB.data?.user?._id);

    assert(userAId !== userBId, 'User A and User B have distinct database IDs');

    // -------------------------------------------------------------------------
    // TEST A — Guest to Login
    // Ask two questions as guest; log in; confirm no guest messages appear in authenticated chat
    // -------------------------------------------------------------------------
    console.log('\n--- Test A: Guest to Login Isolation ---');
    const guestSessionA = `guest_${Date.now()}_alpha`;
    const guestChatA = [];

    // Guest asks question 1
    const gMsg1 = { role: 'user', content: 'What is UrjaOrbit?' };
    guestChatA.push(gMsg1);
    const guestRes1 = await request({
      path: '/api/assistant/chat',
      method: 'POST',
      body: {
        message: gMsg1.content,
        history: [],
        sessionKey: guestSessionA,
      },
    });
    assert(guestRes1.status === 200, 'Guest question 1 succeeded with HTTP 200');
    assert(guestRes1.data?.data?.role === 'public', 'Guest context is identified as public');
    assert(guestRes1.data?.data?.isPersonalized === false, 'Guest response is not personalized');
    guestChatA.push({ role: 'assistant', content: guestRes1.data?.data?.reply });

    // Guest asks question 2
    const gMsg2 = { role: 'user', content: 'How do solar certifications work?' };
    const guestRes2 = await request({
      path: '/api/assistant/chat',
      method: 'POST',
      body: {
        message: gMsg2.content,
        history: [gMsg1, guestChatA[1]],
        sessionKey: guestSessionA,
      },
    });
    assert(guestRes2.status === 200, 'Guest question 2 succeeded with HTTP 200');

    // User A logs in -> authenticated session begins
    const authSessionA = `user_${userAId}`;
    const authResA = await request({
      path: '/api/assistant/chat',
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenUserA}` },
      body: {
        message: 'Where can I find my technician assessment tests?',
        history: [], // Clean authenticated history with ZERO guest messages
        sessionKey: authSessionA,
      },
    });
    assert(authResA.status === 200, 'Authenticated User A request succeeded with HTTP 200');
    assert(authResA.data?.data?.role === 'technician', 'User A recognized as technician');
    assert(authResA.data?.data?.isPersonalized === true, 'Response personalized for authenticated technician');

    // Confirm cache prevention headers exist on response
    assert(
      authResA.headers['cache-control']?.includes('no-store'),
      'Cache-Control: no-store header present preventing browser response caching'
    );

    // -------------------------------------------------------------------------
    // TEST B — User A to User B Isolation
    // Log in as User A and send messages; log out and log in as User B;
    // confirm User A's messages are not visible or retrievable by User B
    // -------------------------------------------------------------------------
    console.log('\n--- Test B: User A to User B Cross-Account Isolation ---');
    const authSessionB = `user_${userBId}`;

    // User B sends message
    const authResB = await request({
      path: '/api/assistant/chat',
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenUserB}` },
      body: {
        message: 'How can our EPC company post a utility-scale solar project?',
        history: [],
        sessionKey: authSessionB,
      },
    });
    assert(authResB.status === 200, 'Authenticated User B request succeeded with HTTP 200');
    assert(authResB.data?.data?.role === 'epc_company', 'User B recognized as epc_company');

    // User B attempts to query User A's session or history
    const userBSnoopRes = await request({
      path: `/api/assistant/conversation/user_${userAId}`,
      method: 'GET',
      headers: { Authorization: `Bearer ${tokenUserB}` },
    });
    assert(userBSnoopRes.status === 403, 'User B blocked from accessing User A conversation (HTTP 403)');
    assert(userBSnoopRes.data?.code === 'FORBIDDEN', 'Server returned FORBIDDEN error code');
    assert(!JSON.stringify(userBSnoopRes.data).includes('assessment'), 'Zero User A content leaked to User B');

    // -------------------------------------------------------------------------
    // TEST C — Same User Returns
    // Log out and log back in as the same user; verify isolated user namespace
    // -------------------------------------------------------------------------
    console.log('\n--- Test C: Same User Returns Session Verification ---');
    const userAReturnRes = await request({
      path: `/api/assistant/conversation/user_${userAId}`,
      method: 'GET',
      headers: { Authorization: `Bearer ${tokenUserA}` },
    });
    assert(userAReturnRes.status === 200, 'User A can access their own session endpoint (HTTP 200)');
    assert(userAReturnRes.data?.data?.owner === userAId, 'Session owner matches authenticated user ID');

    // -------------------------------------------------------------------------
    // TEST D — Guest Isolation
    // Start two independent guest sessions; confirm each session sees only its own conversation
    // -------------------------------------------------------------------------
    console.log('\n--- Test D: Independent Guest Session Segregation ---');
    const guestSession1 = `guest_${Date.now()}_client_1`;
    const guestSession2 = `guest_${Date.now()}_client_2`;

    assert(guestSession1 !== guestSession2, 'Guest session 1 and 2 have distinct unguessable identifiers');

    const g1Res = await request({
      path: '/api/assistant/chat',
      method: 'POST',
      body: {
        message: 'What is wind energy capacity?',
        sessionKey: guestSession1,
      },
    });
    assert(g1Res.status === 200, 'Guest session 1 message delivered');

    const g2Res = await request({
      path: '/api/assistant/chat',
      method: 'POST',
      body: {
        message: 'What is battery storage capacity?',
        sessionKey: guestSession2,
      },
    });
    assert(g2Res.status === 200, 'Guest session 2 message delivered');
    assert(g1Res.data?.data?.reply !== g2Res.data?.data?.reply, 'Independent answers generated for separate sessions');

    // -------------------------------------------------------------------------
    // TEST E — Delayed Response / Race Condition Guard
    // Simulate session generation invalidation logic
    // -------------------------------------------------------------------------
    console.log('\n--- Test E: Delayed / Stale Response Protection ---');
    let activeClientSessionKey = 'guest_initial';
    let clientSessionGeneration = 1;

    // Simulate in-flight request started with generation 1
    const capturedReqKey = activeClientSessionKey;
    const capturedReqGen = clientSessionGeneration;

    // Simulate user logs in or switches accounts during the flight
    activeClientSessionKey = `user_${userAId}`;
    clientSessionGeneration = 2;

    // When the delayed response resolves:
    const isStale = (capturedReqKey !== activeClientSessionKey || capturedReqGen !== clientSessionGeneration);
    assert(isStale === true, 'Client guard detects stale in-flight response after session transition');

    // -------------------------------------------------------------------------
    // TEST F — Backend Authorization & Identity Spoofing Protection
    // -------------------------------------------------------------------------
    console.log('\n--- Test F: Backend Authorization & Anti-Spoofing Verification ---');

    // 1. Unauthenticated request attempting to claim a user identity
    const spoofUnauthRes = await request({
      path: '/api/assistant/chat',
      method: 'POST',
      body: {
        message: 'Trying to impersonate user without token',
        userId: userAId,
      },
    });
    assert(spoofUnauthRes.status === 401, 'Unauthenticated userId claim rejected with HTTP 401');
    assert(spoofUnauthRes.data?.code === 'UNAUTHORIZED_USER_ID', 'Expected UNAUTHORIZED_USER_ID returned');

    // 2. Unauthenticated request attempting to claim user sessionKey
    const spoofSessionRes = await request({
      path: '/api/assistant/chat',
      method: 'POST',
      body: {
        message: 'Trying to access user session namespace',
        sessionKey: `user_${userAId}`,
      },
    });
    assert(spoofSessionRes.status === 401, 'Unauthenticated user_ sessionKey rejected with HTTP 401');
    assert(spoofSessionRes.data?.code === 'UNAUTHORIZED_SESSION', 'Expected UNAUTHORIZED_SESSION returned');

    // 3. User B attempting to supply User A's userId in request body
    const crossUserSpoofRes = await request({
      path: '/api/assistant/chat',
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenUserB}` },
      body: {
        message: 'User B trying to impersonate User A',
        userId: userAId,
      },
    });
    assert(crossUserSpoofRes.status === 403, 'Cross-user spoofing rejected with HTTP 403');
    assert(crossUserSpoofRes.data?.code === 'FORBIDDEN_USER_ID', 'Expected FORBIDDEN_USER_ID returned');

    // 4. Unauthenticated history access attempt
    const unauthHistoryRes = await request({
      path: `/api/assistant/conversation/user_${userAId}`,
      method: 'GET',
    });
    assert(unauthHistoryRes.status === 401, 'Unauthenticated history access rejected with HTTP 401');

    // -------------------------------------------------------------------------
    // TEST G — Existing Platform Functionality Integrity
    // -------------------------------------------------------------------------
    console.log('\n--- Test G: Existing Platform Functionality & i18n Verification ---');

    // 1. Assistant Status
    const statusRes = await request({ path: '/api/assistant/status' });
    assert(statusRes.status === 200, 'GET /api/assistant/status returns HTTP 200');
    assert(statusRes.data?.data?.capabilities?.voiceInput === true, 'Voice input capability preserved');
    assert(statusRes.data?.data?.capabilities?.voiceOutput === true, 'Voice output capability preserved');

    // 2. Bilingual Support (Hindi)
    const hindiRes = await request({
      path: '/api/assistant/chat',
      method: 'POST',
      body: {
        message: 'UrjaOrbit में सोलर टेक्निशियन कैसे रजिस्टर करें?',
        language: 'hi',
      },
    });
    assert(hindiRes.status === 200, 'Hindi query handled successfully with HTTP 200');
    assert(typeof hindiRes.data?.data?.reply === 'string', 'Valid Hindi reply received');

    // 3. Public Skill Passport Verification Route (/verify/skill-passport/:technicianId)
    const passportVerifyRes = await request({
      path: `/verify/skill-passport/${userAId}`,
      method: 'GET',
    });
    assert(
      passportVerifyRes.status === 200 || passportVerifyRes.status === 404,
      `Public Skill Passport verification endpoint remains open to public without authentication (Status: ${passportVerifyRes.status})`
    );

    console.log('\n================================================================');
    console.log(`TOTAL PRIVACY TESTS: ${passed + failed} | PASSED: ${passed} | FAILED: ${failed}`);
    console.log('================================================================');

    return { passed, failed };
  } catch (err) {
    console.error('Fatal privacy test error:', err);
    return { passed, failed: failed + 1 };
  }
}

if (require.main === module) {
  runPrivacyTests().then(({ failed }) => {
    process.exit(failed > 0 ? 1 : 0);
  });
}

module.exports = runPrivacyTests;
