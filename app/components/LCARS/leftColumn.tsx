import { NavLink } from 'react-router-dom';

const SEASONS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];

const LeftColumn = () => (
  <div className="lcars-column u-1-8" style={{ width: 50 }}>
    <ul className="lcars-menu left">
      {SEASONS.map((numeral, index) => {
        const season = index + 1;
        const tone = season < 5 ? 'lcars-blue-bg' : 'lcars-tan-bg';
        const gap = season === 4 ? ' large-gap' : '';
        return (
          <li key={numeral} className={`${tone} tall${gap}`}>
            <NavLink to={`/seasons/${season}`}>
              {season === 1 ? (
                <span
                  className="lcars-link"
                  style={{ fontSize: 24, marginLeft: '20px' }}
                >
                  {numeral}
                </span>
              ) : (
                <span className="right" style={{ fontSize: 24 }}>
                  {numeral}
                </span>
              )}
            </NavLink>
          </li>
        );
      })}
    </ul>
  </div>
);

export default LeftColumn;
