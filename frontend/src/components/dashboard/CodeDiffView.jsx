import React from 'react';

/**
 * CodeDiffView – side-by-side diff visualisation.
 * Shows "before" and "after" code with line-level highlighting:
 *   red background  = removed line
 *   green background = added line
 */

/** Naive line-diff: compare two string arrays, mark additions/removals */
function computeDiff(before, after) {
  const bLines = before.split('\n');
  const aLines = after.split('\n');

  const maxLen = Math.max(bLines.length, aLines.length);
  const result = { before: [], after: [] };

  for (let i = 0; i < maxLen; i++) {
    const b = bLines[i] ?? '';
    const a = aLines[i] ?? '';
    const changed = b !== a;
    result.before.push({ text: b, changed: changed && i < bLines.length });
    result.after.push({ text: a, changed: changed && i < aLines.length });
  }
  return result;
}

const CodeDiffView = ({ before = '', after = '', titleBefore = 'Before', titleAfter = 'After' }) => {
  const diff = computeDiff(before, after);

  const renderPane = (lines, type) => (
    <div className="flex-1 min-w-0">
      <div className={`px-3 py-2 text-xs font-semibold rounded-t-lg ${
        type === 'before' ? 'bg-red-50 text-red-700 border-b border-red-200' : 'bg-green-50 text-green-700 border-b border-green-200'
      }`}>
        {type === 'before' ? `− ${titleBefore}` : `+ ${titleAfter}`}
      </div>
      <div className="overflow-x-auto bg-gray-950 rounded-b-lg">
        <pre className="text-xs leading-5 p-3 font-mono text-gray-300">
          {lines.map((line, i) => (
            <div
              key={i}
              className={`px-1 rounded-sm ${
                line.changed && line.text
                  ? type === 'before'
                    ? 'bg-red-900/40 text-red-300'
                    : 'bg-green-900/40 text-green-300'
                  : ''
              }`}
            >
              <span className="select-none text-gray-600 mr-3 w-5 inline-block text-right">{i + 1}</span>
              {line.text || ' '}
            </div>
          ))}
        </pre>
      </div>
    </div>
  );

  return (
    <div className="flex gap-2 w-full" aria-label="Code comparison">
      {renderPane(diff.before, 'before')}
      {renderPane(diff.after,  'after')}
    </div>
  );
};

export default CodeDiffView;
