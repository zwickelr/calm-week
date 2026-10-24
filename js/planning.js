import { h, fill } from './dom.js';
import { getState } from './store.js';
import { addDays, dow, startOfWeek, todayStr } from './dates.js';
import { TYPES } from './types.js';
import { editTask, prefs, setPref } from './actions.js';
import * as gcal from './gcal.js';
import { openSheet, toast } from './sheet.js';
import { WhenChips, TimeField } from './chips.js';

const STEPS = [
  { title: 'איזה ספורט בא לך השבוע?', types: ['sport'] },
  { title: 'ומשהו כיפי?', types: ['social', 'solo'] },
  { title: 'ואולי משהו מה"יום אחד"?', types: ['someday', 'idea'] },
];

const poolFor = (types) => getState().tasks.filter((t) => !t.done && !t.date && types.includes(t.type));

// A soft invitation early in the week, only for the current week and only once.
export function PlanBanner({ weekStart, today }) {
  const current = startOfWeek(today);
  const p = getState().prefs;
  if (weekStart !== current || dow(today) > 2) return null;
  if (p.plannedWeek === current || p.skipPlanWeek === current) return null;
  if (!STEPS.some((s) => poolFor(s.types).length)) return null;
  // The one yellow call-to-action bar, with a quiet way to say "not this week".
  return h(
    'div',
    { class: 'banner-wrap' },
    h('button', { class: 'banner', onclick: openPlanning }, h('span', {}, '5 דקות לתכנן שבוע נעים'), h('span', { class: 'chev-inline', 'aria-hidden': 'true' }, '‹')),
    h('button', { class: 'banner-skip', onclick: () => setPref('skipPlanWeek', current) }, 'לא השבוע'),
  );
}

export function openPlanning() {
  // From Friday on, planning is for the coming week.
  const today = todayStr();
  const week = startOfWeek(dow(today) >= 5 ? addDays(today, 7) : today);
  let step = 0;
  let pick = null;
  let when = { date: null, time: null };
  openSheet((close) => {
    const body = h('div', { class: 'sheet-body' });
    const next = () => {
      if (pick && when.date) editTask(pick.id, { date: when.date, time: when.time });
      pick = null;
      when = { date: null, time: null };
      step += 1;
      while (step < STEPS.length && !poolFor(STEPS[step].types).length) step += 1;
      paint();
    };
    const finish = () => {
      setPref('plannedWeek', week);
      close();
      toast('שבוע נעים 🌿');
    };
    const paint = () => {
      if (step >= STEPS.length) return fill(body, Done(finish));
      const s = STEPS[step];
      fill(body,
        h('div', { class: 'soft small' }, `${step + 1} מתוך ${STEPS.length}`),
        h('h2', { class: 'sheet-title' }, s.title),
        h(
          'div',
          { class: 'chips' },
          poolFor(s.types)
            .slice(0, 6)
            .map((t) =>
              h(
                'button',
                {
                  class: `chip${pick?.id === t.id ? ' on' : ''}`,
                  onclick: () => {
                    pick = t;
                    paint();
                  },
                },
                `${TYPES[t.type].emoji} ${t.title}`,
              ),
            ),
        ),
        pick && h('div', { class: 'label' }, 'מתי?'),
        pick &&
          WhenChips(
            when.date,
            (d) => {
              when.date = d;
              paint();
            },
            { today: todayStr(), noneLabel: null },
          ),
        pick &&
          when.date &&
          TimeField(when.time, (v) => {
            when.time = v;
            paint();
          }),
        h(
          'div',
          { class: 'row actions' },
          h('button', { class: 'btn', disabled: !(pick && when.date), onclick: next }, 'הבא'),
          h('button', { class: 'btn quiet', onclick: next }, 'לדלג'),
        ),
      );
    };
    while (step < STEPS.length && !poolFor(STEPS[step].types).length) step += 1;
    paint();
    return body;
  });
}

function Done(finish) {
  const canRemind = gcal.isConnected() && !prefs().planReminder;
  return [
    h('h2', { class: 'sheet-title center' }, 'זהו, שבוע נעים 🌿'),
    h('p', { class: 'soft center' }, 'מה שלא יקרה, יחזור בשקט למגירה.'),
    canRemind &&
      h(
        'button',
        {
          class: 'btn soft-btn wide',
          onclick: async (e) => {
            e.currentTarget.disabled = true;
            try {
              await gcal.addWeeklyReminder();
              setPref('planReminder', true);
              toast('נוספה תזכורת לכל יום ראשון ב-9:00');
            } catch {
              toast('לא הצלחתי להוסיף את התזכורת כרגע');
            }
          },
        },
        '🔔 תזכורת קבועה בגוגל לכל יום ראשון ב-9:00',
      ),
    h('div', { class: 'row actions' }, h('button', { class: 'btn', onclick: finish }, 'סיום')),
  ];
}
