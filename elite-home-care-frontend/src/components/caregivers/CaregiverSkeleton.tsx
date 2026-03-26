const CaregiverSkeleton = () => (
  <div className="common-tab-wrap">
    <div className="common-tab-header">
      <div className="common-tab-user">
        <div className="common-tab-user-icon skeleton-avatar" />
        <div className="common-tab-user-dtls">
          <div
            className="skeleton skeleton-text skeleton-title"
            style={{ width: 180, height: 28, marginBottom: 8 }}
          />
          <div
            className="skeleton skeleton-text"
            style={{ width: 100, height: 18 }}
          />
        </div>
      </div>
      <ul className="common-tab-contact">
        <li>
          <div
            className="skeleton skeleton-text"
            style={{ width: 90, height: 16 }}
          />
        </li>
        <li>
          <div
            className="skeleton skeleton-text"
            style={{ width: 140, height: 16 }}
          />
        </li>
      </ul>
    </div>
    <div className="common-tab-body">
      <div
        className="skeleton skeleton-tab"
        style={{ height: 40, width: "100%", marginBottom: 24 }}
      />
      <div
        className="skeleton skeleton-section-title"
        style={{ width: 220, height: 28, marginBottom: 16 }}
      />
      <ul className="pr-info-wrap">
        {[...Array(6)].map((_, i) => (
          <li key={i}>
            <div className="pr-info-card">
              <div
                className="skeleton skeleton-text"
                style={{ width: 120, height: 16, marginBottom: 8 }}
              />
              <div
                className="skeleton skeleton-text"
                style={{ width: 80, height: 20 }}
              />
            </div>
          </li>
        ))}
      </ul>
      <div
        className="skeleton skeleton-section-title"
        style={{ width: 220, height: 28, margin: "32px 0 16px 0" }}
      />
      <ul className="pr-info-wrap">
        {[...Array(4)].map((_, i) => (
          <li key={i}>
            <div className="pr-info-card">
              <div
                className="skeleton skeleton-text"
                style={{ width: 120, height: 16, marginBottom: 8 }}
              />
              <div
                className="skeleton skeleton-text"
                style={{ width: 80, height: 20 }}
              />
            </div>
          </li>
        ))}
      </ul>
    </div>
  </div>
);

export default CaregiverSkeleton;
