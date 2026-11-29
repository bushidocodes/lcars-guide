const BottomRow = () => (
  <div className="lcars-row spaced">
    <div
      className="lcars-column u-1-8 lcars-elbow left top lcars-tan-bg"
      style={{ width: 60 }}
    />
    <div
      className="lcars-column u-6-8 lcars-divider bottom lcars-tan-blue-divide"
      style={{ width: 'calc(100% - 60px)' }}
    />
  </div>
);

export default BottomRow;
