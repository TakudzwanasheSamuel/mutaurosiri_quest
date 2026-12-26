"use client";

import { Row, STATE_LABEL } from '@/lib/admin/rows';
import { firstHalf } from '@/lib/performance';
import { GENRE_NAME } from './SayingsList';
import a from './admin.module.css';

/** For reviewers who prefer paper: print it, mark it, and type the corrections in later. */
export function ReviewSheet({ rows }: Readonly<{ rows: Row[] }>) {
  const list = rows.filter(r => r.state !== 'removed');
  return (
    <section className={a.stack}>
      <div className={a.head}>
        <h1>Review sheet</h1>
        <button type="button" className={a.btn} onClick={() => window.print()}>
          Print or save as PDF
        </button>
      </div>
      <p>Reviewer: ______________________ Date: ______________</p>
      <div className={a.tableWrap}>
        <table className={a.sheet}>
          <thead>
            <tr>
              <th>Saying</th>
              <th>English and meaning</th>
              <th>Source</th>
              <th>Correct?</th>
              <th>Corrections</th>
            </tr>
          </thead>
          <tbody>
            {list.map(({ id, shown, state }) => (
              <tr key={id}>
                <td>
                  <strong lang="sn">{shown.genre === 'proverbs' ? `${firstHalf(shown.prompt)} ${shown.answer}` : shown.prompt}</strong>
                  <br />
                  {GENRE_NAME[shown.genre]}, {STATE_LABEL[state].toLowerCase()}
                </td>
                <td>
                  {shown.english}
                  <br />
                  {shown.genre === 'proverbs' ? '' : `${shown.answer}. `}
                  {shown.explanation}
                </td>
                <td>{shown.sources}</td>
                <td>☐ Yes ☐ No</td>
                <td className={a.write} />
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
