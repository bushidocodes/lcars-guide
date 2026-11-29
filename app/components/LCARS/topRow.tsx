const TopRow = () => (
  <div className="lcars-row spaced">
    <div
      className="lcars-column u-1-8 lcars-elbow left bottom lcars-blue-bg"
      style={{ width: 60 }}
    />
    <div
      className="lcars-column u-7-8 lcars-divider lcars-blue-tan-divide"
      style={{ width: 'calc(100% - 60px)' }}
    />
  </div>
);

export default TopRow;
