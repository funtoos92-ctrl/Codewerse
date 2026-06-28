import React from 'react';

/**
 * ScoreBadge – coloured chip that reflects the score tier.
 *   ≥ 80  → green
 *   60-79 → yellow
 *   < 60  → red
 */
const ScoreBadge = ({ score, size = 'sm' }) => {
  const colour =
    (score === undefined || score === null || score === '') ? 'bg-gray-100 text-gray-400 border-gray-200'
    : score >= 80 ? 'bg-green-100 text-green-700 border-green-300'
    : score >= 60 ? 'bg-yellow-100 text-yellow-700 border-yellow-300'
    : 'bg-red-100 text-red-700 border-red-300';

  const badgeStyles = size === 'lg' 
    ? 'text-base font-black px-4 py-1.5' 
    : 'text-xs font-bold px-3 py-1';

  return (
    <span
      className={`inline-flex items-center justify-center border rounded-full ${colour} ${badgeStyles}`}
      aria-label={`Score: ${score}`}
    >
      {score ?? '--'}
    </span>
  );
};

export default ScoreBadge;
