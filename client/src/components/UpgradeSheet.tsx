// The upgrade sheet: one dialog, opened by a Premium lock or by the API
// client when the server answers 402. It says what Premium includes, what it
// costs with VAT, and offers "Go Premium" or "Not now". No urgency copy and no
// countdowns: the learner asked to open something, and this answers why not.
// While checkout is switched off it says so and offers "Redeem a voucher",
// which lands on the voucher field of /premium (migration 045).
import { Dialog, DialogHeader } from '@astryxdesign/core/Dialog';
import { VStack } from '@astryxdesign/core/VStack';
import { HStack } from '@astryxdesign/core/HStack';
import { Text } from '@astryxdesign/core/Text';
import { Button } from '@astryxdesign/core/Button';
import { useNavigate } from 'react-router-dom';
import { useT } from '../i18n/LanguageContext';
import type { TranslationKey } from '../i18n/translations';
import { closeUpgradeSheet, type UpgradeRequest } from '../lib/upgradeSheet';
import { useBilling } from '../lib/billing';
import { VOUCHER_PATH } from '../lib/voucher';
import { premiumIncludes, premiumVars } from './PremiumFacts';
import { redemptionOpen, useGameConfig } from '../lib/gameConfig';
import { useLaunchOffer } from '../lib/launchOffer';
import { LaunchOfferNote, PremiumPriceSentence } from './LaunchOffer';
import { Kicker } from './landing/LandingKit';
import './UpgradeSheet.css';

export default function UpgradeSheet({ request }: { request: UpgradeRequest }) {
  const t = useT();
  const navigate = useNavigate();
  // The same list and numbers as /premium (PremiumFacts.tsx).
  const vars = premiumVars();
  const reason = request.kind ? t(`premium.sheet.kind.${request.kind}` as TranslationKey) : null;
  const billing = useBilling();
  const config = useGameConfig();
  // Nobody can buy yet, so the way in is a voucher.
  const voucher = billing.known && !billing.enabled;
  // The launch price, with its note, only while it is on (LaunchOffer.tsx).
  const offer = useLaunchOffer();
  return (
    <Dialog
      isOpen
      onOpenChange={(open) => { if (!open) closeUpgradeSheet(); }}
      purpose="info"
      width="min(480px, calc(100vw - 32px))"
      className="ss-upgrade-sheet"
      aria-label={t('premium.sheet.title')}
    >
      {/* The title alone in the header, which starts at the body's 24px
          rhythm (UpgradeSheet.css). The sentence that frames the list is body
          text at full width, not a 13px subtitle squeezed beside the close
          button (UX audit money-11): title, what you keep, what Premium adds,
          the price, the actions. */}
      <DialogHeader
        title={t('premium.sheet.title')}
        onOpenChange={(open) => { if (!open) closeUpgradeSheet(); }}
      />
      <VStack gap={3} padding={4} width="100%">
        {reason && <Text type="body">{reason}</Text>}
        <Text type="body">{t('premium.sheet.subtitle', { level: vars.freeLevel })}</Text>
        <div>
          {/* The shared kicker, so it takes its own wave (DESIGN_RULES 4a). */}
          <Kicker as="h3" className="ss-upgrade-sheet__kicker">{t('premium.sheet.includesTitle')}</Kicker>
          <ul className="ss-upgrade-sheet__list">
            {premiumIncludes(redemptionOpen(config)).map((key) => <li key={key}>{t(key, vars)}</li>)}
          </ul>
        </div>
        <Text type="body" weight="semibold"><PremiumPriceSentence offer={offer} /></Text>
        {offer && <LaunchOfferNote offer={offer} compact />}
        <Text type="supporting" color="secondary">{t('premium.sheet.fair')}</Text>
        {voucher && <Text type="body">{t('premium.sheet.voucherNote')}</Text>}
        <HStack gap={1.5} justify="end" width="100%" wrap="wrap">
          <Button variant="ghost" label={t('premium.sheet.later')} onClick={closeUpgradeSheet} />
          <Button
            variant="primary"
            label={t(voucher ? 'premium.sheet.voucherCta' : 'premium.sheet.cta')}
            onClick={() => { closeUpgradeSheet(); navigate(voucher ? VOUCHER_PATH : '/premium'); }}
          />
        </HStack>
      </VStack>
    </Dialog>
  );
}
