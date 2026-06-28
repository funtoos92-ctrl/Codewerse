import React from 'react';

/**
 * Heatmap – GitHub-style contribution calendar.
 * Expects `data` = array of { date: 'YYYY-MM-DD', count: number }
 * covering exactly 52 weeks (364 entries recommended).
 */

const INTENSITY = [
  'bg-gray-100',          // 0
  'bg-green-200',         // 1
  'bg-green-400',         // 2
  'bg-green-500',         // 3
  'bg-green-600',         // 4
  'bg-green-800',         // 5+
];

const level = (count) => Math.min(count, INTENSITY.length - 1);

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const DAYS   = ['','Mon','','Wed','','Fri',''];

const Heatmap = ({ data = [] }) => {
  // Chunk into weeks (columns of 7)
  const weeks = [];
  for (let i = 0; i < data.length; i += 7) {
    weeks.push(data.slice(i, i + 7));
  }

  // Build month labels: find where the month changes in the first day of each week
  const monthLabels = [];
  let lastMonth = -1;
  weeks.forEach((week, wi) => {
    const month = new Date(week[0]?.date).getMonth();
    if (month !== lastMonth) {
      monthLabels.push({ col: wi, label: MONTHS[month] });
      lastMonth = month;
    }
  });

  return (
    <div className="overflow-x-auto" aria-label="Activity heatmap">
      {/* Month labels */}
      <div className="flex mb-1 ml-7">
        {monthLabels.map(({ col, label }, i) => (
          <span
            key={i}
            className="text-xs text-gray-400"
            style={{
              marginLeft: i === 0 ? col * 14 : (col - (monthLabels[i - 1]?.col ?? 0)) * 14 - 14,
              minWidth: 0,
            }}
          >
            {label}
          </span>
        ))}
      </div>

      <div className="flex gap-0.5">
        {/* Day-of-week labels */}
        <div className="flex flex-col gap-0.5 mr-1">
          {DAYS.map((d, i) => (
            <span key={i} className="text-xs text-gray-400 h-3 leading-3">{d}</span>
          ))}
        </div>

        {/* Grid */}
        {weeks.map((week, wi) => (
          <div key={wi} className="flex flex-col gap-0.5">
            {week.map((cell, di) => (
              <div
                key={di}
                title={`${cell.date}: ${cell.count} submission${cell.count !== 1 ? 's' : ''}`}
                className={`w-3 h-3 rounded-sm ${INTENSITY[level(cell.count)]} cursor-pointer hover:ring-1 hover:ring-gray-400 transition-all`}
              />
            ))}
          </div>
        ))}
      </div>

      {/* Legend */}
      <div className="flex items-center gap-1 mt-2 ml-7">
        <span className="text-xs text-gray-400 mr-1">Less</span>
        {INTENSITY.map((cls, i) => (
          <div key={i} className={`w-3 h-3 rounded-sm ${cls}`} />
        ))}
        <span className="text-xs text-gray-400 ml-1">More</span>
      </div>
    </div>
  );
};

export default Heatmap;
