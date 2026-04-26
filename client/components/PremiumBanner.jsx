/**
 * Upsell banner shown to free-tier users.
 * Pass inline=true when rendering inside a form to avoid double margin.
 */
const PremiumBanner = ({ inline }) => (
  <div className={`premium-banner${inline ? ' premium-banner-inline' : ''}`}>
    <span className="premium-icon">⭐</span>
    <div>
      <strong>Upgrade to Premium</strong>
      <p>Unlimited applications + monthly activity charts — $4.99/mo.</p>
    </div>
    <a href="/account" className="btn btn-premium btn-sm">Upgrade</a>
  </div>
);

export default PremiumBanner;
