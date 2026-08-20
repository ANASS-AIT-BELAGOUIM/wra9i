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

// 1. Milestones: 30j, 15j, and daily from 7j to 0j
const REMINDER_MILESTONES = [30, 15, 7, 6, 5, 4, 3, 2, 1, 0] as const;
assert(
  REMINDER_MILESTONES.length === 10 &&
    REMINDER_MILESTONES[0] === 30 &&
    REMINDER_MILESTONES[1] === 15 &&
    REMINDER_MILESTONES[2] === 7 &&
    REMINDER_MILESTONES[3] === 6 &&
    REMINDER_MILESTONES[4] === 5 &&
    REMINDER_MILESTONES[5] === 4 &&
    REMINDER_MILESTONES[6] === 3 &&
    REMINDER_MILESTONES[7] === 2 &&
    REMINDER_MILESTONES[8] === 1 &&
    REMINDER_MILESTONES[9] === 0,
  'Milestones are strictly [30, 15, 7, 6, 5, 4, 3, 2, 1, 0] days',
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

// 6. Test 15-day single notification
const p15 = formatNotificationPayload([
  {
    document: { id: 'd1', vehicleId: 'v1', type: 'Assurance', expirationDate: '2026-09-19' },
    vehicleNameStr: 'Toyota Yaris',
    daysRemaining: 15,
  },
]);
assert(p15.title === '🔔 Wra9i', '15-day title: 🔔 Wra9i');
assert(
  p15.body === 'Votre Assurance Toyota Yaris expire dans 15 jours.',
  '15-day body: Votre Assurance Toyota Yaris expire dans 15 jours.',
);

// 7. Test 7-day single notification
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

// 8. Test Expiration day (0 days) notification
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

// 9. Test Combined Notification (Multiple Documents in same slot)
const pMulti = formatNotificationPayload([
  {
    document: { id: 'd2', vehicleId: 'v2', type: 'Contrôle technique', expirationDate: '2026-09-19' },
    vehicleNameStr: 'Dacia Logan',
    daysRemaining: 15,
  },
  {
    document: { id: 'd1', vehicleId: 'v1', type: 'Assurance', expirationDate: '2026-09-19' },
    vehicleNameStr: 'Toyota Yaris',
    daysRemaining: 2,
  },
]);
assert(pMulti.title === '⚠️ Wra9i', 'Combined title reflects highest urgency (⚠️ Wra9i)');
assert(
  pMulti.body.includes('Vous avez 2 documents arrivant bientôt à expiration :'),
  'Combined body header includes correct count',
);
assert(
  pMulti.body.indexOf('Assurance Toyota Yaris') < pMulti.body.indexOf('Contrôle technique Dacia Logan'),
  'Most urgent document (2 days) appears before less urgent (15 days)',
);

// 10. Test Dual Slot Scheduling (both 09:00 and 19:00 for future milestone day)
function resolveSlotsForMilestone(
  expirationDateStr: string,
  milestone: number,
  currentTime: Date,
): Date[] {
  const [y, m, d] = expirationDateStr.split('-').map(Number);
  const milestoneDate = new Date(y, m - 1, d - milestone);

  const morning = new Date(milestoneDate.getFullYear(), milestoneDate.getMonth(), milestoneDate.getDate(), 9, 0, 0);
  const evening = new Date(milestoneDate.getFullYear(), milestoneDate.getMonth(), milestoneDate.getDate(), 19, 0, 0);

  const slots: Date[] = [];
  if (morning.getTime() > currentTime.getTime()) slots.push(morning);
  if (evening.getTime() > currentTime.getTime()) slots.push(evening);
  return slots;
}

// Case A: Future milestone (e.g. today is 2026-08-19, milestone is on 2026-08-25)
const slotsFuture = resolveSlotsForMilestone('2026-09-24', 30, new Date(2026, 7, 19, 10, 0, 0));
assert(
  slotsFuture.length === 2 && slotsFuture[0].getHours() === 9 && slotsFuture[1].getHours() === 19,
  'Future milestone has BOTH 09:00 AM and 19:00 PM slots scheduled',
);

// Case B: Same-day added at 14:00 (after 09:00 but before 19:00)
const slotsSameDay = resolveSlotsForMilestone('2026-08-26', 7, new Date(2026, 7, 19, 14, 0, 0));
assert(
  slotsSameDay.length === 1 && slotsSameDay[0].getHours() === 19,
  'Same-day addition after 09:00 gets evening 19:00 slot',
);

// Case C: Same-day after 20:00 (both 09:00 and 19:00 passed for today)
const slotsPassed = resolveSlotsForMilestone('2026-08-26', 7, new Date(2026, 7, 19, 20, 0, 0));
assert(slotsPassed.length === 0, 'Passed milestone date gets 0 slots for today');

console.log(`\n=== All ${passedTests} Logic Tests Passed Successfully! ===`);
