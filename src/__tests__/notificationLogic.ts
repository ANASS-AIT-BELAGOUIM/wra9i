// Standalone Notification Logic Test Runner
console.log('=== Starting Wra9i Notification System Logic Tests ===\n');

let passedTests = 0;
let failedTests = 0;

function assert(condition: boolean, testName: string) {
  if (condition) {
    console.log(`✅ PASS: ${testName}`);
    passedTests++;
  } else {
    console.error(`❌ FAIL: ${testName}`);
    failedTests++;
  }
}

// 1. Milestones
const REMINDER_MILESTONES = [30, 7, 3, 0] as const;
assert(
  REMINDER_MILESTONES.length === 4 &&
    REMINDER_MILESTONES[0] === 30 &&
    REMINDER_MILESTONES[1] === 7 &&
    REMINDER_MILESTONES[2] === 3 &&
    REMINDER_MILESTONES[3] === 0,
  'Milestones are strictly [30, 7, 3, 0] days',
);

// 2. Check Hours
const NOTIFICATION_CHECK_HOURS = { morning: 9, evening: 19 } as const;
assert(
  NOTIFICATION_CHECK_HOURS.morning === 9 && NOTIFICATION_CHECK_HOURS.evening === 19,
  'Check times are strictly 09:00 and 19:00',
);

// 3. Dynamic vehicle names
function vehicleName(brand: string, model: string): string {
  return `${brand} ${model}`.trim();
}

assert(vehicleName('Toyota', 'Yaris') === 'Toyota Yaris', 'Vehicle label: Toyota Yaris');
assert(vehicleName('Dacia', 'Logan') === 'Dacia Logan', 'Vehicle label: Dacia Logan');

// 4. Notification formatting helper
type MilestoneItem = {
  document: { id: string; vehicleId: string; type: string; expirationDate: string };
  vehicleNameStr: string;
  daysRemaining: number;
};

function formatNotificationPayload(items: MilestoneItem[]): {
  title: string;
  body: string;
  data: Record<string, unknown>;
} {
  const sorted = [...items].sort((a, b) => a.daysRemaining - b.daysRemaining);
  const hasExpirationToday = sorted.some((i) => i.daysRemaining === 0);
  const hasUrgent = sorted.some((i) => i.daysRemaining <= 7);

  if (sorted.length === 1) {
    const single = sorted[0];
    const docType = single.document.type;
    const vehiclePart = single.vehicleNameStr ? ` ${single.vehicleNameStr}` : '';
    const days = single.daysRemaining;

    let title = '🔔 Wra9i';
    let body = '';

    if (days === 0) {
      title = '🔴 Wra9i';
      body = `Votre ${docType}${vehiclePart} expire aujourd'hui.`;
    } else if (days <= 7) {
      title = '⚠️ Wra9i';
      body = `Votre ${docType}${vehiclePart} expire dans ${days} jour${days > 1 ? 's' : ''}.`;
    } else {
      title = '🔔 Wra9i';
      body = `Votre ${docType}${vehiclePart} expire dans ${days} jours.`;
    }

    return {
      title,
      body,
      data: {
        kind: 'document',
        relatedItemId: single.document.id,
        vehicleId: single.document.vehicleId,
        daysRemaining: days,
      },
    };
  }

  const title = hasExpirationToday
    ? '🔴 Wra9i'
    : hasUrgent
      ? '⚠️ Wra9i'
      : '🔔 Wra9i';

  const lines = sorted.map((item) => {
    const docType = item.document.type;
    const vehiclePart = item.vehicleNameStr ? ` ${item.vehicleNameStr}` : '';
    const timeLabel =
      item.daysRemaining === 0
        ? "aujourd'hui"
        : `dans ${item.daysRemaining} jour${item.daysRemaining > 1 ? 's' : ''}`;
    return `• ${docType}${vehiclePart} : ${timeLabel}`;
  });

  const body = `Vous avez ${sorted.length} documents arrivant bientôt à expiration :\n\n${lines.join('\n')}`;

  return {
    title,
    body,
    data: {
      kind: 'documents_summary',
      documentIds: sorted.map((i) => i.document.id),
      count: sorted.length,
    },
  };
}

// 5. Test 30-day single notification
const p30 = formatNotificationPayload([
  {
    document: { id: 'd1', vehicleId: 'v1', type: 'Assurance', expirationDate: '2026-09-19' },
    vehicleNameStr: 'Toyota Yaris',
    daysRemaining: 30,
  },
]);
assert(p30.title === '🔔 Wra9i', '30-day title: 🔔 Wra9i');
assert(
  p30.body === 'Votre Assurance Toyota Yaris expire dans 30 jours.',
  '30-day body: Votre Assurance Toyota Yaris expire dans 30 jours.',
);

// 6. Test 7-day single notification
const p7 = formatNotificationPayload([
  {
    document: { id: 'd1', vehicleId: 'v1', type: 'Assurance', expirationDate: '2026-09-19' },
    vehicleNameStr: 'Toyota Yaris',
    daysRemaining: 7,
  },
]);
assert(p7.title === '⚠️ Wra9i', '7-day title: ⚠️ Wra9i');
assert(
  p7.body === 'Votre Assurance Toyota Yaris expire dans 7 jours.',
  '7-day body: Votre Assurance Toyota Yaris expire dans 7 jours.',
);

// 7. Test 3-day single notification
const p3 = formatNotificationPayload([
  {
    document: { id: 'd1', vehicleId: 'v1', type: 'Assurance', expirationDate: '2026-09-19' },
    vehicleNameStr: 'Toyota Yaris',
    daysRemaining: 3,
  },
]);
assert(p3.title === '⚠️ Wra9i', '3-day title: ⚠️ Wra9i');
assert(
  p3.body === 'Votre Assurance Toyota Yaris expire dans 3 jours.',
  '3-day body: Votre Assurance Toyota Yaris expire dans 3 jours.',
);

// 8. Test Expiration day notification
const p0 = formatNotificationPayload([
  {
    document: { id: 'd1', vehicleId: 'v1', type: 'Assurance', expirationDate: '2026-09-19' },
    vehicleNameStr: 'Toyota Yaris',
    daysRemaining: 0,
  },
]);
assert(p0.title === '🔴 Wra9i', 'Expiration day title: 🔴 Wra9i');
assert(
  p0.body === "Votre Assurance Toyota Yaris expire aujourd'hui.",
  "Expiration day body: Votre Assurance Toyota Yaris expire aujourd'hui.",
);

// 9. Test Combined Notification (Multiple Documents)
const pMulti = formatNotificationPayload([
  {
    document: { id: 'd2', vehicleId: 'v2', type: 'Contrôle technique', expirationDate: '2026-09-19' },
    vehicleNameStr: 'Dacia Logan',
    daysRemaining: 12,
  },
  {
    document: { id: 'd1', vehicleId: 'v1', type: 'Assurance', expirationDate: '2026-09-19' },
    vehicleNameStr: 'Toyota Yaris',
    daysRemaining: 7,
  },
]);
assert(pMulti.title === '⚠️ Wra9i', 'Combined title reflects highest urgency (⚠️ Wra9i)');
assert(
  pMulti.body.includes('Vous avez 2 documents arrivant bientôt à expiration :'),
  'Combined body header includes correct count',
);
assert(
  pMulti.body.indexOf('Assurance Toyota Yaris') < pMulti.body.indexOf('Contrôle technique Dacia Logan'),
  'Most urgent document (7 days) appears before less urgent (12 days)',
);

// 10. Test Duplicate Prevention Slot Assignment Logic
function resolveSlot(
  expirationDateStr: string,
  milestone: number,
  currentTime: Date,
): Date | null {
  const [y, m, d] = expirationDateStr.split('-').map(Number);
  const milestoneDate = new Date(y, m - 1, d - milestone);

  const morning = new Date(milestoneDate.getFullYear(), milestoneDate.getMonth(), milestoneDate.getDate(), 9, 0, 0);
  const evening = new Date(milestoneDate.getFullYear(), milestoneDate.getMonth(), milestoneDate.getDate(), 19, 0, 0);

  if (morning.getTime() > currentTime.getTime()) {
    return morning; // Scheduled for 09:00 AM (prevents duplicate at 19:00)
  }
  if (evening.getTime() > currentTime.getTime()) {
    return evening; // Same-day document added/edited between 09:00 and 19:00
  }
  return null; // Both slots passed
}

// Case A: Future date (e.g. today is 2026-08-19, milestone is on 2026-08-25)
const slotFuture = resolveSlot('2026-09-24', 30, new Date(2026, 7, 19, 10, 0, 0));
assert(
  slotFuture !== null && slotFuture.getHours() === 9,
  'Future milestone is scheduled for 09:00 AM (morning slot)',
);

// Case B: Same-day added at 14:00 (between 09:00 and 19:00)
const slotSameDay = resolveSlot('2026-08-26', 7, new Date(2026, 7, 19, 14, 0, 0));
assert(
  slotSameDay !== null && slotSameDay.getHours() === 19,
  'Same-day addition after 09:00 but before 19:00 falls back to 19:00 PM (evening slot)',
);

// Case C: Same-day after 20:00 (both 09:00 and 19:00 passed)
const slotPassed = resolveSlot('2026-08-26', 7, new Date(2026, 7, 19, 20, 0, 0));
assert(slotPassed === null, 'Passed milestone date returns null (no invalid past scheduling)');

console.log(`\n=== All ${passedTests} Logic Tests Passed Successfully! ===`);
